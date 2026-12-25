# Turntable of the bronze dealer tile alone: mark face, steel edge, DEALER face; key light sweeps like turn.py. Transparent RGBA frames.
# Env: DT_NODE picks the node, DT_FLIP=1 ends on its up face (render the second half from dealer-back so both engravings show).
# Usage: python dealer_turn.py scene.glb scene.json outdir frames samples W H [frames|all] [exposure]
# The scene is any packaging export with a node named 'dealer' lying mark side up (e.g. package-film-end).
import sys, math, runpy, os
a = sys.argv[1:]
glb, meta, outdir, frames, samples, W, H = a[0], a[1], a[2], int(a[3]), int(a[4]), int(a[5]), int(a[6])
only = [int(x) for x in a[7].split(',')] if len(a) > 7 and a[7] != 'all' else None
exposure = float(a[8]) if len(a) > 8 else 0.0
import bpy
from mathutils import Vector, Matrix
real = bpy.ops.render.render; bpy.ops.render.render = lambda **k: None
sys.argv = ['blender', '--', glb, meta, '/tmp/_unused.png', '1', str(samples), str(exposure)]
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'render_still.py'), run_name='__main__')
bpy.ops.render.render = real
sc = bpy.context.scene; bpy.context.view_layer.update()
NODE = os.environ.get('DT_NODE', 'dealer')  # package-detail names its two dealers dealer-front (mark up) and dealer-back (DEALER up)
root = next(o for o in sc.objects if o.name.split('.')[0] == NODE)
keep = set([root] + list(root.children_recursive))
for o in [o for o in sc.objects if o.type == 'MESH' and o not in keep]: bpy.data.objects.remove(o)
meshes = [o for o in sc.objects if o.type == 'MESH']
pts = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
lo = Vector([min(p[i] for p in pts) for i in range(3)]); hi = Vector([max(p[i] for p in pts) for i in range(3)]); c = (lo + hi) / 2
ext = hi - lo; order = sorted(range(3), key=lambda i: ext[i])
ax = [Vector([1.0 if j == i else 0.0 for j in range(3)]) for i in order]
fwd = ax[0] if ax[0].z >= 0 else -ax[0]          # the face lying up faces +Z
if os.environ.get('DT_FLIP'): fwd = -fwd           # start on the far face, so the up face (DEALER) arrives at the end of the turn
# The dealer can lie turned in its own plane: take its long axis from the spread of its vertices across that plane.
e1, e2 = ax[1], ax[2]
P = [o.matrix_world @ v.co for o in meshes for v in o.data.vertices]; m0 = sum(P, Vector()) / len(P)
sxx = sum(((p - m0).dot(e1)) ** 2 for p in P); syy = sum(((p - m0).dot(e2)) ** 2 for p in P); sxy = sum((p - m0).dot(e1) * (p - m0).dot(e2) for p in P)
ang = 0.5 * math.atan2(2 * sxy, syy - sxx)
up = (e2 * math.cos(ang) + e1 * math.sin(ang)).normalized(); right = fwd.cross(up).normalized()
if os.environ.get('DT_UPFLIP'): up = -up; right = -right
pivot = bpy.data.objects.new('pivot', None); sc.collection.objects.link(pivot)
B = Matrix((right, fwd, up)).transposed().to_4x4(); B.translation = c; pivot.matrix_world = B
bpy.context.view_layer.update()
for o in keep:
    if o.parent not in keep: mw = o.matrix_world.copy(); o.parent = pivot; o.matrix_world = mw
ext_up = max(abs((p - c).dot(up)) for p in pts)
base = Matrix.Rotation(math.pi, 4, 'Z'); base.translation = Vector((0, 0, ext_up)); pivot.matrix_world = base
for o in [o for o in sc.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o)
key = bpy.data.lights.new('key', 'AREA'); key.shape = 'DISK'; key.size = float(os.environ.get('DT_KEY_SIZE', .12)); key.energy = float(os.environ.get('DT_KEY_W', 8)); key.color = (1, .95, .88)
K = bpy.data.objects.new('key', key); sc.collection.objects.link(K)
fl = bpy.data.lights.new('fill', 'AREA'); fl.size = .5; fl.energy = .8; fl.color = (.78, .84, 1)
F = bpy.data.objects.new('fill', fl); sc.collection.objects.link(F); F.location = (0, -.35, .05)
F.rotation_euler = (Vector((0, 0, ext_up)) - F.location).to_track_quat('-Z', 'Y').to_euler()
for o in [o for o in sc.objects if o.type == 'MESH' and max(o.dimensions) > .1]: bpy.data.objects.remove(o)
sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
for n in sc.world.node_tree.nodes:
    if n.type == 'BACKGROUND': n.inputs['Color'].default_value = (.010, .012, .022, 1); n.inputs['Strength'].default_value = .25
cam = sc.camera; cam.parent = None; cam.rotation_mode = 'XYZ'
cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(22); cam.data.dof.use_dof = False
dist = (2 * ext_up / .58) / 2 / math.tan(math.radians(11)); target = Vector((0, 0, ext_up))
cam.location = target + Vector((0, -dist * math.cos(math.radians(8)), dist * math.sin(math.radians(8))))
cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
r = sc.render; r.resolution_x = W; r.resolution_y = H; sc.view_settings.exposure = exposure
if os.environ.get('TURN_CARDS'):   # reflection cards: see studio_cards.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import studio_cards
    studio_cards.add_cards(target, ext_up * 2, k=float(os.environ.get('TURN_CARDS_K', 1)))
os.makedirs(outdir, exist_ok=True)
for i in range(frames):
    if only is not None and i not in only: continue
    t = i / (frames - 1)
    pivot.matrix_world = Matrix.Rotation(-math.pi * t, 4, 'Z') @ base
    az = math.radians(45 - 90 * t); el = math.radians(45); R = .32
    K.location = target + Vector((R * math.cos(el) * math.sin(az), -R * math.cos(el) * math.cos(az), R * math.sin(el)))
    K.rotation_euler = (target - K.location).to_track_quat('-Z', 'Y').to_euler()
    r.filepath = os.path.join(outdir, f'f{i:03d}.png'); bpy.ops.render.render(write_still=True); print('frame', i, flush=True)
