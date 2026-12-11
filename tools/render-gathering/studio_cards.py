# Reflection cards for the turntables (owner, 2026-12-11: no flat black or gray cast on the amber and bronze as they turn).
# Polished faces mirror their surroundings; a black world shows up as black. Three large soft panels that only reflections see,
# plus a soft studio gradient in the world for every ray except the camera's, give each face a highlight to sweep through.
import bpy, math
from mathutils import Vector
def add_cards(target, size, warm=(1.0, .93, .84), k=1.0):
    def card(name, loc, w, h, power):
        bpy.ops.mesh.primitive_plane_add(size=1, location=loc); o = bpy.context.active_object; o.name = name
        o.scale = (w, h, 1); o.rotation_euler = (target - Vector(loc)).to_track_quat('Z', 'Y').to_euler()
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
        e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*warm, 1); e.inputs['Strength'].default_value = power * k
        out = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], out.inputs['Surface']); o.data.materials.append(m)
        o.visible_camera = False; o.visible_shadow = False; o.visible_diffuse = False   # seen only in reflections and refractions
        return o
    s = size
    card('card-top', target + Vector((0, -s * 1.5, s * 6)), s * 8, s * 5, 2.2)          # big overhead softbox, slightly in front
    card('card-left', target + Vector((-s * 5, -s * 2.5, s * .8)), s * 3, s * 6, 1.4)    # tall strip on the left
    card('card-right', target + Vector((s * 5, -s * 2.5, s * .8)), s * 3, s * 6, 1.4)    # and the right
    card('card-back', target + Vector((0, s * 6, s * 2)), s * 9, s * 4, .8)              # behind, for faces turned away from camera
    w = bpy.context.scene.world; nt = w.node_tree
    bg = next(n for n in nt.nodes if n.type == 'BACKGROUND'); out = next(n for n in nt.nodes if n.type == 'OUTPUT_WORLD')
    lp = nt.nodes.new('ShaderNodeLightPath'); mix = nt.nodes.new('ShaderNodeMixShader'); studio = nt.nodes.new('ShaderNodeBackground')
    studio.inputs['Color'].default_value = (.30, .27, .24, 1); studio.inputs['Strength'].default_value = .5 * k
    nt.links.new(lp.outputs['Is Camera Ray'], mix.inputs['Fac']); nt.links.new(studio.outputs[0], mix.inputs[1]); nt.links.new(bg.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
