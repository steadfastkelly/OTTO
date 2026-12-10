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
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'render_still.py'), run_name='__main__')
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

# Each piece's flight, as [leave, land] in film time 0..1. Shufflers: the top one leaves first; the stack lands bottom first and the last one turns over in the air.
T = {'zip': (.13, .22), 'tray': (.20, .31),
     'sleeve': (.31, .38), 'guide-0': (.39, .45),
     'shuffler-0': (.33, .40), 'shuffler-1': (.36, .52), 'shuffler-2': (.39, .47), 'shuffler-3': (.42, .45),
     'rod-0': (.45, .51), 'rod-1': (.47, .53), 'rod-2': (.49, .55), 'rod-3': (.51, .57),
     'pouch': (.53, .60), 'die-0': (.56, .62), 'die-1': (.58, .64), 'dealer': (.60, .66),
     'pack-leftTop': (.64, .72), 'pack-rightTop': (.67, .75), 'pack-leftUnder': (.71, .79), 'pack-rightUnder': (.74, .82)}
LIFT = 140 * MM   # how far above the higher of its two rests a piece travels
sm = lambda t: t * t * (3 - 2 * t)
seg = lambda t, a, b: min(1.0, max(0.0, (t - a) / (b - a)))
def blend(A, B, u, lift):
    la, qa, sa = A.decompose(); lb, qb, _ = B.decompose()
    up = sm(seg(u, 0, .3)); across = sm(seg(u, .15, .85)); down = sm(seg(u, .7, 1))
    p = la.lerp(lb, across); top = max(la.z, lb.z) + lift
    p.z = (la.z + (top - la.z) * up) * (1 - across) + (top + (lb.z - top) * down) * across if u < 1 else lb.z
    if u <= 0: p = la.copy()
    return Matrix.Translation(p) @ qa.slerp(qb, across).to_matrix().to_4x4() @ Matrix.Diagonal(sa.to_4d())  # keeps the importer's mm-to-m scale
def where(n, t, cache):
    if n in cache: return cache[n]
    a, b = T[n]; u = seg(t, a, b)
    if n in CARRIER:
        c = where(CARRIER[n], t, cache); home = c @ REL[n]              # riding its carrier
        if u <= 0: m = home
        else:
            launch = (END[CARRIER[n]] if CARRIER[n] == 'tray' else where('sleeve', a, {})) @ REL[n]  # where it sat when it left
            m = blend(launch, END[n], u, LIFT)
    else:
        m = blend(START[n], END[n], u, LIFT)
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

os.makedirs(outdir, exist_ok=True)
for i in range(frames):
    if only is not None and i not in only: continue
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
