# The unboxing film (owner, 2026-12-10): the closed box opens, the tile pouch and the tray lift out, every piece leaves the tray
# and the box one by one and lands in its place in the flat lay, while the camera rises from a low three-quarter view to straight
# overhead and pulls back until the whole lay fills the frame with nothing cut off.
# Runs under the bpy Python module (pip install bpy). Export the scenes first (packaging.js poses, product-details.js cameras):
#   SHOT_AS=package-film-start node export.js <dir> package-film-start   (and package-film-end, package-film-end-tall)
# Usage: python film.py start.glb start.json end.glb outdir frames samples width height [frame,frame,...|all] [exposure]
# Every piece keeps the geometry, size and end place the page builds; only its path through the air is made here.
import sys, math, runpy, os
args = sys.argv[1:]
glb, meta, end_glb, outdir = args[0], args[1], args[2], args[3]
frames, samples, W, H = int(args[4]), int(args[5]), int(args[6]), int(args[7])
only = [int(x) for x in args[8].split(',')] if len(args) > 8 and args[8] != 'all' else None
exposure = float(args[9]) if len(args) > 9 else 0.0
import bpy
from mathutils import Vector, Matrix, Quaternion
real_render = bpy.ops.render.render
bpy.ops.render.render = lambda **k: None
sys.argv = ['blender', '--', glb, meta, '/tmp/_unused.png', '1', str(samples), str(exposure)]
STILL = runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'render_still.py'), run_name='__main__')
bpy.ops.render.render = real_render
sc = bpy.context.scene
vl = bpy.context.view_layer
base = lambda n: n.split('.')[0]
NAMES = ['box', 'lid', 'tray', 'zip', 'sleeve', 'guide-0', 'pouch', 'die-0', 'die-1', 'dealer'] + [f'rod-{i}' for i in range(4)] + \
        [f'shuffler-{i}' for i in range(4)] + ['pack-' + k for k in ('leftTop', 'rightTop', 'leftUnder', 'rightUnder')]
start = {base(o.name): o for o in sc.objects if base(o.name) in NAMES}
missing = [n for n in NAMES if n not in start]
if missing: raise SystemExit('start scene lacks ' + ', '.join(missing))
root = start['box']
while root.parent: root = root.parent

# The end pose: import it beside, read where each named piece lands, then remove it.
before = set(sc.objects)
bpy.ops.import_scene.gltf(filepath=end_glb)
new = [o for o in sc.objects if o not in before]
vl.update()
end_by = {base(o.name): o for o in new if base(o.name) in NAMES}
eroot = end_by['box']
while eroot.parent: eroot = eroot.parent
fix = root.matrix_world @ eroot.matrix_world.inverted()     # whatever the importer did to the start scene's root
END = {n: fix @ end_by[n].matrix_world for n in NAMES if n in end_by}
lid_end_local = end_by['lid'].matrix_local.copy()
# The box never moves: the end lay is shifted so its box sits where the start box does (the phone lay is drawn elsewhere).
vl.update()
shift = start['box'].matrix_world.translation - END['box'].translation
for n in END: END[n] = Matrix.Translation(shift) @ END[n]
for o in new: bpy.data.objects.remove(o, do_unlink=True)
vl.update()

# Ground: keep its shadows, drop its colour, on a transparent film.
def span(o):
    q = [o.matrix_world @ Vector(c) for c in o.bound_box]; return max(max(v[k] for v in q) - min(v[k] for v in q) for k in range(3))
ground = max((o for o in sc.objects if o.type == 'MESH'), key=span)
ground.is_shadow_catcher = True
print('ground', ground.name, round(span(ground), 3), 'camera', sc.camera and sc.camera.name, [o.name for o in sc.objects if o.type == 'CAMERA'])
r = sc.render; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
r.resolution_x, r.resolution_y = W, H

