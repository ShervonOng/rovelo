"""Crop product renders to tight, transparent web images for the app.

Note: the Quicpin image now comes from tools/prep_quicpin_folded.py (the folded tracker from
Quicpin_Dev_2_Render); the Quicpin steps below are kept for the earlier render.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

src_dir, out_dir = sys.argv[1], sys.argv[2]

def save(im, name, max_side):
    im = im.copy()
    im.thumbnail((max_side, max_side), Image.LANCZOS)
    im.save(f'{out_dir}/{name}.webp', 'WEBP', quality=88, method=6)
    im.save(f'{out_dir}/{name}_preview.png')
    print(name, im.size)

def tight(im, pad=8):
    a = np.array(im)[..., 3]
    ys, xs = np.where(a > 8)
    box = (max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad, im.width), min(ys.max() + pad, im.height))
    return im.crop(box)

# Nabi
nabi = Image.open(f'{src_dir}/nabi_src.png').convert('RGBA')
save(tight(nabi), 'nabi', 520)

# Quicpin: two products in one render — split by connected components
q = Image.open(f'{src_dir}/quicpin_src.png').convert('RGBA')
alpha = np.array(q)[..., 3] > 8
labels, n = ndimage.label(alpha)
sizes = ndimage.sum(alpha, labels, range(1, n + 1))
order = np.argsort(sizes)[::-1]
print('components', n, 'largest sizes', sizes[order[:4]].astype(int))
for rank, idx in []:
    lab = idx + 1
    sl = ndimage.find_objects(labels == lab)[0]
    print('component', rank, 'bbox y', sl[0].start, sl[0].stop, 'x', sl[1].start, sl[1].stop)
# whole render (both products) for hero use
save(tight(q), 'quicpin_pair', 720)

# Single Quicpin icon: the folded tracker in front. The flat tracker behind it
# shows above the fold's fabric edge and right of its curl. Walk each column
# down from the top and drop "flat yellow body" pixels until the fold begins
# (fabric is pale with a blue component; the curl side is dark olive).
arr = np.array(q)
rgb = arr[..., :3].astype(int)
flat_yellow = (rgb[..., 2] < 0.6 * rgb[..., 1]) & (rgb[..., 1] > 110)
opaque = arr[..., 3] > 8
keep = opaque & ~flat_yellow
for x in range(760, 1010):
    for y in range(740, 880):
        # stop only on a solid run of fold pixels (render speckles are 1-2 px)
        if keep[y:y + 4, x].all():
            break
        arr[y, x, 3] = 0
# right of the fold's curl, everything above the flat tracker's bottom rim is the flat tracker
arr[740:862, 968:1010, 3] = 0
crop = arr[740:1190, 180:1010].copy()
# keep only the main body (drops isolated specks)
lab, n = ndimage.label(crop[..., 3] > 8)
if n > 1:
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    crop[..., 3] = np.where(lab == (np.argmax(sizes) + 1), crop[..., 3], 0)
front = Image.fromarray(crop)
save(tight(front), 'quicpin', 560)
