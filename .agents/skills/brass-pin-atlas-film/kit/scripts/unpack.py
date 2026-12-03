"""Key an evenly spaced 4 by 2 paper toy part sheet. Retain original RGBA edges."""

from pathlib import Path
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

names = ["head", "surprise", "body", "upper", "fore", "thigh", "boot", "hat"]
im = Image.open(sys.argv[1]).convert("RGB")
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
for i, name in enumerate(names):
    row, col = divmod(i, 4)
    tile = im.crop(
        (
            round(col * im.width / 4),
            round(row * im.height / 2),
            round((col + 1) * im.width / 4),
            round((row + 1) * im.height / 2),
        )
    )
    rgb = np.asarray(tile).astype(float)
    excess = rgb[:, :, 1] - np.maximum(rgb[:, :, 0], rgb[:, :, 2])
    labels, count = ndimage.label(excess < 52)
    areas = np.bincount(labels.ravel())[1:]
    if not areas.size:
        raise ValueError(f"Empty cell for {name}")
    mask = labels == areas.argmax() + 1
    alpha = np.clip((54 - excess) / 40, 0, 1) * ndimage.binary_dilation(mask)
    rgba = np.dstack([rgb, 255 * alpha]).astype("uint8")
    part = Image.fromarray(rgba)
    part.crop(part.getchannel("A").getbbox()).save(out / (name + ".png"))