# Free every moving piece from its parent, keeping where it is. Tray pieces ride the tray until they leave it; the key cards ride the sleeve.
START = {}
for n in NAMES:
    o = start[n]; START[n] = o.matrix_world.copy()
for n in NAMES:
    if n in ('box', 'lid'): continue
    o = start[n]; m = o.matrix_world.copy(); o.parent = None; o.matrix_world = m
MM = (START['tray'].translation - START['box'].translation).length / 37.0   # world units per page millimetre: the tray rests 37 mm (fit.foamTop) above the box floor
TRAY_KIDS = ['sleeve', 'pouch', 'die-0', 'die-1', 'dealer'] + [f'rod-{i}' for i in range(4)] + [f'shuffler-{i}' for i in range(4)]
REL = {n: START['tray'].inverted() @ START[n] for n in TRAY_KIDS}
REL['guide-0'] = START['sleeve'].inverted() @ START['guide-0']
CARRIER = {**{n: 'tray' for n in TRAY_KIDS}, 'guide-0': 'sleeve'}

# Each piece's flight, as [leave, land] in film time 0..1. Shufflers: the top one leaves first, one in the air at a time, so the second stack builds bottom up and the last one turns over in the air.
T = {'zip': (.13, .22), 'tray': (.20, .31),
     'sleeve': (.31, .38), 'guide-0': (.39, .45),
     'shuffler-0': (.335, .385), 'shuffler-1': (.365, .415), 'shuffler-2': (.395, .445), 'shuffler-3': (.425, .475),
     'rod-0': (.45, .51), 'rod-1': (.47, .53), 'rod-2': (.49, .55), 'rod-3': (.51, .57),
     'pouch': (.53, .60), 'die-0': (.56, .62), 'die-1': (.58, .64), 'dealer': (.60, .66),
     'pack-leftTop': (.64, .72), 'pack-rightTop': (.67, .75), 'pack-leftUnder': (.71, .79), 'pack-rightUnder': (.74, .82)}
LIFT = 140 * MM   # how far above the higher of its two rests a piece travels
LIFTS = {'zip': 260 * MM, 'tray': 260 * MM}   # the pouch and the tray leave while the lid stands open: they rise clear over it
sm = lambda t: t * t * (3 - 2 * t)
seg = lambda t, a, b: min(1.0, max(0.0, (t - a) / (b - a)))
def blend(A, B, u, lift):
    la, qa, sa = A.decompose(); lb, qb, _ = B.decompose()
    # Straight up out of where it rests, across at height (turning only up there), straight down onto its place,
    # so nothing slides sideways through a well wall or a neighbour (owner, 2026-12-11: nothing passes through anything).
    up = sm(seg(u, 0, .28)); across = sm(seg(u, .28, .72)); down = sm(seg(u, .72, 1))
    top = max(la.z, lb.z) + lift
    p = la.lerp(lb, across); p.z = la.z + (top - la.z) * up if u < .72 else top + (lb.z - top) * down
    if u <= 0: p = la.copy()
    if u >= 1: p = lb.copy()
    return Matrix.Translation(p) @ qa.slerp(qb, across).to_matrix().to_4x4() @ Matrix.Diagonal(sa.to_4d())  # keeps the importer's mm-to-m scale
def where(n, t, cache):
    if n in cache: return cache[n]
    a, b = T[n]; u = seg(t, a, b)
    if n in CARRIER:
        c = where(CARRIER[n], t, cache); home = c @ REL[n]              # riding its carrier
        if u <= 0: m = home
        else:
            launch = (END[CARRIER[n]] if CARRIER[n] == 'tray' else where('sleeve', a, {})) @ REL[n]  # where it sat when it left
            m = blend(launch, END[n], u, LIFTS.get(n, LIFT))
    else:
        m = blend(START[n], END[n], u, LIFTS.get(n, LIFT))
    cache[n] = m; return m

