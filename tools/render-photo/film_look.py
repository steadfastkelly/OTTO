# The photographic look for the unboxing film (owner, 2026-12-24). film.py runs this when FILM_LOOK=1, after it has built its paths and camera,
# so no piece, size, place or move changes: only surfaces, edges, the depth of the marks and the light.
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.join(ROOT, 'tools/render-photo'))
from shapes import link, lin, artwork, place, cutter, cut, slab
E = lambda k, v: float(os.environ.get(k, v))
sc = bpy.context.scene; vl = bpy.context.view_layer
meshes = lambda o: [c for c in [o] + list(o.children_recursive) if c.type == 'MESH']
base = lambda o: o.data.materials[0].name if o.data.materials else ''
kind = lambda m: orig.get(m.name.split('.')[0], '')   # grooves and copies keep the family of the material they came from
# A wrapped board has one skin. The page builds the lid from two panels and the base from five; here each is one body of exactly the same
# size and place, so its edges can round over the way paper turns a board and no corner shows a seam.
def span(objs):
    v = [o.matrix_world @ q.co for o in objs for q in o.data.vertices]; return [min(q[k] for q in v) for k in range(3)], [max(q[k] for q in v) for k in range(3)]
def body(old, verts, faces, radius, printed=None):
    """verts in world space. printed: the face that keeps the lid's printed line, with the place it had on the old panel."""
    a = old[0]; ms = list(a.data.materials); me = bpy.data.meshes.new(a.name); me.from_pydata([a.matrix_world.inverted() @ Vector(v) for v in verts], [], faces)
    for m in ms: me.materials.append(m)
    if printed is not None:
        me.polygons[printed].material_index = slot = next(i for i, m in enumerate(ms) if m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].links)
        uv = a.data.uv_layers.active.data; src = [(a.data.vertices[a.data.loops[l].vertex_index].co, uv[l].uv) for f in a.data.polygons if f.material_index == slot for l in f.loop_indices]
        A = np.array([[*c_, 1] for c_, _ in src]); fit = np.linalg.lstsq(A, np.array([list(u) for _, u in src]), rcond=None)[0]; new = me.uv_layers.new(name=a.data.uv_layers.active.name)
        for l in me.loops: new.data[l.index].uv = np.array([*me.vertices[l.vertex_index].co, 1]) @ fit
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    unit = a.matrix_world.to_3x3().col[0].length; a.data = me; m = a.modifiers.new('edge', 'BEVEL'); m.width = radius * MM / unit; m.segments = 4; m.limit_method = 'ANGLE'; m.angle_limit = 1.; m.use_clamp_overlap = False
    vl.update(); me = bpy.data.meshes.new_from_object(a.evaluated_get(bpy.context.evaluated_depsgraph_get())); a.modifiers.clear(); a.data = me
    for o in old[1:]: bpy.data.objects.remove(o)
    vl.update(); lo, hi = span([a]); print('body', a.name, 'mm', [round((h - l) / MM, 1) for l, h in zip(lo, hi)], len(me.vertices)); return a
is_paper = lambda o: kind(o.data.materials[0]) == 'softtouch'
parts = sorted((o for o in meshes(lid) if is_paper(o)), key=lambda o: -len(o.data.materials)); (x0, y1, zt), (x1, y2, z2) = span([parts[0]]); (_, y0, zf), _ = span([parts[1]])   # panel, then flap
prof = [(y0, zf), (y1, zf), (y1, zt), (y2, zt), (y2, z2), (y0, z2)]
panel = body(parts, [(x, *q) for x in (x0, x1) for q in prof], [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)] + [(0, 1, 2, 5), (2, 3, 4, 5), (6, 7, 8, 11), (8, 9, 10, 11)], 1.45, printed=2)
walls = [o for o in meshes(start['box']) if o not in meshes(lid) and is_paper(o)]; (x0, y0, z0), (x1, y1, z1) = span(walls); t = 3 * MM
ring_ = lambda d, z: [(x0 + d, y0 + d, z), (x1 - d, y0 + d, z), (x1 - d, y1 - d, z), (x0 + d, y1 - d, z)]
quad = lambda a, b: [(a + i, a + (i + 1) % 4, b + (i + 1) % 4, b + i) for i in range(4)]
body(walls, ring_(0, z0) + ring_(0, z1) + ring_(t, z1) + ring_(t, z0 + t), [(0, 1, 2, 3)] + quad(0, 4) + quad(4, 8) + quad(8, 12) + [(12, 13, 14, 15)], 1.1)
# The blind marks (box lid, card sleeve) as real presses into the board, in place of the texture that only shaded them.
def groove(m, shade):   # pressed board and milled metal are a shade deeper than the face around them, which is what the eye finds from far away
    g = m.copy(); g.name = m.name + '.groove'; g['shade'] = shade; return g
