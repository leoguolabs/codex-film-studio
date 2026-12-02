"""Sprung rails solved from an authored score. World coordinates use pixels, seconds and radians (y down)."""

from dataclasses import dataclass
from math import pi, exp, atan2
import numpy as np

GRAVITY = 2500.0
DRAG = 0.000055
ROLLING = 0.018
DOWN = np.array([0.0, GRAVITY])


def smooth(u):
    u = np.clip(u, 0.0, 1.0)
    return u * u * (3 - 2 * u)


def tangent(a):
    return np.array([np.cos(a), np.sin(a)])


def normal(a):
    return np.array([-np.sin(a), np.cos(a)])


def ballistic(pos, velocity, t):
    return pos + velocity * t + 0.5 * DOWN * t * t


@dataclass
class Rail:
    t: float
    duration: float
    a0: float
    a1: float
    samples: np.ndarray
    rest: np.ndarray
    speeds: np.ndarray
    incoming: np.ndarray
    impact: float
    restitution: float
    release_v: np.ndarray
    endstop: bool = False

    def pitch(self, age):
        return self.a0 + (self.a1 - self.a0) * smooth(age / self.duration)

    def displacement(self, age):
        if self.impact <= 0 or age <= 0:
            return 0.0
        if self.endstop:
            return self.impact * age * exp(-18.0 * age)
        u = age / self.duration
        e = self.restitution
        if u <= 1:
            # Normal speed changes from +impact to -e*impact without the
            # rail ever needing to pull the carriage down into a convex lip.
            return e * self.impact * self.duration * ((1 - u) - (1 - u) ** (1 + 1 / e))
        omega = pi / self.duration
        free = age - self.duration
        return (
            -e
            * self.impact
            / omega
            * exp(-3 * free / self.duration)
            * np.sin(omega * free)
        )

    def position(self, age):
        clipped = np.clip(age, 0, self.duration)
        xy = np.array(
            [np.interp(clipped, self.samples, self.rest[:, d]) for d in (0, 1)]
        )
        return xy + self.displacement(age) * normal(self.a0)


def make_rail(t, duration, pos, vin, a0, a1, restitution, brake=False):
    samples = np.linspace(0.0, duration, max(14, round(duration / 0.0015)) + 1)
    h = np.diff(samples)
    theta = a0 + (a1 - a0) * smooth((samples[:-1] + h * 0.5) / duration)
    unit = np.column_stack([np.cos(theta), np.sin(theta)])
    v0 = vin @ tangent(a0)
    v = np.empty(len(samples))
    v[0] = v0
    if brake:
        # An authored end stop brings tangential speed smoothly to zero.
        v = v0 * (1 - np.minimum(samples / duration, 1)) ** 2
    else:
        gravity = GRAVITY * (np.sin(theta) - ROLLING * np.cos(theta))
        for i, dt in enumerate(h):
            mid = v[i] + 0.5 * dt * (gravity[i] - DRAG * v[i] ** 2)
            v[i + 1] = v[i] + dt * (gravity[i] - DRAG * mid**2)
    if v.min() < -0.00001:
        raise ValueError(f"Rider stalls at {t:.3f}")
    step = unit * ((v[1:] + v[:-1]) * 0.5 * h)[:, None]
    rest = np.vstack((pos, pos + np.cumsum(step, axis=0)))
    vn = max(0.0, float(vin @ normal(a0)))
    outgoing = v[-1] * tangent(a1) - vn * restitution * normal(a0)
    return Rail(
        t, duration, a0, a1, samples, rest, v, vin, vn, restitution, outgoing, brake
    )


def pose_at_attack(seconds, fps, cadence=1.5):
    """Select a pose by its first presented frame, including alternating holds."""
    if fps <= 0 or cadence < 1 or seconds < 0:
        raise ValueError(
            "Require positive fps, nonnegative seconds and at least one displayed frame per pose"
        )
    tick = round(seconds * fps / cadence)
    return min(
        range(max(0, tick - 2), tick + 3),
        key=lambda k: abs(int(k * cadence) / fps - seconds),
    )


