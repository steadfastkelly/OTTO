# Photographic Cycles renders of the tile turn, the dealer turn and the four set rows (owner, 2026-12-24: renders must look photographed;
# the engraving must read from far away). Runs under the bpy Python module: pip install bpy==5.3.1 shapely svgelements numpy
# Usage: python photo.py <turn|dealer|set> <outdir> <width> <samples> [frames: all | 0,60,119 | 0-40]
# The poses, camera and frame counts are those of tools/render-three/shots.js, so the page can swap the frames in.
import bpy, sys, math, os, random
from mathutils import Vector, Matrix
from shapely import affinity
from shapely.geometry import Polygon
from shapely.ops import unary_union
from svgelements import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapes import link, lin, outline, artwork, place, cutter, cut
kind, out, WD, SPP = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
sel = sys.argv[5] if len(sys.argv) > 5 else 'all'
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
E = lambda k, v: float(os.environ.get(k, v))
W, H, T, R, B = 22.225, 31.75, 14., 2., 2.; L = T / 3   # the page's tile. Rev C (20 x 32 x 13) waits for the owner's go on the hero.
# Cut depths in mm. The browser used .43 front, .55 back, .35 dealer; the RFQ leaves the depth open.
FRONT, BACK, DEALER = E('FRONT', .7), E('BACK', 1.2), E('DEALER', .75)
FRAMES = {'turn': 144, 'dealer': 120, 'set': 4}[kind]
if sel == 'all': want = list(range(FRAMES))
elif '-' in sel: a, b = sel.split('-'); want = list(range(int(a), int(b) + 1))
else: want = [int(v) for v in sel.split(',')]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.unit_settings.scale_length = .001

def slab(name, w, h, r, z0, z1, b0=0, b1=0, mat=None, seg=14):
    q = [i / seg * math.pi / 2 for i in range(seg + 1)]
    prof = [(b0 - b0 * math.sin(a), z0 + b0 - b0 * math.cos(a)) for a in q] if b0 else [(0, z0)]
    prof += [(b1 - b1 * math.cos(a), z1 - b1 + b1 * math.sin(a)) for a in q] if b1 else [(0, z1)]
    v, f, cs = [], [], 18; n = 4 * (cs + 1)
    for d, z in prof:
        rr = max(r - d, .02); a, b = w / 2 - d - rr, h / 2 - d - rr
        for k, (sx, sy) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
            for i in range(cs + 1): t = (k + i / cs) * math.pi / 2; v.append((sx * a + rr * math.cos(t), sy * b + rr * math.sin(t), z))
    for k in range(len(prof) - 1):
        for i in range(n): j = (i + 1) % n; f.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
    f.append(tuple(range(n))[::-1]); f.append(tuple((len(prof) - 1) * n + i for i in range(n)))
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.validate(); o = link(bpy.data.objects.new(name, me))
    for p in me.polygons: p.use_smooth = len(p.vertices) < 5
    if mat: me.materials.append(mat)
    return o

