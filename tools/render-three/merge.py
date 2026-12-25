# Merge render.js pairs (fNNN opaque over the page colour, mNNN white coverage mask) into straight-alpha WebP frames.
# Usage: python3 merge.py <inDir> <outDir> [width]   (width rescales; quality matches the page's other frame sequences)
import sys, os
import numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]; width = int(sys.argv[3]) if len(sys.argv) > 3 else 0
BG = np.array([12, 16, 26], np.float32)
os.makedirs(dst, exist_ok=True); tot = 0
for f in sorted(x for x in os.listdir(src) if x.startswith('f') and x.endswith('.png')):
    c = np.asarray(Image.open(os.path.join(src, f)).convert('RGB'), np.float32)
    a = np.asarray(Image.open(os.path.join(src, 'm' + f[1:])).convert('RGBA'), np.float32)[..., 3:4] / 255
    obj = np.where(a > 0.004, (c - (1 - a) * BG) / np.maximum(a, 0.004), 0)
    out = np.concatenate([np.clip(obj, 0, 255), a * 255], -1).astype(np.uint8)
    out[..., 3][out[..., 3] < 10] = 0
    im = Image.fromarray(out, 'RGBA')
    if width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    p = os.path.join(dst, f[:-4] + '.webp'); im.save(p, 'WEBP', quality=80, alpha_quality=70, method=6); tot += os.path.getsize(p)
print(dst, 'total %.1f MB' % (tot / 1e6))
