# The 40-tile flat lay with the table removed and a transparent background, so the page can lay the tiles on its own ground.
# Runs under the bpy Python module: python flat_cutout.py scene.glb scene.json out.png samples [scale] [exposure]
# Export the scene first with: node export.js <dir> family
import sys, os, runpy
import bpy
glb, meta, out, samples = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
scale = sys.argv[5] if len(sys.argv) > 5 else '1'
exposure = sys.argv[6] if len(sys.argv) > 6 else '0'
real = bpy.ops.render.render
bpy.ops.render.render = lambda **k: None
sys.argv = ['blender', '--', glb, meta, out, scale, samples, exposure]
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'render_still.py'), run_name='__main__')
bpy.ops.render.render = real
sc = bpy.context.scene
meshes = [o for o in sc.objects if o.type == 'MESH']
big = max(meshes, key=lambda o: max(o.dimensions))
print('removing ground', big.name, tuple(round(d, 2) for d in big.dimensions))
bpy.data.objects.remove(big)
sc.render.film_transparent = True
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
