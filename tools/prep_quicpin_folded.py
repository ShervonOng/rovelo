"""Cut the folded Quicpin out of the two-tracker render (Quicpin_Dev_2_Render) for the app.

Usage: python tools/prep_quicpin_folded.py <render.png> src/assets/products/quicpin.webp

The render already has a transparent background, but the folded tracker (front, bottom-left)
touches the flat one behind it. We trim along the folded tracker's outline where they meet —
the fabric's straight top edge, then its rounded fold — and keep the largest piece.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

src, dst = sys.argv[1], sys.argv[2]
a = np.array(Image.open(src).convert('RGBA'))
H, W = a.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
r, g, b = (a[..., i].astype(int) for i in range(3))

# fold outline, measured on the 2560×1920 render: (row y, rightmost fabric x)
ys = np.array([1091, 1095, 1100, 1110, 1120, 1130, 1150, 1180, 1225])
xe = np.array([1420, 1449, 1453, 1458, 1460, 1463, 1465, 1468, 1470])
edge = np.interp(yy, ys, xe) + 2
kill = (yy < 1093) | ((yy < 1225) & (xx > edge))
kill |= (yy < 1097) & (xx > 1150) & (b < 140) & (r > 170)  # flat tracker's rim behind the fabric edge
a[..., 3] = np.where(kill, 0, a[..., 3])

fg = a[..., 3] > 8
lab, n = ndimage.label(fg)
keep = np.argmax(ndimage.sum(fg, lab, range(1, n + 1))) + 1
a[..., 3] = np.where(lab == keep, a[..., 3], 0)

out = Image.fromarray(a)
ys_, xs_ = np.where(a[..., 3] > 8)
pad = 8
out = out.crop((xs_.min() - pad, ys_.min() - pad, xs_.max() + pad, ys_.max() + pad))
out.thumbnail((640, 640), Image.LANCZOS)
out.save(dst, 'WEBP', quality=88, method=6)
print(dst, out.size)