def press(o, share, depth, shade):
    vl.update(); v = [o.matrix_world @ q.co for q in o.data.vertices]; tz = max(q.z for q in v); lo = [min(q[k] for q in v) for k in (0, 1)]; hi = [max(q[k] for q in v) for k in (0, 1)]
    ms = o.data.materials; paper = ms[0]; width = share * (hi[0] - lo[0]) / MM
    for i, m in enumerate(ms):   # the face that carried the drawn mark goes back to plain paper
        if kind(m) == 'softtouch' and i and not m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].links:
            for f in o.data.polygons:
                if f.material_index == i: f.material_index = 0
    mw, par, mpi = o.matrix_world.copy(), o.parent, o.matrix_parent_inverse.copy(); kids = [(k, k.matrix_world.copy()) for k in o.children]; o.parent = None; o.data.transform(mw); o.matrix_world.identity(); vl.update()
    c = cutter([p for ps in place(artwork(ROOT + '/tools/render-three/mark-brand.svg', whole=True), width=width).values() for p in ps], 0, depth, groove(paper, shade))
    c.scale = (MM,) * 3; c.location = ((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, tz); vl.update(); cut(o, [c])
    o.data.transform(mw.inverted()); o.parent = par; o.matrix_parent_inverse = mpi; o.matrix_world = mw; vl.update()
    for k, w in kids: k.matrix_world = w
    print('press', o.name, len(o.data.vertices), 'corners, mark mm', round(width, 1))
press(panel, .2, E('LIDCUT', 1.6), .45); press(next(o for o in meshes(start['sleeve']) if kind(o.data.materials[0]) == 'softtouch'), .26, E('SLEEVECUT', 1.1), .45)
dbody, dface = sorted((o for o in meshes(start['dealer'])), key=lambda o: -len(o.data.vertices)); bpy.data.objects.remove(dface); press(dbody, 14.2 / 22.8, .75, .3)

# The tiles in the four packs, cut like the big ones: the page prints their faces from small pictures, which went pale and flat.
INK = {'#171839': '#141636'}; paints = {}
def ink(c_):
    if c_ not in paints:
        m = paints[c_] = bpy.data.materials.new('ink'); m.use_nodes = True; q = m.node_tree.nodes['Principled BSDF'].inputs
        q['Base Color'].default_value = lin(INK.get(c_, c_)); q['Roughness'].default_value = .4; q['Specular IOR Level'].default_value = .2
    return paints[c_]
suit = lambda k: [f'{i}{k}' for i in range(1, 10) for _ in range(4)]; four = lambda *k: [q for q in k for _ in range(4)]; run = lambda k, a, b: [f'{k}{i}' for i in range(a, b + 1)]   # packManifest in vignette-v4/packaging.js
manifest = {'leftTop': suit('Crak') + run('Joker', 1, 4), 'leftUnder': suit('Bam') + [None] * 4, 'rightUnder': suit('Dot') + [None] * 4,
            'rightTop': four('NorthWind', 'EastWind', 'WestWind', 'SouthWind', 'RedDragon', 'GreenDragon', 'SoapDragon') + run('Flower', 1, 8) + run('Joker', 5, 8)}
n = 0; seen = {}
for pack, names in manifest.items():
    two = [o for o in meshes(start['pack-' + pack]) if len(o.data.materials) == 2]
    zmax = lambda o: max((o.matrix_world @ v.co).z for v in o.data.vertices); high = max(map(zmax, two)); shells = [o for o in two if zmax(o) > high - .002]   # each tile's ivory third, not its amber one
    names = [k for k in names if k]   # blanks carry no print and stay as they are
    if len(shells) != len(names): raise SystemExit(f'{pack}: {len(shells)} printed faces, {len(names)} expected')
    shells.sort(key=lambda o: (-round(o.matrix_world.translation.y / MM), o.matrix_world.translation.x))
    for name, o in zip(names, shells):
        if o.data.name in seen:
            if seen[o.data.name][0] != name: raise SystemExit('tile order does not match the manifest')
            o.data = seen[o.data.name][1]; continue
        key = o.data.name; mw = o.matrix_world.copy(); ivory = o.data.materials[0]; big = Matrix.Scale(1 / MM, 4) @ Matrix.Translation(-mw.translation) @ mw   # worked in millimetres around the tile's own centre
        ends = [(big @ v.co).z for v in o.data.vertices]; top_ = max(ends); kid = slab('t', 22.225, 31.75, 2, min(ends), top_, 0, 2, ivory, seg=8); vl.update()
        cs = [cutter(polys, top_, .8, ink(col)) for col, polys in place(artwork(f'{ROOT}/handoff/assets/tiles/{name}.svg'), height=24.119).items()]
        vl.update(); whole = [d for d in kid.dimensions]; keep_ = kid.data.copy()
        for solver in ('EXACT', 'MANIFOLD'):   # the exact solver now and then drops the body: check its size, and fall back
            tools = [c.copy() for c in cs]
            for c in tools: c.data = c.data.copy(); link(c)
            kid.data = keep_.copy(); vl.update(); cut(kid, tools, solver); vl.update()
            if all(abs(a_ - b_) < .05 for a_, b_ in zip(whole, kid.dimensions)) and len(kid.data.materials) >= 2: break
        else: raise SystemExit('could not cut ' + name)
        [bpy.data.objects.remove(c) for c in cs]; kid.data.transform(big.inverted()); o.data = kid.data; seen[key] = (name, o.data); n += 1; bpy.data.objects.remove(kid)
print('pack tiles cut', n)

def tune(m):
    k = kind(m); nt = m.node_tree
    if not m.use_nodes or 'Principled BSDF' not in nt.nodes: return
    p = nt.nodes['Principled BSDF']; N, K = nt.nodes.new, nt.links.new; I = p.inputs
    edge = {'softtouch': .35, 'foam': .7, 'steel': .15}.get(k, 0) * MM
    if edge:   # nothing made by hand or by machine has a perfectly sharp edge
        bv = N('ShaderNodeBevel'); bv.samples = 3; bv.inputs['Radius'].default_value = edge
        n = I['Normal'].links[0].from_node if I['Normal'].links else None
        while n and n.type == 'BUMP' and n.inputs['Normal'].links: n = n.inputs['Normal'].links[0].from_node
        if n is None: K(bv.outputs[0], I['Normal'])
        elif n.type == 'BUMP': K(bv.outputs[0], n.inputs['Normal'])
    def uneven(lo_, hi_, size):   # handling and wrap: gloss that is not the same everywhere
        t = N('ShaderNodeTexNoise'); g = N('ShaderNodeNewGeometry') ; tc = N('ShaderNodeTexCoord'); K(tc.outputs['Object'], t.inputs[0]); t.inputs['Scale'].default_value = 1 / size; t.inputs['Detail'].default_value = 5
        r = N('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .3; r.inputs['From Max'].default_value = .7; r.inputs['To Min'].default_value = lo_; r.inputs['To Max'].default_value = hi_; K(t.outputs[0], r.inputs[0]); [nt.links.remove(l) for l in I['Roughness'].links]; K(r.outputs[0], I['Roughness'])
    if k == 'softtouch':
        uneven(.5, .6, 45); I['Specular IOR Level'].default_value = .3; I['Specular Tint'].default_value = (.42, .55, 1, 1); I['Sheen Weight'].default_value = 0
        if not I['Base Color'].links: I['Base Color'].default_value = lin('#18213f')
    elif k == 'foam':
        t = N('ShaderNodeTexVoronoi'); g = N('ShaderNodeNewGeometry'); K(g.outputs['Position'], t.inputs['Vector']); t.inputs['Scale'].default_value = 900; h = N('ShaderNodeMapRange'); K(t.outputs['Distance'], h.inputs[0]); h.inputs['From Max'].default_value = .6; h.inputs['To Min'].default_value = .008; h.inputs['To Max'].default_value = .022   # open cells: dark pores in a lighter web
        x = N('ShaderNodeCombineColor'); [K(h.outputs[0], x.inputs[q]) for q in (0, 1, 2)]; w = N('ShaderNodeMix'); w.data_type = 'RGBA'; w.blend_type = 'MULTIPLY'; w.inputs[0].default_value = 1; w.inputs[7].default_value = (.86, .95, 1.15, 1); K(x.outputs[0], w.inputs[6]); K(w.outputs[2], I['Base Color']); I['Sheen Weight'].default_value = .1; I['Specular IOR Level'].default_value = .15
    elif k == 'steel':
        I['Base Color'].default_value = lin('#bf8450'); I['Metallic'].default_value = 1; I['Anisotropic'].default_value = .6; I['Roughness'].default_value = .38
        for n in nt.nodes:
            if n.type == 'BUMP' and n.inputs['Height'].links and n.inputs['Height'].links[0].from_node.label == 'extbump': n.inputs['Strength'].default_value = 1; n.inputs['Distance'].default_value = .004
    elif k == 'tweed' and I['Base Color'].links:   # the new key is stronger, so the wool is held down to the same navy as the board
        h = N('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = .82; h.inputs['Value'].default_value = .6; K(I['Base Color'].links[0].from_socket, h.inputs['Color']); K(h.outputs[0], I['Base Color'])
    elif k in ('shuffler', 'card'):   # printed board: a silk varnish, not a mirror
        [nt.links.remove(l) for l in I['Roughness'].links]; I['Roughness'].default_value = .62; I['Specular IOR Level'].default_value = .15; I['Coat Weight'].default_value = 0; I['Sheen Weight'].default_value = 0
    elif k == 'silicone': uneven(.42, .56, 20)
    if m.get('shade'):
        for l in list(I['Base Color'].links): nt.links.remove(l)
        I['Base Color'].default_value = (*[v * m['shade'] for v in I['Base Color'].default_value[:3]], 1)
for m in {m for o in sc.objects if o.type == 'MESH' for m in o.data.materials if m}: tune(m)
for i_, m in enumerate(m for m in bpy.data.materials if any(o.data.materials and o.data.materials[0] == m for k in manifest for o in start['pack-' + k].children if o.type == 'MESH')):
    q = m.node_tree.nodes['Principled BSDF'].inputs; q['Base Color'].default_value = (0, 0, 0, 1); q['Alpha'].default_value = .05; q['Roughness'].default_value = .16   # the shrink wrap only shines; it was a white veil that turned the ink gray
q = ivory.node_tree.nodes['Principled BSDF'].inputs; q['Base Color'].default_value = lin('#f8ecd6'); q['Roughness'].default_value = .24; q['Coat Weight'].default_value = .2

# Light: one big soft source from the top left (the owner's flat-lay rule), a low wide panel in front so the front wall reads as navy and not black,
# and a small rim from the right that finds the edges.
for o in [o for o in sc.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o)
def soft(name, loc, size, power, col, target=(0, 0, .03), spread=180):
    L = bpy.data.lights.new(name, 'AREA'); L.shape = 'RECTANGLE'; L.size, L.size_y = size; L.energy = power * E('K', 1); L.color = col; L.spread = math.radians(spread)
    o = link(bpy.data.objects.new(name, L)); o.location = loc; o.rotation_euler = (Vector(loc) - Vector(target)).to_track_quat('Z', 'Y').to_euler()
soft('key', (-1.35, .55, 1.6), (1.3, 1.1), E('KEY', 62), (1, .97, .93))
soft('front', (.15, -1.5, 1.35), (2.0, .35), E('FRONTL', 34), (1, .93, .85))
soft('rim', (1.7, .5, .7), (.5, 1.2), E('RIM', 14), (.86, .92, 1))
bg = [n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'][0]; bg.inputs['Strength'].default_value = E('AMB', .12)
sc.view_settings.exposure = E('EV', .3)
c = sc.cycles; c.use_adaptive_sampling = True; c.adaptive_threshold = E('NOISE', .03); c.max_bounces = 6; c.transparent_max_bounces = 8; c.sample_clamp_indirect = 6; sc.render.use_persistent_data = True; sc.render.image_settings.compression = 15
