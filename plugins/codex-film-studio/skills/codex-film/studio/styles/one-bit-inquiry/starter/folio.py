"""Project one turning leaf over an authored spread, keeping the binding fixed."""

from math import cos, pi, sin
from PIL import Image


def turn_leaf(spread, front, reverse, spine, top, width, height, progress, lift=24):
    """Return a new frame. Progress runs from a closed right leaf to an open left leaf."""
    if width < 1 or height < 1:
        raise ValueError("Page dimensions must be positive")
    progress = min(1.0, max(0.0, progress))
    offset = width * cos(pi * progress)
    projected = max(1, round(abs(offset)))
    rise = round(lift * sin(pi * progress))
    leaf = front if offset >= 0 else reverse
    leaf = leaf.resize((projected, height + 2 * rise), Image.Resampling.BILINEAR)
    frame = spread.copy()
    for column in range(projected):
        distance = column if offset >= 0 else projected - 1 - column
        fraction = distance / max(1, projected - 1)
        column_height = height + round(2 * rise * fraction)
        strip = leaf.crop((column, 0, column + 1, leaf.height)).resize(
            (1, column_height)
        )
        x = spine + column if offset >= 0 else spine - projected + column
        frame.paste(strip, (x, top - (column_height - height) // 2))
    return frame