# The lid: opens to the page's open angle, then folds back flat at the end. Its turn about the hinge is taken the long way round, through upright.
lid = start['lid']; lid0 = lid.matrix_local.copy()
q = (lid0.to_quaternion().inverted() @ lid_end_local.to_quaternion())
axis, ang = q.to_axis_angle()
if ang < 3.0: axis, ang = -axis, 2 * math.pi - ang
OPEN = math.pi * .57
def lid_at(t):
    a = OPEN * sm(seg(t, .04, .14)) + (ang - OPEN) * sm(seg(t, .80, .90))
    return lid0 @ Quaternion(axis, a).to_matrix().to_4x4()

# Camera: from the page's low three-quarter view to straight overhead, framing the whole lay with a margin on every side.
cam = sc.camera; cam0 = cam.matrix_world.copy(); fov0 = cam.data.angle
cam.data.sensor_fit = 'VERTICAL'; cam.data.dof.use_dof = False
def bounds():
    lo, hi = Vector((1e9, 1e9, 1e9)), Vector((-1e9, -1e9, -1e9))
    save = {n: start[n].matrix_world.copy() for n in NAMES if n not in ('box', 'lid')}
    for n in save: start[n].matrix_world = END[n]
    lid.matrix_local = lid_at(1.0); vl.update()
    for n in NAMES:
        for o in [start[n]] + list(start[n].children_recursive):
            if o.type != 'MESH': continue
            for c in o.bound_box:
                v = o.matrix_world @ Vector(c)
                for k in range(3): lo[k] = min(lo[k], v[k]); hi[k] = max(hi[k], v[k])
    for n in save: start[n].matrix_world = save[n]
    lid.matrix_local = lid0; vl.update()
    return lo, hi
lo, hi = bounds()
FOV1 = math.radians(25); aspect = W / H; margin = float(os.environ.get('FILM_MARGIN', .07))
half_h = max((hi.y - lo.y) / 2, (hi.x - lo.x) / 2 / aspect) * (1 + 2 * margin)
dist = half_h / math.tan(FOV1 / 2) + hi.z
centre = Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, 0))
cam1 = Matrix.Translation(centre + Vector((0, 0, dist)))   # looking straight down, +Y up the frame
print('lay', tuple(round(v, 3) for v in lo), tuple(round(v, 3) for v in hi), 'dist', round(dist, 3))
# The camera always looks at a moving aim point: the box first, then the middle of the lay. It turns from its start angle to straight
# down and pulls back from its start distance to the one that frames the whole lay, so the action stays in frame throughout.
l0, q0, _ = cam0.decompose(); q1 = Quaternion()
fwd = lambda q: q @ Vector((0, 0, -1))
f0 = fwd(q0)
box_c = start['box'].matrix_world.translation + Vector((0, 0, 36 * MM))
d0 = (box_c - l0).length * float(os.environ.get('FILM_CLOSE', .8))   # starts a little closer than the page still, on the box
aim0 = box_c
aim1 = centre; d1 = dist
def cam_at(t):
    c = sm(seg(t, .10, .92)); a = sm(seg(t, .10, .40)); z = sm(seg(t, .08, .46))
    q = q0.slerp(q1, c)
    aim = aim0.lerp(aim1, a); d = d0 + (d1 - d0) * z
    cam.matrix_world = Matrix.Translation(aim - fwd(q) * d) @ q.to_matrix().to_4x4()
    cam.data.angle = fov0 + (FOV1 - fov0) * c

# FILM_CHECK=1: no render. Steps through the film and prints every time two pieces' boxes pass through each other
# (oriented boxes, shrunk by 0.6 mm so pieces resting on each other do not count). The box is checked as its floor and four walls.
def local_box(n):
    o0 = start[n]; inv = o0.matrix_world.inverted(); lo = Vector((1e9,) * 3); hi = Vector((-1e9,) * 3)
    skip = set([lid] + list(lid.children_recursive)) if n == 'box' else set()
    for o in [o0] + list(o0.children_recursive):
        if o.type != 'MESH' or o in skip: continue
        for c in o.bound_box:
            v = inv @ (o.matrix_world @ Vector(c))
            for k in range(3): lo[k] = min(lo[k], v[k]); hi[k] = max(hi[k], v[k])
    return lo, hi
