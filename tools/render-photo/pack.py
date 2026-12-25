# Turn photo.py and film.py frames into the files the page loads.
# Usage: python3 pack.py seq <frames dir> <renders/turn or renders/dealer> <count>        -> 2160 and 1440 wide WebP
#        python3 pack.py set <frames dir> <renders dir>                                    -> set-row1..4.webp and -1200
#        python3 pack.py film <frames dir> <renders/film> <wide|tall> <width>              -> 180 WebP stills and the scrubbed MP4
# A missing frame takes the nearest earlier one, so a rough pass can go into the page before every frame exists.
import sys, os, glob, subprocess
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageChops
BG = (21, 25, 37)   # #151925, the page behind the film
def near(src, i):
    while i > 0 and not os.path.exists(f'{src}/f{i:03d}.png'): i -= 1
    return f'{src}/f{i:03d}.png'
def fit(im, w): return im if im.width == w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
def clean(im, floor):   # drop the almost invisible fringe: it costs bytes and shows as a haze on the page
    r, g, b, a = im.split(); return Image.merge('RGBA', (r, g, b, a.point(lambda v: 0 if v < floor else v)))
def seq(a):
    src, dst, i = a; im = clean(Image.open(near(src, i)).convert('RGBA'), 6)
    for w in (2160, 1440): fit(im, w).save(f'{dst}/{w}/f{i:03d}.webp', 'WEBP', quality=84, alpha_quality=80, method=4)
def blue(im):   # the floor's shadow lands on navy, so it falls to a deeper navy and never to black
    r, g, b, a = im.split(); dark = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v < 3 else 0)
    tint = Image.new('RGB', im.size, (7, 9, 17)); out = Image.merge('RGB', (r, g, b)); out.paste(tint, (0, 0), dark); return Image.merge('RGBA', (*out.split(), a))
def film(a):
    src, dst, i, w = a; im = fit(blue(clean(Image.open(near(src, i)).convert('RGBA'), 4)), w); im.save(f'{dst}/f{i:03d}.webp', 'WEBP', quality=78, method=4, alpha_quality=60)
    b = Image.new('RGB', im.size, BG); b.paste(im, (0, 0), im); return b.tobytes()
if __name__ == '__main__':
    kind, src, dst = sys.argv[1:4]
    if kind == 'set':
        for i in range(4):
            im = clean(Image.open(f'{src}/f{i:03d}.png').convert('RGBA'), 6)
            for w, s in ((2350, ''), (1200, '-1200')): fit(im, w).save(f'{dst}/set-row{i + 1}{s}.webp', 'WEBP', quality=86, alpha_quality=80, method=6)
    elif kind == 'seq':
        for w in (2160, 1440): os.makedirs(f'{dst}/{w}', exist_ok=True)
        with ProcessPoolExecutor(4) as ex: list(ex.map(seq, [(src, dst, i) for i in range(int(sys.argv[4]))]))
    else:
        name, w = sys.argv[4], int(sys.argv[5]); os.makedirs(f'{dst}/{name}', exist_ok=True); im = Image.open(near(src, 0)); h = round(im.height * w / im.width)
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-g', '10', '-keyint_min', '10',
                              '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-an', f'{dst}/{name}.mp4'], stdin=subprocess.PIPE)
        with ProcessPoolExecutor(4) as ex:
            for raw in ex.map(film, [(src, f'{dst}/{name}', i, w) for i in range(180)]): p.stdin.write(raw)
        p.stdin.close(); sys.exit(p.wait())
