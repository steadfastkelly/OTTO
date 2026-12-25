# Turntable sequence of the hero tile: front, side, back, with the key light sweeping from 45 deg above right to 45 deg above left.
# Runs under the bpy Python module (pip install bpy): python turn.py ... ; export the scene first with: node export.js <dir> reverse
# Env: TURN_ALPHA=1 renders with no floor on a transparent background; TURN_FIX, TURN_KEY_W, TURN_KEY_SIZE tune materials and the key.
# Usage: python turn.py scene.glb scene.json outdir frames samples width height [frame,frame,...] [exposure]
import sys, math, runpy, os
args = sys.argv[1:]
glb, meta, outdir, frames, samples, W, H = args[0], args[1], args[2], int(args[3]), int(args[4]), int(args[5]), int(args[6])
only = [int(x) for x in args[7].split(',')] if len(args) > 7 and args[7] != 'all' else None
exposure = float(args[8]) if len(args) > 8 else 0.0
import bpy
from mathutils import Vector, Matrix
real_render = bpy.ops.render.render
bpy.ops.render.render = lambda **k: None
sys.argv = ['blender', '--', glb, meta, '/tmp/_unused.png', '1', str(samples), str(exposure)]
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'render_still.py'), run_name='__main__')
bpy.ops.render.render = real_render
sc = bpy.context.scene
bpy.context.view_layer.update()