def obb(M, lo, hi, shrink):
    c = M @ ((lo + hi) / 2); R = M.to_3x3(); axes = []; half = []
    for k in range(3):
        a = R.col[k]; L = a.length; axes.append(a / L); half.append(max(0, (hi[k] - lo[k]) / 2 * L - shrink))
    return c, axes, half
def sat(A, B):
    ca, aa, ha = A; cb, ab, hb = B; d = cb - ca
    tests = aa + ab + [x.cross(y) for x in aa for y in ab]
    for ax in tests:
        if ax.length < 1e-9: continue
        ax = ax.normalized()
        ra = sum(h * abs(a.dot(ax)) for a, h in zip(aa, ha)); rb = sum(h * abs(b.dot(ax)) for b, h in zip(ab, hb))
        if abs(d.dot(ax)) > ra + rb: return False
    return True
if os.environ.get('FILM_CHECK'):
    SH = .6 * MM; WALL = 3 * MM
    LB = {n: local_box(n) for n in NAMES}
    WALL = 3 * MM / start['box'].matrix_world.to_3x3().col[0].length   # 3 mm in the box's own units
    blo, bhi = LB['box']; Mb = start['box'].matrix_world.to_3x3()
    hax = max(range(3), key=lambda k: abs(Mb.col[k].z))                      # the box's height axis
    floor_low = Mb.col[hax].z > 0                                             # floor at the low end of it when that end is lower in the world
    slabs = []
    for k in range(3):
        for low in (True, False):
            if k == hax and low != floor_low: continue                        # the open top is not a slab
            lo_, hi_ = blo.copy(), bhi.copy()
            if low: hi_[k] = blo[k] + WALL
            else: lo_[k] = bhi[k] - WALL
            slabs.append((lo_, hi_))
    # The lid is a 3 mm panel with a 45 mm front flap. Panel: its thinnest local slab; flap: the panel end that overhangs the box when closed.
    WALL = 3 * MM / lid.matrix_world.to_3x3().col[0].length
    llo, lhi = LB['lid']; ext = lhi - llo; th = min(range(3), key=lambda k: ext[k])   # the flap's height axis
    lid.matrix_local = lid_at(0); vl.update(); toBox = start['box'].matrix_world.inverted() @ lid.matrix_world
    def mk(lo_, hi_): return (Vector(lo_), Vector(hi_))
    pan_lo, pan_hi = llo.copy(), lhi.copy(); pan_hi[th] = llo[th] + WALL   # the panel sits at the low end of that axis (checked by the print below)
    others = [k for k in range(3) if k != th]; dep = max(others, key=lambda k: ext[k]) if False else min(others, key=lambda k: ext[k])
    ends = []
    for side in (llo[dep], lhi[dep]):
        q = Vector((0, 0, 0)); q[dep] = side; ends.append(((toBox @ q) - Vector((0, 0, 0))).length)
    fl_lo, fl_hi = llo.copy(), lhi.copy()
    if abs((toBox @ Vector([llo[dep] if k == dep else 0 for k in range(3)]))[2]) > abs((toBox @ Vector([lhi[dep] if k == dep else 0 for k in range(3)]))[2]):
        fl_hi[dep] = llo[dep] + WALL
    else: fl_lo[dep] = lhi[dep] - WALL
    lslabs = [(pan_lo, pan_hi), (fl_lo, fl_hi)]
    print('lid axes th', th, 'dep', dep, 'panel', tuple(round(v) for v in pan_lo), tuple(round(v) for v in pan_hi), 'flap', tuple(round(v) for v in fl_lo), tuple(round(v) for v in fl_hi))
    def chain(n):
        out = []
        while n in CARRIER: n = CARRIER[n]; out.append(n)
        return out
    hits = {}
    STEPS = int(os.environ.get('FILM_CHECK', '1')) if os.environ.get('FILM_CHECK', '1') not in ('', '1') else 720
    for i in range(STEPS + 1):
        t = i / STEPS; cache = {}; M = {}
        lid.matrix_local = lid_at(t); vl.update(); M['lid'] = lid.matrix_world.copy(); M['box'] = start['box'].matrix_world.copy()
        for n in NAMES:
            if n not in ('box', 'lid'): M[n] = where(n, t, cache)
        def u(n): return seg(t, *T[n]) if n in T else 0.0
        B = {n: obb(M[n], *LB[n], SH) for n in NAMES if n not in ('box', 'lid')}
        B.update({f'lid#{k}': obb(M['lid'], lo_, hi_, SH) for k, (lo_, hi_) in enumerate(lslabs)})
        B.update({f'box#{k}': obb(M['box'], lo_, hi_, SH) for k, (lo_, hi_) in enumerate(slabs)})
        keys = list(B)
        for x in range(len(keys)):
            for y in range(x + 1, len(keys)):
                a, b = keys[x], keys[y]; na, nb = a.split('#')[0], b.split('#')[0]
                if not (0 < u(na) < 1 or 0 < u(nb) < 1 or na == 'lid' or nb == 'lid'): continue   # only something moving
                skip = False
                for c, k in ((na, nb), (nb, na)):   # a piece riding its carrier, or rising straight up out of its well
                    if k in chain(c) and u(c) < .3 and all(u(x) < .3 or x == k for x in chain(c)[:chain(c).index(k)]): skip = True
                if na.startswith('box') and nb.startswith('lid') or na.startswith('lid') and nb.startswith('box') or na == nb: skip = True
                if skip: continue
                if sat(B[a], B[b]): hits.setdefault((a, b), []).append(round(t, 3))
    for (a, b), ts in sorted(hits.items(), key=lambda kv: kv[1][0]):
        print('HIT', a, b, ts[0], '..', ts[-1], len(ts))
    print('CHECK DONE', len(hits)); raise SystemExit

