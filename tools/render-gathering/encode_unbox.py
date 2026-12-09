# Encode the unboxing film's transparent PNG frames for the page: <src>/<scene>-<camera>/NNN.png -> vignette-v4/renders/unbox/<d|p>/<scene>NNN.webp,
# plus each scene's label anchors. Usage: python3 encode_unbox.py <src> [quality]
import json, os, sys
from PIL import Image
src, q = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 78
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../vignette-v4/renders/unbox')
for cam, short, size in (('desktop', 'd', (1600, 1000)), ('phone', 'p', (800, 1000))):
    out = os.path.join(root, short); os.makedirs(out, exist_ok=True)
    for scene in 'ABC':
        d = os.path.join(src, f'{scene}-{cam}')
        if not os.path.isdir(d): continue
        for name in sorted(n for n in os.listdir(d) if n.endswith('.png')):
            im = Image.open(os.path.join(d, name)).convert('RGBA')
            if im.size != size: im = im.resize(size, Image.LANCZOS)
            im.save(os.path.join(out, f'{scene}{name[:-4]}.webp'), quality=q, alpha_quality=90, method=6)
        a = os.path.join(d, 'anchors.json')
        if os.path.exists(a): json.dump(json.load(open(a)), open(os.path.join(out, f'anchors-{scene}.json'), 'w'), separators=(',', ':'))
print('encoded')
