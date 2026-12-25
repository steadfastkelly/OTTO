import sys, os
from PIL import Image
src, dst, w = sys.argv[1], sys.argv[2], int(sys.argv[3])
os.makedirs(dst, exist_ok=True)
for i in range(180):
    im = Image.open(f'{src}/f{i:03d}.png')
    if im.width != w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    r, g, b, a = im.split(); a = a.point(lambda v: 0 if v < 10 else v)   # drop the shadow catcher's faint haze: it only costs bytes
    Image.merge('RGBA', (r, g, b, a)).save(f'{dst}/f{i:03d}.webp', 'WEBP', quality=78, method=4, alpha_quality=60)
s = [os.path.getsize(f'{dst}/{f}') for f in os.listdir(dst)]
print(dst, len(s), max(s) // 1024, 'KB max', sum(s) // len(s) // 1024, 'KB avg', round(sum(s) / 1048576, 1), 'MB')