# Framing (owner, 2026-12-11: nothing cut off at any point). For every frame, the smallest camera distance along the planned view
# that keeps every piece's box inside the frame with a margin; the camera never comes closer than that, eased over neighbouring frames.
FIT_M = float(os.environ.get('FILM_FIT_MARGIN', .04))
LBF = {n: local_box(n) for n in NAMES}
def corners(Mx, lo_, hi_): return [Mx @ Vector((x, y, z)) for x in (lo_.x, hi_.x) for y in (lo_.y, hi_.y) for z in (lo_.z, hi_.z)]
def pts_at(t):
    cache = {}; pts = []
    lid.matrix_local = lid_at(t); vl.update()
    for n in NAMES:
        Mx = lid.matrix_world if n == 'lid' else start['box'].matrix_world if n == 'box' else where(n, t, cache)
        pts += corners(Mx, *LBF[n])
    return pts
def smooth(xs, w):
    return [sum(xs[max(0, i - w):i + w + 1], xs[0] * 0) / len(xs[max(0, i - w):i + w + 1]) for i in range(len(xs))]
PTS = [pts_at(i / (frames - 1)) for i in range(frames)]
# The camera aims at the middle of everything in play (eased), so the action stays centred as pieces spread out.
CEN = smooth([Vector(((min(p.x for p in P) + max(p.x for p in P)) / 2, (min(p.y for p in P) + max(p.y for p in P)) / 2, aim0.z * 0 + (min(p.z for p in P) + max(p.z for p in P)) / 2)) for P in PTS], 10)
AIM = [aim0.lerp(CEN[i], sm(seg(i / (frames - 1), .03, .16))) for i in range(frames)]
AIM = [AIM[i].lerp(aim1, sm(seg(i / (frames - 1), .80, .95))) for i in range(frames)]   # settle exactly on the lay's planned centre
def need_d(i):
    t = i / (frames - 1); pts = PTS[i]
    c = sm(seg(t, .10, .92)); q = q0.slerp(q1, c); aim = AIM[i]
    fov = fov0 + (FOV1 - fov0) * c; ty = math.tan(fov / 2) * (1 - 2 * FIT_M); tx = ty * aspect
    R = q.to_matrix(); f = fwd(q); rgt = R @ Vector((1, 0, 0)); upv = R @ Vector((0, 1, 0))
    d = 0.0
    for p in pts:   # camera at aim - f*d: depth = (p-aim).f + d; needs |x| <= tx*depth, |y| <= ty*depth
        v = p - aim; z0 = v.dot(f)
        d = max(d, abs(v.dot(rgt)) / tx - z0, abs(v.dot(upv)) / ty - z0)
    return d
