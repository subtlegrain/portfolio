"""Makes public/site/img/bandipur-ink.webp: the leaves at the edges of the photo as ink, carried on past both sides.

Run: uv run --no-project --with pillow --with numpy python scripts/make-ink.py
The photo itself is only read. The result is 1.5 photos wide: a quarter extra on each side.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps

here = Path(__file__).parent.parent / "public/site/img"
W = 480
im = Image.open(here / "bandipur-2008.webp").convert("L")
im = ImageOps.autocontrast(im.resize((W, round(im.height * W / im.width)), Image.LANCZOS), cutoff=2).filter(ImageFilter.GaussianBlur(0.6))
a = ((255 - np.asarray(im, float)) / 255) ** 1.25
H, E = a.shape[0], W // 4

# A small sign sits right on the left edge. Cover it with the leaves above it.
y0, y1, x1, up = int(H * 0.60), int(H * 0.672), int(W * 0.05), int(H * 0.085)
soft = np.clip(np.minimum(np.arange(y1 - y0), np.arange(y1 - y0)[::-1]) / 9, 0, 1)[:, None] * np.clip((x1 - np.arange(x1)) / 9, 0, 1)
a[y0:y1, :x1] = a[y0:y1, :x1] * (1 - soft) + a[y0 - up : y1 - up, :x1] * soft

step = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
def carry_on(edge):
    """edge: the outermost columns, nearest first. Starts as a mirror, then drifts into leaves from other heights."""
    d = np.arange(E) / W
    out = edge[:, :E].copy()
    for shift, start in ((0.13, 0.012), (-0.21, 0.09)):
        out += (np.roll(edge[:, :E][:, ::-1] if shift < 0 else edge[:, :E], int(shift * H), axis=0) - out) * step((d - start) / 0.05)
    return out * (1 - step(d / 0.235))
left, right = carry_on(a)[:, ::-1], carry_on(a[:, ::-1])
x = np.arange(W) / W
full = np.concatenate([left, a * (1 - step((x - 0.2) / 0.12) + step((x - 0.7) / 0.1)).clip(0, 1), right], axis=1)
ink = Image.new("RGBA", (full.shape[1], H), (0, 0, 0, 0))
ink.putalpha(Image.fromarray((full * 255).astype("uint8")))
ink.save(here / "bandipur-ink.webp", quality=30, alpha_quality=50, method=6)
print(ink.size, (here / "bandipur-ink.webp").stat().st_size // 1024, "KB")