# ---- materials
def material(name, col, rough, metal=0, coat=0, edge=.08, smudge=.05, brush=0, scale=.3, wave=.12, cutz=None, **kw):
    """Uneven gloss, almost-flat faces and rounded-over edges. brush: hairlines that change gloss and tilt, never colour.
    cutz=(z, sign, roughness, tint): the part of the shape lying past that plane is a milled cut and takes its own gloss and tint."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; N, K = nt.nodes.new, nt.links.new
    p.inputs['Base Color'].default_value = lin(col); p.inputs['Metallic'].default_value = metal; p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = .07
    for k, v in kw.items(): p.inputs[k.replace('_', ' ')].default_value = v
    tc = N('ShaderNodeTexCoord'); oi = N('ShaderNodeObjectInfo'); sh = N('ShaderNodeVectorMath'); sh.operation = 'SCALE'; sh.inputs[3].default_value = 90
    cx = N('ShaderNodeCombineXYZ'); K(oi.outputs['Random'], cx.inputs[0]); K(oi.outputs['Random'], cx.inputs[1]); K(cx.outputs[0], sh.inputs[0])
    ad = N('ShaderNodeVectorMath'); ad.operation = 'ADD'; K(tc.outputs['Object'], ad.inputs[0]); K(sh.outputs[0], ad.inputs[1]); co = ad.outputs[0]   # each tile gets its own patch of wear
    def noise(s, det):
        mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = s; K(co, mp.inputs[0]); t = N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1; t.inputs['Detail'].default_value = det; K(mp.outputs[0], t.inputs[0]); return t.outputs[0]
    def math_(op, a, b, c=None):
        n = N('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: K(v, n.inputs[i])
        return n.outputs[0]
    def bump(h, strength, dist, nrm):
        b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist; K(h, b.inputs['Height'])
        if nrm: K(nrm, b.inputs['Normal'])
        return b.outputs[0]
    r = N('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .3; r.inputs['From Max'].default_value = .7; r.inputs['To Min'].default_value = max(.02, rough - smudge); r.inputs['To Max'].default_value = rough + smudge
    K(noise((scale,) * 3, 6), r.inputs[0]); rs = r.outputs[0]
    bv = N('ShaderNodeBevel'); bv.samples = 6; bv.inputs['Radius'].default_value = edge; nrm = bv.outputs[0]
    if brush:
        hx = noise((38, .35, 38), 3); rs = math_('MULTIPLY_ADD', hx, .16, math_('SUBTRACT', rs, .08)); nrm = bump(hx, brush, .006, nrm)
        p.inputs['Anisotropic'].default_value = .75; tg = N('ShaderNodeTangent'); tg.direction_type = 'RADIAL'; tg.axis = 'X'; K(tg.outputs[0], p.inputs['Tangent'])
    if wave: nrm = bump(noise((.09,) * 3, 1), .25, wave, nrm)
    if cutz:
        z, sg, cr, tint = cutz; s = N('ShaderNodeSeparateXYZ'); K(tc.outputs['Object'], s.inputs[0])
        past = math_('GREATER_THAN', math_('MULTIPLY', math_('SUBTRACT', s.outputs[2], z), sg), .03)
        inside = math_('LESS_THAN', math_('MAXIMUM', math_('ABSOLUTE', s.outputs[0], None), math_('ABSOLUTE', s.outputs[1], None)), 7.6)
        near = math_('LESS_THAN', math_('MULTIPLY', math_('SUBTRACT', s.outputs[2], z), sg), 2.)
        k = math_('MULTIPLY', math_('MULTIPLY', past, inside), near); mx = N('ShaderNodeMix'); K(k, mx.inputs[0]); K(rs, mx.inputs[2]); mx.inputs[3].default_value = cr; rs = mx.outputs[0]
        mc = N('ShaderNodeMix'); mc.data_type = 'RGBA'; K(k, mc.inputs[0]); mc.inputs[6].default_value = lin(col); mc.inputs[7].default_value = (*tint, 1); K(mc.outputs[2], p.inputs['Base Color'])
    K(rs, p.inputs['Roughness']); K(nrm, p.inputs['Normal']); return m
BRONZE = '#bf8450'
def bronze(name='bronze', col=BRONZE, rough=.27, brush=.5, metal=1, **k): return material(name, col, rough, metal=metal, brush=brush, smudge=.03, scale=.12, **k)
def amber():
    # Clear acrylic built from its parts. The flat face mirrors the panel that lights the bronze under it, which laid a grey veil over the
    # window (owner: no hazy box), so its outside reflection is held to VEIL of the real one, as a photographer does with a polariser. Rounded edges keep more.
    m = material('amber', '#ffffff', .03, edge=.16, smudge=.012, cutz=(-T / 2, 1, E('CUTR', .3), tuple(v * E('TINT', 1) for v in (.5, .24, .1)))); nt = m.node_tree; N, K = nt.nodes.new, nt.links.new
    p = nt.nodes['Principled BSDF']; col, rough, nrm = (p.inputs[k].links[0].from_socket for k in ('Base Color', 'Roughness', 'Normal')); out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    rf = N('ShaderNodeBsdfRefraction'); gl = N('ShaderNodeBsdfAnisotropic'); fr = N('ShaderNodeFresnel'); mix = N('ShaderNodeMixShader'); rf.inputs['IOR'].default_value = fr.inputs['IOR'].default_value = 1.49
    K(col, rf.inputs['Color']); [K(rough, n.inputs['Roughness']) for n in (rf, gl)]; [K(nrm, n.inputs['Normal']) for n in (rf, gl, fr)]
    tc = N('ShaderNodeTexCoord'); s = N('ShaderNodeSeparateXYZ'); K(tc.outputs['Normal'], s.inputs[0]); ab = N('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; K(s.outputs[2], ab.inputs[0])
    mr = N('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs['From Min'].default_value = .8; mr.inputs['From Max'].default_value = 1; mr.inputs['To Min'].default_value = E('SIDE', .22); mr.inputs['To Max'].default_value = E('VEIL', .05); K(ab.outputs[0], mr.inputs[0])
    ge = N('ShaderNodeNewGeometry'); mx = N('ShaderNodeMath'); mx.operation = 'MAXIMUM'; K(mr.outputs[0], mx.inputs[0]); K(ge.outputs['Backfacing'], mx.inputs[1]); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; K(fr.outputs[0], mu.inputs[0]); K(mx.outputs[0], mu.inputs[1])
    K(mu.outputs[0], mix.inputs[0]); K(rf.outputs[0], mix.inputs[1]); K(gl.outputs[0], mix.inputs[2]); K(mix.outputs[0], out.inputs['Surface']); nt.nodes.remove(p)
    v = N('ShaderNodeVolumeAbsorption'); v.inputs['Color'].default_value = (.985, .72, .2, 1); v.inputs['Density'].default_value = E('DENS', .1); K(v.outputs[0], out.inputs['Volume']); return m
PAINT = {'#171839': '#12132c'}; MATS = {}
def paint(c):
    if c not in MATS: MATS[c] = material('paint' + c, PAINT.get(c, c), .24, edge=.06, smudge=.06, Specular_IOR_Level=.4)
    return MATS[c]
def shared(k, f):
    if k not in MATS: MATS[k] = f()
    return MATS[k]
MARK = artwork(ROOT + '/tools/render-three/mark-brand.svg', whole=True)
def mark(): return [p for ps in place(MARK, width=14.224, mirror=True).values() for p in ps]
def tile(name):
    e = link(bpy.data.objects.new('tile-' + name, None)); parts = []
    iv = slab('ivory', W, H, R, L / 2, T / 2, 0, B, shared('ivory', lambda: material('ivory', '#f6e9d2', .2, coat=.25, edge=.14, smudge=.06, Subsurface_Weight=.12, Subsurface_Scale=1.2, Subsurface_Radius=(1, .75, .5)))); parts.append(iv)
    f = f'{ROOT}/handoff/assets/tiles/{name}.svg'
    if os.path.exists(f): cut(iv, [cutter(ps, T / 2, FRONT, paint(c)) for c, ps in place(artwork(f), height=24.119).items()])
    parts.append(slab('navy', W, H, R, -L / 2 + .15, L / 2, 0, 0, shared('navy', lambda: material('navy', '#1b1d47', .34, Specular_IOR_Level=.14))))
    parts.append(slab('plate', W - .02, H - .02, R, -L / 2, -L / 2 + .15, 0, 0, shared('plate', lambda: bronze('plate', col='#c98a52', rough=E('PR', .4), brush=.5, metal=E('PM', .85)))))
    am = slab('amber', W, H, R, -T / 2, -L / 2 + .06, B, 0, shared('amber', amber)); cut(am, [cutter(mark(), -T / 2, BACK)]); parts.append(am)
    for p in parts: p.parent = e
    return e
def dealer():
    e = link(bpy.data.objects.new('dealer', None)); D = 4.4; g = bronze('groove', col='#8a5528', rough=.42, brush=0, edge=.16)   # a milled floor: duller than the brushed face, same metal
    o = slab('d', W, H, R, -D / 2, D / 2, .3, .3, bronze(edge=.16))
    from fontTools.ttLib import TTFont; from fontTools.pens.svgPathPen import SVGPathPen
    f = TTFont(ROOT + '/vignette-v5/fonts/jost-latin-500-normal.woff2'); gs = f.getGlyphSet(); cm = f.getBestCmap(); u = f['head'].unitsPerEm; x, d = 0, Polygon()
    for ch in 'DEALER':
        pen = SVGPathPen(gs); gs[cm[ord(ch)]].draw(pen); pa = Path(pen.getCommands()); g1 = affinity.affine_transform(outline(pa, 12), [1, 0, 0, -1, x, 0]); d = unary_union([d, g1]); x += gs[cm[ord(ch)]].width + .133 * u
    word = [p for ps in place({'k': d}, width=12.9).values() for p in ps]
    cut(o, [cutter(mark(), -D / 2, DEALER, g), cutter(word, D / 2, DEALER, bronze('letters', col='#8a5528', rough=.42, brush=0, edge=.05))]); o.parent = e; return e

# ---- studio: big soft panels that only reflections and light see, dark between them so shapes keep an edge
def card(loc, w, h, power, col=(1, .95, .88), soft=.5, target=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc); o = bpy.context.active_object; o.scale = (w, h, 1); o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('Z', 'Y').to_euler()
    m = bpy.data.materials.new('card'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N, K = nt.nodes.new, nt.links.new
    s = N('ShaderNodeSeparateXYZ'); K(N('ShaderNodeTexCoord').outputs['Generated'], s.inputs[0]); prev = None
    for ax in (0, 1):
        a = N('ShaderNodeMath'); a.operation = 'PINGPONG'; a.inputs[1].default_value = .5; K(s.outputs[ax], a.inputs[0]); r = N('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs['From Max'].default_value = soft; K(a.outputs[0], r.inputs[0])
        if prev: x = N('ShaderNodeMath'); x.operation = 'MULTIPLY'; K(prev, x.inputs[0]); K(r.outputs[0], x.inputs[1]); prev = x.outputs[0]
        else: prev = r.outputs[0]
    g = N('ShaderNodeMath'); g.operation = 'MULTIPLY'; g.inputs[1].default_value = power * E('K', 1); K(prev, g.inputs[0]); e = N('ShaderNodeEmission'); e.inputs['Color'].default_value = (*col, 1); K(g.outputs[0], e.inputs['Strength'])
    K(e.outputs[0], N('ShaderNodeOutputMaterial').inputs[0]); o.data.materials.append(m); o.visible_camera = False; return o
def world(c, s):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*c, 1); b.inputs[1].default_value = s
cd = bpy.data.cameras.new('cam'); cam = link(bpy.data.objects.new('cam', cd)); sc.camera = cam; cd.clip_start = 1; cd.clip_end = 5000
rot = Matrix.Rotation
if kind == 'set':
    ROWS = [['1Crak', '2Crak', '3Crak', '4Crak', '5Crak', '6Crak', '7Crak', '8Crak', '9Crak', 'RedDragon'], ['1Bam', '2Bam', '3Bam', '4Bam', '5Bam', '6Bam', '7Bam', '8Bam', '9Bam', 'GreenDragon'],
            ['1Dot', '2Dot', '3Dot', '4Dot', '5Dot', '6Dot', '7Dot', '8Dot', '9Dot', 'SoapDragon'], ['NorthWind', 'EastWind', 'WestWind', 'SouthWind', 'Flower1', 'Flower1', 'Joker1', 'Joker1', 'Blank', 'Back']]
    pitch = W + 1.7; half = 5 * pitch * 1.025; aspect = 336 / 2350; rnd = random.Random(8); rows = []
    for i, names in enumerate(ROWS):
        y = (1.5 - i) * (H + 2.5); g = []
        for k, n in enumerate(names):
            if i not in want: continue
            e = tile('Joker1' if n == 'Back' else n)   # set down by hand: a fraction of a degree and a tenth of a millimetre off the grid
            e.matrix_world = Matrix.Translation(((k - 4.5) * pitch + rnd.uniform(-.12, .12), y + rnd.uniform(-.12, .12), 0)) @ rot(math.radians(rnd.uniform(-.35, .35)), 4, 'Z') @ rot(math.radians(rnd.uniform(-.5, .5)), 4, 'X') @ rot(math.radians(rnd.uniform(-.5, .5)), 4, 'Y') @ rot(math.pi if n == 'Back' else 0, 4, 'Y'); g += list(e.children)
        rows.append((y, g))
    cd.type = 'ORTHO'; cd.ortho_scale = 2 * half; cd.sensor_fit = 'HORIZONTAL'
    card((-420, 310, 350), 440, 370, E('SET', 48), col=(1, .94, .84)); card((-120, 420, 330), 420, 200, 3., col=(1, .95, .88)); card((260, 40, 90), 90, 220, 2.5); world((.16, .15, .14), 1)
    def pose(i):
        for k, (y, g) in enumerate(rows):
            for o in g: o.hide_render = k != i
        cam.location = (0, rows[i][0], 150)
else:
    piece = dealer() if kind == 'dealer' else tile('Joker1'); spin = rot(-.28, 4, 'X') @ rot(-.36, 4, 'Y') @ rot(-.26, 4, 'Z'); aspect = 1350 / 2160
    cam.location = (0, 0, 75); cd.sensor_fit = 'VERTICAL'; cd.angle = math.radians(36); cd.dof.use_dof = True; cd.dof.focus_distance = 71; cd.dof.aperture_fstop = E('F', 16)
    S = Matrix.Scale(.93 * (.92 if kind == 'dealer' else .895), 4)   # the framing of the frames now on the page
    # One fixed studio for the whole turn (lights that moved made the tile pulse). The tall panel on the left is what each face mirrors
    # when it settles toward the camera; it fades across its height, so the face carries a gradient and not an even glare.
    card((-60, 112, 78), 110, 120, E('MAIN', 5.5)); card((-88, -50, 88), 110, 100, E('LOW', 5), col=(1, .86, .7)); card((-20, 100, 82), 130, 80, E('KEY', 21), col=(1, .91, .79))
    card((0, -24, 125), 130, 90, E('MID', 1.6))   # what a face mirrors mid-turn, so it never goes dead
    card((112, 10, 30), 50, 150, 9); card((0, -112, 50), 150, 50, 4); card((0, 60, -112), 160, 60, 5); world((.16, .145, .13), 1)
    def pose(i):
        t = i / (FRAMES - 1); s = -math.pi * t if kind == 'turn' else math.pi * (1 - t)
        piece.matrix_world = rot(s, 4, 'Y') @ spin @ S
r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = E('NOISE', .02); c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
c.max_bounces = 14; c.transmission_bounces = 12; c.caustics_reflective = False; c.caustics_refractive = True; c.sample_clamp_indirect = 8; r.use_persistent_data = True
r.film_transparent = True; r.resolution_x = WD; r.resolution_y = round(WD * aspect); r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.image_settings.compression = 15
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = E('EV', 0)
os.makedirs(out, exist_ok=True)
for i in want:
    f = os.path.join(out, f'f{i:03d}.png')
    if os.path.exists(f) and os.environ.get('SKIP'): continue
    pose(i); bpy.context.view_layer.update(); r.filepath = f; bpy.ops.render.render(write_still=True); print('frame', i, flush=True)