def solve_course(starter, attacks, tick_seconds, cruise_speed=None):
    """Build springs at actual landing points. Supply each time, desired exit angle in radians and strength [0,1]."""
    if len(attacks) < 2 or tick_seconds <= 0:
        raise ValueError(
            "A course needs at least two ordered attacks and a positive step"
        )
    rails = []
    previous = starter
    for i, (when, desired, strength) in enumerate(attacks):
        air = when - previous.t - previous.duration
        if air <= 0:
            raise ValueError("Leave each rail before the next attack")
        pos = ballistic(previous.rest[-1], previous.release_v, air)
        vin = previous.release_v + DOWN * air
        last = i + 1 == len(attacks)
        span = 0.6 if last else attacks[i + 1][0] - when
        if span < 2.5 * tick_seconds or not 0 <= strength <= 1:
            raise ValueError(
                "Space attacks by at least 2.5 pose steps and give a strength between zero and one"
            )
        duration = (
            0.26
            if last
            else min(
                0.34,
                max(
                    tick_seconds,
                    round(span * (0.32 + 0.17 * strength) / tick_seconds)
                    * tick_seconds,
                ),
            )
        )
        arrival = atan2(vin[1], vin[0])
        a0 = min(
            np.deg2rad(56), max(np.deg2rad(-58), arrival - np.deg2rad(4 + 5 * strength))
        )
        a0 = min(a0, arrival - np.deg2rad(3))
        if last:
            a0 = min(a0, np.deg2rad(12))
            a1 = a0
        else:
            if cruise_speed is not None:
                desired += np.deg2rad(
                    np.clip((cruise_speed - np.linalg.norm(vin)) * 0.030, -40, 42)
                )
            feasible = (
                0.48 * GRAVITY * np.cos(a0) * duration / max(250.0, vin @ tangent(a0))
            )
            a1 = float(
                np.clip(
                    desired,
                    max(np.deg2rad(-55), a0 - np.deg2rad(59)),
                    min(np.deg2rad(56), a0 + feasible),
                )
            )
        previous = make_rail(
            when, duration, pos, vin, a0, a1, 0.12 if last else 0.26, last
        )
        rails.append(previous)
    return rails


def course_state(rails, starts, t):
    """Return position, pitch, spring travel, rail index, flight flag and progress; include the starter first."""
    index = max(0, int(np.searchsorted(starts, t, side="right") - 1))
    rail = rails[index]
    age = max(0.0, t - rail.t)
    if age <= rail.duration + 1e-10 or rail.endstop:
        return (
            rail.position(age),
            rail.pitch(age),
            rail.displacement(age),
            index,
            False,
            0.0,
        )
    following = rails[index + 1]
    elapsed = age - rail.duration
    u = elapsed / (following.t - rail.t - rail.duration)
    pos = ballistic(rail.rest[-1], rail.release_v, elapsed)
    return pos, rail.a1 + (following.a0 - rail.a1) * u, 0.0, index, True, u


def receiving_surface(rail, previous_blade, extension, front_limit, clearance):
    """Trim a receiving rail against the world-space blade on the preceding pose.

    Distances refer to the new rider's blade and stroke thickness. Return the
    contact polyline and its corresponding rail ages, usable for a second course.
    """
    previous_blade = np.asarray(previous_blade, dtype=float)
    if (
        previous_blade.ndim != 2
        or previous_blade.shape[1] != 2
        or not len(previous_blade)
    ):
        raise ValueError("Supply the preceding displayed blade contour as Nx2 points")
    if min(extension, front_limit, clearance) < 0:
        raise ValueError("Use nonnegative approach distances")
    probe = np.arange(-extension, front_limit + 1)
    direction = tangent(rail.a0)
    points = rail.rest[0] + probe[:, None] * direction
    distance = np.linalg.norm(points[:, None, :] - previous_blade[None, :, :], axis=2)
    near = probe[distance.min(axis=1) < clearance]
    lead = min(front_limit, near[-1] + 1) if len(near) else -extension
    along = np.r_[0, np.cumsum(np.linalg.norm(np.diff(rail.rest, axis=0), axis=1))]
    first_age = np.interp(max(0, lead), along, rail.samples)
    first = (
        rail.rest[0] + lead * direction
        if lead < 0
        else np.array(
            [np.interp(first_age, rail.samples, axis) for axis in rail.rest.T]
        )
    )
    sample = np.unique(np.r_[np.arange(0, len(rail.samples), 5), len(rail.samples) - 1])
    sample = sample[along[sample] > lead]
    return np.vstack([first, rail.rest[sample]]), np.r_[first_age, rail.samples[sample]]
