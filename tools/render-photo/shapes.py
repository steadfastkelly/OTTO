# Artwork outlines and real cuts, shared by photo.py (tiles, dealer) and film_look.py (box lid). Nothing here draws new art: it reads the approved SVGs.
import bpy, bmesh
from shapely.geometry import Polygon
from shapely.ops import unary_union
from svgelements import SVG, Shape, Path, Color
def link(o): bpy.context.scene.collection.objects.link(o); return o
def lin(h):
    h = h.lstrip('#'); return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))) + (1,)
# ---- artwork: every SVG shape becomes a clean polygon per colour, later shapes covering earlier ones
def outline(shape, step=.12):
    rings = []; evenodd = (shape.values or {}).get('fill-rule') == 'evenodd' if hasattr(shape, 'values') and isinstance(shape.values, dict) else False
    for sub in abs(Path(shape)).as_subpaths():
        p = Path(sub); pts = []
        for s in p:
            n = type(s).__name__
            if n == 'Move': continue
            k = 1 if n in ('Line', 'Close') else max(6, min(60, int(s.length(error=1e-3) / step)))
            for i in range(k): q = s.point(i / k); pts.append((q.x, q.y))
        if len(pts) > 2: rings.append(pts)
    if not rings: return Polygon()
    if evenodd:
        g = Polygon()
        for r in rings: g = g.symmetric_difference(Polygon(r).buffer(0))
        return g
    area = lambda r: sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1]))   # the nonzero rule: rings turning against the largest one are holes, overlapping strokes join
    s = area(max(rings, key=lambda r: abs(area(r)))); same = [Polygon(r).buffer(0) for r in rings if area(r) * s > 0]; hole = [Polygon(r).buffer(0) for r in rings if area(r) * s < 0]
    return unary_union(same).difference(unary_union(hole)) if hole else unary_union(same)
def artwork(path, whole=False):
    layers = {}
    for e in SVG.parse(path).elements():
        if not isinstance(e, Shape) or e.fill is None or e.fill.value is None: continue
        g = outline(e)
        if g.is_empty: continue
        c = Color(e.fill).hex
        for k in layers: layers[k] = layers[k].difference(g)
        layers[c] = unary_union([layers[c], g]) if c in layers else g
    return {k: v for k, v in layers.items() if not v.is_empty and (whole or k not in ('#fff', '#ffffff'))}   # white shapes only knock out
def rings(g):
    for p in (g.geoms if hasattr(g, 'geoms') else [g]):
        if p.geom_type != 'Polygon' or p.area < 1e-4: continue
        yield [list(p.exterior.coords)[:-1]] + [list(i.coords)[:-1] for i in p.interiors]
def place(layers, height=None, width=None, mirror=False):
    x0, y0, x1, y1 = unary_union(list(layers.values())).bounds; k = height / (y1 - y0) if height else width / (x1 - x0)
    f = lambda p: ((-1 if mirror else 1) * (p[0] - (x0 + x1) / 2) * k, -(p[1] - (y0 + y1) / 2) * k)
    return {c: [[[f(p) for p in ring] for ring in poly] for poly in rings(g.simplify(.004 / k))] for c, g in layers.items()}
def cutter(polys, z, depth, mat=None):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = depth
    for poly in polys:
        for ring in poly:
            s = cu.splines.new('POLY'); s.points.add(len(ring) - 1)
            for i, p in enumerate(ring): s.points[i].co = (*p, 0, 1)
            s.use_cyclic_u = True
    o = link(bpy.data.objects.new('c', cu)); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new('cut', me)); o.location.z = z; o.hide_render = True
    me.materials.clear(); me.materials.append(mat) if mat else None; return o
def cut(o, cs):
    for c in cs:
        m = o.modifiers.new('b', 'BOOLEAN'); m.object = c; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.material_mode = 'TRANSFER'
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear(); o.data = me
    for c in cs: bpy.data.objects.remove(c)