NEED = [need_d(i) for i in range(frames)]
PLAN = [d0 + (d1 - d0) * sm(seg(i / (frames - 1), .08, .46)) for i in range(frames)]
raw = [max(a_, b_) for a_, b_ in zip(NEED, PLAN)]
W8 = 10
held = [max(raw[max(0, i - W8):i + W8 + 1]) for i in range(frames)]                   # look ahead and behind, so the pull-back starts early
DFIT = [sum(held[max(0, i - W8):i + W8 + 1]) / len(held[max(0, i - W8):i + W8 + 1]) for i in range(frames)]
DFIT = [max(a_, b_) for a_, b_ in zip(DFIT, raw)]
print('fit', [round(DFIT[i] / dist, 2) for i in range(0, frames, 15)])
lid.matrix_local = lid0; vl.update()
def cam_at(t):
    i = round(t * (frames - 1))
    c = sm(seg(t, .10, .92)); a = sm(seg(t, .10, .40))
    q = q0.slerp(q1, c); aim = AIM[i]; d = DFIT[i]
    cam.matrix_world = Matrix.Translation(aim - fwd(q) * d) @ q.to_matrix().to_4x4()
    cam.data.angle = fov0 + (FOV1 - fov0) * c

if os.environ.get('FILM_LOOK'):   # photographic materials and light (tools/render-photo/film_look.py)
    runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../render-photo/film_look.py'), init_globals={'orig': STILL['orig'], 'start': start, 'lid': lid, 'MM': MM, 'ROOT': os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))}, run_name='look')
os.makedirs(outdir, exist_ok=True)
for i in range(frames):
    if only is not None and i not in only: continue
    if os.environ.get('SKIP') and os.path.exists(os.path.join(outdir, f'f{i:03d}.png')): continue   # pick up a render that was cut off
    t = i / (frames - 1); cache = {}
    lid.matrix_local = lid_at(t)
    for n in NAMES:
        if n in ('box', 'lid'): continue
        start[n].matrix_world = where(n, t, cache)
    cam_at(t); vl.update()
    if os.environ.get('FILM_DEBUG'): print('dbg', i, tuple(round(v,3) for v in cam.matrix_world.translation), round(math.degrees(cam.data.angle),1), {n: tuple(round(v,3) for v in start[n].matrix_world.translation) for n in ('box','tray','pack-leftTop','zip')}, sorted([(round(max(o.dimensions),2), o.name, o.parent and o.parent.name, o.data.materials[0].name if o.data.materials else '', tuple(round(v,3) for v in o.matrix_world.translation)) for o in sc.objects if o.type=='MESH'], reverse=True)[:8])
    r.filepath = os.path.join(outdir, f'f{i:03d}.png')
    bpy.ops.render.render(write_still=True)
    print('frame', i, flush=True)