meshes = [o for o in sc.objects if o.type == 'MESH']
for o in [o for o in meshes if max(o.dimensions) > 0.1]: bpy.data.objects.remove(o)  # the page's ground plane
meshes = [o for o in sc.objects if o.type == 'MESH']
FIX = os.environ.get('TURN_FIX', '')
for o in meshes:
    m = o.active_material
    if not (m and m.node_tree): continue
    imgs = [n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE']
    if 'u' in FIX and o.name == 'Mesh_4':  # bronze underlay: drop the streak map, keep a smooth polished bronze
        for n in imgs:
            for out in n.outputs:
                for l in list(out.links): m.node_tree.links.remove(l)
        print('underlay inputs', [(i.name, i.is_linked) for i in m.node_tree.nodes['Principled BSDF'].inputs if i.is_linked])
    if 'c' in FIX and o.name == 'Mesh_5': o.hide_render = True
    if 'x' in FIX and o.name == 'Mesh_4': o.hide_render = True
    if 'b' in FIX and o.name == 'Mesh_4':  # satin bronze: catches the key light, so the window under the amber matches the glowing bevel
        bs = m.node_tree.nodes['Principled BSDF']
        for nm in ('Metallic', 'Roughness'):
            for l in list(bs.inputs[nm].links): m.node_tree.links.remove(l)
        bs.inputs['Metallic'].default_value = float(os.environ.get('TURN_BM', .55)); bs.inputs['Roughness'].default_value = float(os.environ.get('TURN_BR', .5))
        bs.inputs['Base Color'].default_value = (0.55, 0.30, 0.16, 1)
    if 'k' in FIX and o.name == 'Mesh_5':  # mark cap overlaps the amber shell: drop its own volume so the overlap is not absorbed twice (read as a dark box)
        out = [n for n in m.node_tree.nodes if n.type == 'OUTPUT_MATERIAL'][0]
        for l in list(out.inputs['Volume'].links): m.node_tree.links.remove(l)
    if 'w' in FIX and o.name == 'Mesh_4':  # underlay reaches the tile edge, so its border does not read as a box through the amber
        sh = max((x for x in meshes if x.name == 'Mesh_3'), key=lambda x: 1)
        k = float(os.environ.get('TURN_UNDER', 0.985))
        o.scale = (o.scale[0] * sh.dimensions[0] * k / o.dimensions[0], o.scale[1], o.scale[2] * sh.dimensions[2] * k / o.dimensions[2])
pts = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
c = (lo + hi) / 2
# Tile axes from the geometry: the face mesh (several image textures) sits toward the front.
def mesh_center(o):
    q = [o.matrix_world @ Vector(v) for v in o.bound_box]; return sum(q, Vector()) / 8
def is_face(o):
    m = o.active_material
    return m and m.use_nodes and len([n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.label != 'extbump']) >= 3
faces = [o for o in meshes if is_face(o)]
# principal axes via the vertices of all meshes
# Axis-aligned in the exported scene: the smallest bounding extent is the thickness, the largest the height.
ext = hi - lo; order = sorted(range(3), key=lambda i: ext[i])
ax = [Vector([1.0 if j == i else 0.0 for j in range(3)]) for i in order]
thick, mid, long_ = ax
# The tile can sit turned in its own plane: find its long axis from the outline of a shell (few vertices, evenly spread), within the face plane.
shell = min([o for o in meshes if len(o.data.vertices) > 500], key=lambda o: len(o.data.vertices))
e1, e2 = mid, long_
P = [o.matrix_world @ v.co for o in [shell] for v in o.data.vertices]
m = sum(P, Vector()) / len(P)
sxx = sum(((p - m).dot(e1)) ** 2 for p in P); syy = sum(((p - m).dot(e2)) ** 2 for p in P); sxy = sum((p - m).dot(e1) * (p - m).dot(e2) for p in P)
ang = 0.5 * math.atan2(2 * sxy, syy - sxx)  # angle of the major axis from e2 toward e1
long_ = (e2 * math.cos(ang) + e1 * math.sin(ang)).normalized(); mid = thick.cross(long_).normalized()
print('in-plane turn (deg)', math.degrees(ang))
fwd = thick if not faces or (mesh_center(faces[0]) - c).dot(thick) > 0 else -thick
cam = sc.camera
cam_up = (cam.matrix_world.to_3x3() @ Vector((0, 1, 0)))
up = long_ if cam_up.dot(long_) > 0 else -long_
right = fwd.cross(up).normalized()  # right-handed basis: x = fwd x up (the viewer's left), y = front normal, z = up
print('faces', len(faces), 'fwd', fwd, 'up', up)

pivot = bpy.data.objects.new('pivot', None); sc.collection.objects.link(pivot)
pivot.matrix_world = Matrix.Translation(c)
basis = Matrix((right, fwd, up)).transposed().to_4x4(); basis.translation = c  # columns: x=right, y=front normal, z=up
pivot.matrix_world = basis
bpy.context.view_layer.update()
for o in meshes:
    mw = o.matrix_world.copy(); o.parent = pivot; o.matrix_world = mw
bpy.context.view_layer.update()
# Canonical pose: front normal toward -Y (camera side), up +Z, x toward -X; standing on the floor at z=0.
ext_up = max(abs((p - c).dot(up)) for p in pts)
canon = Matrix.Rotation(math.pi, 4, 'Z'); canon.translation = Vector((0, 0, ext_up))
pivot.matrix_world = canon
base_rot = pivot.matrix_world.copy()

# Remove the page's lights; one moving key, a faint fill, a dark seamless ground.
for o in [o for o in sc.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o)
key = bpy.data.lights.new('key', 'AREA'); key.shape = 'DISK'; key.size = float(os.environ.get('TURN_KEY_SIZE', 0.07)); key.energy = float(os.environ.get('TURN_KEY_W', 6)); key.color = (1, .95, .88)
K = bpy.data.objects.new('key', key); sc.collection.objects.link(K)
fill = bpy.data.lights.new('fill', 'AREA'); fill.size = 0.4; fill.energy = .5; fill.color = (.78, .84, 1)
F = bpy.data.objects.new('fill', fill); sc.collection.objects.link(F); F.location = (0, -0.35, 0.05); F.rotation_euler = (Vector((0, 0, ext_up)) - F.location).to_track_quat('-Z', 'Y').to_euler()
bpy.ops.mesh.primitive_plane_add(size=3, location=(0, 0, 0)); floor = bpy.context.active_object
fm = bpy.data.materials.new('floor'); fm.use_nodes = True; fp = fm.node_tree.nodes['Principled BSDF']
fp.inputs['Base Color'].default_value = (0.012, 0.014, 0.024, 1); fp.inputs['Roughness'].default_value = 0.32; fp.inputs['Specular IOR Level'].default_value = 0.35
floor.data.materials.append(fm)
if os.environ.get('TURN_ALPHA'):  # float on the page: no floor, transparent film, RGBA frames
    bpy.data.objects.remove(floor); sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
wn = sc.world.node_tree
for n in wn.nodes:
    if n.type == 'BACKGROUND': n.inputs['Color'].default_value = (0.010, 0.012, 0.022, 1); n.inputs['Strength'].default_value = 0.15

# Camera: straight on, slightly above, tile about 58% of frame height.
cam.parent = None; cam.rotation_mode = 'XYZ'
cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(22); cam.data.dof.use_dof = False
tile_h = 2 * ext_up; dist = (tile_h / 0.58) / 2 / math.tan(math.radians(11))
target = Vector((0, 0, ext_up))
cam.location = target + Vector((0, -dist * math.cos(math.radians(8)), dist * math.sin(math.radians(8))))
cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
r = sc.render; r.resolution_x = W; r.resolution_y = H; sc.view_settings.exposure = exposure
if os.environ.get('TURN_CARDS'):   # reflection cards: see studio_cards.py
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import studio_cards
    studio_cards.add_cards(target, ext_up * 2, k=float(os.environ.get('TURN_CARDS_K', 1)))
os.makedirs(outdir, exist_ok=True)
R = 0.32
for i in range(frames):
    if only is not None and i not in only: continue
    t = i / (frames - 1)
    pivot.matrix_world = Matrix.Rotation(-math.pi * t, 4, 'Z') @ base_rot
    az = math.radians(45 - 90 * t); el = math.radians(45)  # azimuth measured from the camera direction, positive to the right
    K.location = target + Vector((R * math.cos(el) * math.sin(az), -R * math.cos(el) * math.cos(az), R * math.sin(el)))
    K.rotation_euler = (target - K.location).to_track_quat('-Z', 'Y').to_euler()
    r.filepath = os.path.join(outdir, f'f{i:03d}.png')
    bpy.ops.render.render(write_still=True)
    print('frame', i, flush=True)
    if i == (only or [0])[0]: print('cam', cam.location, 'key', K.location, 'ext_up', ext_up, [ (o.name, tuple(round(v,4) for v in o.matrix_world.translation)) for o in meshes[:2]])
