# Scroll-scrubbed unboxing film: the closed presentation box opens, then the lift-out tray rises from the box and settles beside it.
# Runs under the bpy Python module (pip install bpy). Export the scene first with: node export.js <dir> package-unboxing
# Usage: python unbox.py package-unboxing.glb package-unboxing.json outdir frames samples scale [frame,frame,...|all] [exposure]
# Geometry, sizes and the end pose are the page's package-unboxing pose unchanged; only the lid angle and tray position move over time.
# Env: UNBOX_KEEP=1 keeps the dice pouch and dice. The ground becomes a shadow catcher on a transparent film (RGBA frames).
import sys, math, runpy, os
args = sys.argv[1:]
glb, meta, outdir, frames, samples, scale = args[0], args[1], args[2], int(args[3]), int(args[4]), float(args[5])
only = [int(x) for x in args[6].split(',')] if len(args) > 6 and args[6] != 'all' else None
exposure = float(args[7]) if len(args) > 7 else 0.0
import bpy
from mathutils import Vector, Matrix, Quaternion
real_render = bpy.ops.render.render
bpy.ops.render.render = lambda **k: None
sys.argv = ['blender', '--', glb, meta, '/tmp/_unused.png', str(scale), str(samples), str(exposure)]
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'render_still.py'), run_name='__main__')
bpy.ops.render.render = real_render
sc = bpy.context.scene
ob = bpy.data.objects
FOAM_TOP = 37.0  # fit.foamTop in packaging.js: the tray rests here inside the box (package-covered pose)

def kids(o): return [c for c in o.children]
# Find the pieces by structure, not by exported names: the box group holds the lid (the one child turned about its hinge),
# the tray group sits on the surface with one child of about 20 parts.
box = max((o for o in ob if o.type == 'EMPTY'), key=lambda o: len([c for c in o.children_recursive if c.type == 'MESH']) if len(o.children) == 12 else -1)
lid = next(c for c in box.children if c.type == 'EMPTY' and len(c.children) == 2)
root = box.parent
others = [c for c in root.children if c is not box]
tray = max(others, key=lambda o: len([c for c in o.children_recursive if c.type == 'MESH']))
extras = [o for o in others if o is not tray]
if not os.environ.get('UNBOX_KEEP'):
    for e in extras:
        for c in [e] + list(e.children_recursive): c.hide_render = True
def span(o):
    q = [o.matrix_world @ Vector(c) for c in o.bound_box]; return max(max(v[k] for v in q) - min(v[k] for v in q) for k in range(3))
ground = max((o for o in ob if o.type == 'MESH'), key=span)
ground.is_shadow_catcher = True  # the page's ground plane: keep its shadows, drop its colour
print('ground', ground.name, round(span(ground), 3))
sc.render.film_transparent = True
sc.render.image_settings.color_mode = 'RGBA'

for o in (box, lid, tray): o.rotation_mode = 'QUATERNION'
lid_open = lid.rotation_quaternion.copy()
tray_end_loc, tray_end_rot = tray.location.copy(), tray.rotation_quaternion.copy()
# In the box: box position and turn, raised to the foam top (local up is -Y in the exported frame).
tray_in_loc = box.location + box.rotation_quaternion @ Vector((0, -FOAM_TOP, 0))
tray_in_rot = box.rotation_quaternion.copy()
lift = 140.0  # mm the tray rises clear of the walls before it moves across

cam = sc.camera
cam_end = cam.matrix_world.copy()
def centre(o):
    q = [m.matrix_world @ Vector(c) for m in [o] + list(o.children_recursive) if m.type == 'MESH' for c in m.bound_box]
    return sum(q, Vector()) / len(q)
bpy.context.view_layer.update()
mid = (centre(box) + centre(tray)) / 2
fwd = (cam_end.to_3x3() @ Vector((0, 0, -1))).normalized()
PUSH = float(os.environ.get('UNBOX_PUSH', .1))   # share of the camera distance it starts closer
cam_start_loc = cam_end.translation + (centre(box) - mid) + fwd * (cam_end.translation - mid).length * PUSH
sm = lambda t: t * t * (3 - 2 * t)
seg = lambda t, a, b: min(1, max(0, (t - a) / (b - a)))
os.makedirs(outdir, exist_ok=True)
for i in range(frames):
    if only is not None and i not in only: continue
    t = i / (frames - 1)
    a = sm(seg(t, .06, .46))                       # lid: closed, then opens
    lid.rotation_quaternion = Quaternion().slerp(lid_open, a)
    up = sm(seg(t, .52, .68)); across = sm(seg(t, .62, .9)); down = sm(seg(t, .82, .96))
    base = tray_in_loc.lerp(tray_end_loc, across)
    tray.location = base + Vector((0, -lift * up * (1 - down), 0))
    tray.rotation_quaternion = tray_in_rot.slerp(tray_end_rot, across)
    c = sm(seg(t, .3, .9)); cam.matrix_world = Matrix.Translation(cam_start_loc.lerp(cam_end.translation, c)) @ cam_end.to_3x3().to_4x4()
    sc.render.filepath = os.path.join(outdir, f'f{i:03d}.png')
    bpy.ops.render.render(write_still=True)
    print('frame', i, flush=True)
