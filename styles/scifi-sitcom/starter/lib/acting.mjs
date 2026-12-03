// All joint positions and radii are in the same coordinate system as the actor.
// Draw the hand over the cuff, using the prop's grip position as their common endpoint.
export function drawSleeve(ink, {shoulder, elbow, cuff, radii, ...paint}) {
  const joints = [shoulder, elbow, cuff];
  if (joints.some(point => !Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite)) ||
      !Array.isArray(radii) || radii.length !== 3 || radii.some(r => !Number.isFinite(r) || r <= 0)) {
    throw new Error('A sleeve requires three 2D joints and three positive radii');
  }
  const left = [], right = [];
  for (let i = 0; i < joints.length; i++) {
    const [x, y] = joints[i];
    const start = joints[Math.max(0, i - 1)];
    const end = joints[Math.min(joints.length - 1, i + 1)];
    const dx = end[0] - start[0], dy = end[1] - start[1];
    const length = Math.hypot(dx, dy);
    if (!length) throw new Error('Overlapping sleeve joints require a separate folded pose');
    const nx = -dy * radii[i] / length, ny = dx * radii[i] / length;
    left.push([x + nx, y + ny]);
    right.push([x - nx, y - ny]);
  }
  ink.poly([...left, ...right.reverse()], paint);
}
