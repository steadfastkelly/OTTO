# Photographic Cycles render of one of the page's 3D stills from export.js (geometry, placement, camera and approved artwork unchanged).
# Usage: blender -b -P render_still.py -- scene.glb scene.json out.png scale samples exposure [frames open first]
# With frames, out holds {f} (frame number) and the object named 'lid' swings on its rear hinge from 0 to open radians, eased, over frames numbered from first.
# The page's lights come over as they are (direction, colour, strength); Cycles adds what the browser fakes: soft shadows, bounce light, light through the amber.
import bpy,sys,json,math
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];glb,meta,out,scale,samples,exposure=a[0],json.load(open(a[1])),a[2],float(a[3]),int(a[4]),float(a[5])
import struct,tempfile,os
# Blender's importer drops EXT_materials_bump (the lid's blind mark, the soft-touch and foam texture), so name the materials,
# import, then wire each bump map in by hand.
raw=open(glb,'rb').read();n=struct.unpack('<I',raw[12:16])[0];gj=json.loads(raw[20:20+n]);rest=raw[20+n:]
orig={f'm{i}':m.get('name','') for i,m in enumerate(gj.get('materials',[]))}   # the page's own names (tweed, foam, steel...) pick the relief added below
for i,m in enumerate(gj.get('materials',[])):m['name']=f'm{i}'
js=json.dumps(gj).encode();js+=b' '*(-len(js)%4)
tmp=tempfile.mkdtemp();glb2=os.path.join(tmp,'s.glb')
open(glb2,'wb').write(raw[:8]+struct.pack('<I',12+8+len(js)+len(rest))+struct.pack('<I',len(js))+b'JSON'+js+rest)
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=glb2);sc=bpy.context.scene
bin_=rest[8:]
for i,m in enumerate(gj.get('materials',[])):
    e=m.get('extensions',{}).get('EXT_materials_bump',{});t=e.get('bumpTexture')
    bm=bpy.data.materials.get(f'm{i}')
    if not t or not bm:continue
    im=gj['images'][gj['textures'][t['index']]['source']];bv=gj['bufferViews'][im['bufferView']]
    path=os.path.join(tmp,f'b{i}.png');open(path,'wb').write(bin_[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])
    nt=bm.node_tree;p=nt.nodes['Principled BSDF'];tx=nt.nodes.new('ShaderNodeTexImage');tx.label='extbump'
    tx.image=bpy.data.images.load(path);tx.image.colorspace_settings.name='Non-Color'
    tr=t.get('extensions',{}).get('KHR_texture_transform',{});sx,sy=tr.get('scale',[1,1]);ox,oy=tr.get('offset',[0,0])
    uv=nt.nodes.new('ShaderNodeUVMap');mp=nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value=(sx,sy,1);mp.inputs['Location'].default_value=(ox,1-sy-oy,0)   # glTF v runs down, Blender's up
    nt.links.new(uv.outputs[0],mp.inputs[0]);nt.links.new(mp.outputs[0],tx.inputs[0])
    b=nt.nodes.new('ShaderNodeBump');k=e.get('bumpFactor',1);b.inputs['Strength'].default_value=min(1,abs(k));b.invert=k<0;b.inputs['Distance'].default_value=.0015
    nt.links.new(tx.outputs[0],b.inputs['Height'])
    if p.inputs['Normal'].links:nt.links.new(p.inputs['Normal'].links[0].from_socket,b.inputs['Normal'])
    nt.links.new(b.outputs['Normal'],p.inputs['Normal'])
root=bpy.data.objects.new('root',None);sc.collection.objects.link(root)
for o in list(sc.objects):
    if o.parent is None and o is not root:o.parent=root
root.rotation_euler=(-math.pi/2,0,0);root.scale=(.001,)*3;bpy.context.view_layer.update()   # three's millimetres, z up, become Blender metres, z up
def hexcol(h):return tuple(((h>>s)&255)/255 for s in (16,8,0))
def lin(c):return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c)
def sidesglow(nt,p):
    e=p.inputs['Emission Strength'].default_value
    if e<=0:return
    N=nt.nodes.new;L=nt.links.new;g=N('ShaderNodeNewGeometry');vt=N('ShaderNodeVectorTransform');vt.vector_type='NORMAL';vt.convert_from='WORLD';vt.convert_to='OBJECT'
    sep=N('ShaderNodeSeparateXYZ');ab=N('ShaderNodeMath');ab.operation='ABSOLUTE';mr=N('ShaderNodeMapRange');mr.inputs['From Min'].default_value=.15;mr.inputs['From Max'].default_value=.45;mr.inputs['To Min'].default_value=e;mr.inputs['To Max'].default_value=0
    L(g.outputs['Normal'],vt.inputs[0]);L(vt.outputs[0],sep.inputs[0]);L(sep.outputs[AXIS],ab.inputs[0]);L(ab.outputs[0],mr.inputs['Value']);L(mr.outputs['Result'],p.inputs['Emission Strength'])
AXIS='Y'   # glTF is Y-up: the tile's thickness axis imports as Y
faces=set()
for m in bpy.data.materials:
    if not m.use_nodes or 'Principled BSDF' not in m.node_tree.nodes:continue
    nt=m.node_tree;p=nt.nodes['Principled BSDF'];imgs=[n for n in nt.nodes if n.type=='TEX_IMAGE' and n.label!='extbump']
    base=p.inputs['Base Color'].default_value
    if p.inputs['Transmission Weight'].default_value>.5:   # amber acrylic, light passing through it to the bronze beneath; smoother than .18 and the sun burns a white disc into it
        p.inputs['Base Color'].default_value=(1,.74,.42,1);p.inputs['IOR'].default_value=1.49;p.inputs['Specular IOR Level'].default_value=.3;p.inputs['Roughness'].default_value=max(p.inputs['Roughness'].default_value,.18)
        # The page's glassEdge glows (emissive) to fake light piped to the cut edge. Keep it on the upright sides (it is what reads as amber there),
        # fade it out as the 2 mm round-over turns to face the back, where it read as an amber halo around the bronze (owner, 2026-12-08).
        sidesglow(nt,p);continue
    if p.inputs['Metallic'].default_value>.5:   # brushed metal; below .35 the sun lands as one white point
        p.inputs['Anisotropic'].default_value=.4;p.inputs['Roughness'].default_value=max(p.inputs['Roughness'].default_value,.35);continue
    if len(imgs)>=3:   # faces: glossy acrylic over the paint. The cut walls step one pixel at a time (the relief comes from a pixel grid) and a gloss picks out every
        # step, so walls (normals across the face, small object-space z) are matte and only the face plane takes the coat and specular.
        tc=nt.nodes.new('ShaderNodeTexCoord');sep=nt.nodes.new('ShaderNodeSeparateXYZ');ab=nt.nodes.new('ShaderNodeMath');ab.operation='ABSOLUTE';mr=nt.nodes.new('ShaderNodeMapRange')
        mr.inputs['From Min'].default_value=.5;mr.inputs['From Max'].default_value=.9;nt.links.new(tc.outputs['Normal'],sep.inputs[0]);nt.links.new(sep.outputs['Z'],ab.inputs[0]);nt.links.new(ab.outputs[0],mr.inputs['Value'])
        for socket,top in [('Coat Weight',.3),('Specular IOR Level',.5)]:
            k=nt.nodes.new('ShaderNodeMath');k.operation='MULTIPLY';k.inputs[1].default_value=top;nt.links.new(mr.outputs['Result'],k.inputs[0]);nt.links.new(k.outputs[0],p.inputs[socket])
        p.inputs['Coat Roughness'].default_value=.12;continue
    if not imgs and p.inputs['Roughness'].default_value<.4:p.inputs['Coat Weight'].default_value=max(p.inputs['Coat Weight'].default_value,.5);p.inputs['Coat Roughness'].default_value=.05
    rough=[l.from_node for l in nt.links if l.to_socket.name=='Roughness']
    if rough:   # a drawn roughness map (walnut grain, weave, foam) doubles as its relief
        src=rough[0]
        if src.type=='SEPARATE_COLOR' and src.inputs[0].links:src=src.inputs[0].links[0].from_node
        b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.2;b.inputs['Distance'].default_value=.0003
        nt.links.new(src.outputs[0],b.inputs['Height'])
        if p.inputs['Normal'].links:nt.links.new(p.inputs['Normal'].links[0].from_socket,b.inputs['Normal'])   # keep a drawn normal map (the lid's blind mark)
        nt.links.new(b.outputs['Normal'],p.inputs['Normal'])
        if p.inputs['Roughness'].default_value>.8 or (rough and p.inputs['Metallic'].default_value<.1 and len(imgs)<=1):p.inputs['Sheen Weight'].default_value=.25
# Relief the browser cannot afford, keyed by the page's material names. Sizes are in metres of world space.
def relief(nt,p,tex,scale,strength,distance,stretch=None):
    geo=nt.nodes.new('ShaderNodeNewGeometry');src=geo.outputs['Position']
    if stretch:mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;nt.links.new(src,mp.inputs[0]);src=mp.outputs[0]
    t=nt.nodes.new(tex);nt.links.new(src,t.inputs['Vector']);t.inputs['Scale'].default_value=scale
    if tex=='ShaderNodeTexNoise':t.inputs['Detail'].default_value=6
    if tex=='ShaderNodeTexWave':t.bands_direction='DIAGONAL'
    b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=strength;b.inputs['Distance'].default_value=distance
    nt.links.new(t.outputs['Distance' if tex=='ShaderNodeTexVoronoi' else 'Fac'],b.inputs['Height'])
    if p.inputs['Normal'].links:nt.links.new(p.inputs['Normal'].links[0].from_socket,b.inputs['Normal'])
    nt.links.new(b.outputs['Normal'],p.inputs['Normal']);return t
for m in bpy.data.materials:
    kind=orig.get(m.name,'')
    if not kind or not m.use_nodes or 'Principled BSDF' not in m.node_tree.nodes:continue
    nt=m.node_tree;p=nt.nodes['Principled BSDF']
    if kind=='tweed':   # wool fibre over the woven herringbone, and the soft halo wool has at a grazing light
        relief(nt,p,'ShaderNodeTexNoise',2600,.35,.00025);p.inputs['Sheen Weight'].default_value=.15;p.inputs['Sheen Roughness'].default_value=.4;p.inputs['Sheen Tint'].default_value=(.45,.5,.66,1);p.inputs['Specular IOR Level'].default_value=.2
    elif kind=='foam':relief(nt,p,'ShaderNodeTexVoronoi',1800,.55,.0004);p.inputs['Roughness'].default_value=.97   # open cells about half a millimetre
    elif kind=='softtouch':relief(nt,p,'ShaderNodeTexNoise',3200,.1,.0001);p.inputs['Roughness'].default_value=.8;p.inputs['Specular IOR Level'].default_value=.3   # matte: a stronger specular greys the navy at a low light
    elif kind=='leather':relief(nt,p,'ShaderNodeTexVoronoi',1100,.3,.0002);p.inputs['Roughness'].default_value=.55   # pebbled grain
    elif kind=='cord':relief(nt,p,'ShaderNodeTexWave',700,.6,.0004);p.inputs['Sheen Weight'].default_value=.4   # twisted strands
    elif kind=='velvet':relief(nt,p,'ShaderNodeTexNoise',3000,.06,.0001);p.inputs['Roughness'].default_value=.9;p.inputs['Sheen Weight'].default_value=1;p.inputs['Sheen Roughness'].default_value=.35
    elif kind=='steel':relief(nt,p,'ShaderNodeTexNoise',60,.08,.00005,(1,40,1));p.inputs['Anisotropic'].default_value=.6   # brushing in one direction
amb=0
win=meta.get('window')
for l in ([] if win else meta['lights']):
    if l['type']=='AmbientLight':amb+=l['intensity'];continue
    d=(Vector(l['position'])-Vector(l['target'])).normalized()
    s=bpy.data.lights.new('key','SUN');s.energy=l['intensity']*1.0;s.color=lin(hexcol(l['color']));s.angle=math.radians(4)
    o=bpy.data.objects.new('key',s);sc.collection.objects.link(o);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
if win:   # one window: a large soft source low at the side, nothing else but what bounces off the room
    t=Vector(win['target'])*.001;pos=Vector(win['position'])*.001
    L=bpy.data.lights.new('window','AREA');L.shape='RECTANGLE';L.size=.6;L.size_y=.9;L.energy=60*(pos-t).length**2;L.color=(1,.94,.86)
    o=bpy.data.objects.new('window',L);sc.collection.objects.link(o);o.location=pos;o.rotation_euler=(pos-t).to_track_quat('Z','Y').to_euler()
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;nt.nodes.clear()
lp=nt.nodes.new('ShaderNodeLightPath');mix=nt.nodes.new('ShaderNodeMixShader');amb_bg=nt.nodes.new('ShaderNodeBackground');cam_bg=nt.nodes.new('ShaderNodeBackground');wo=nt.nodes.new('ShaderNodeOutputWorld')
amb_bg.inputs['Color'].default_value=(*lin(hexcol(0xc5b7a6)),1);amb_bg.inputs['Strength'].default_value=.04 if win else .35+amb
cam_bg.inputs['Color'].default_value=(*lin(hexcol(meta['background'] or 0x78523a)),1)
nt.links.new(lp.outputs['Is Camera Ray'],mix.inputs[0]);nt.links.new(amb_bg.outputs[0],mix.inputs[1]);nt.links.new(cam_bg.outputs[0],mix.inputs[2]);nt.links.new(mix.outputs[0],wo.inputs[0])
cam=next(o for o in sc.objects if o.type=='CAMERA');cam.data.sensor_fit='VERTICAL';cam.data.angle=math.radians(meta['fov']);cam.data.clip_start=.002;cam.data.clip_end=30;sc.camera=cam
if meta.get('focus') and meta.get('fstop'):   # a photographer's depth of field: focus in the page's millimetres, a real f-stop at real scale
    cam.data.dof.use_dof=True;cam.data.dof.focus_distance=meta['focus']*.001;cam.data.dof.aperture_fstop=meta['fstop']
r=sc.render;r.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=samples;sc.cycles.use_denoising=True;sc.cycles.denoiser='OPENIMAGEDENOISE'
sc.cycles.max_bounces=10;sc.cycles.transmission_bounces=10;sc.cycles.transparent_max_bounces=10;sc.cycles.caustics_reflective=False;sc.cycles.caustics_refractive=False
r.resolution_x=round(meta['width']*scale);r.resolution_y=round(meta['height']*scale);r.resolution_percentage=100
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=exposure
r.image_settings.file_format='PNG'
if len(a)>6:
    frames,opened,first=int(a[6]),float(a[7]),int(a[8]) if len(a)>8 else 0
    from mathutils import Matrix
    lid=bpy.data.objects['lid'];bpy.context.view_layer.update();rest=lid.matrix_world.copy();pivot=rest.to_translation();axis=(rest.to_3x3()@Vector((1,0,0))).normalized()
    r.use_persistent_data=True
    for f in range(first,frames):
        t=f/(frames-1);e=.5-.5*math.cos(math.pi*t)   # eased like a hand on a magnetic lid: slow off the catch, slow to rest
        lid.matrix_world=Matrix.Translation(pivot)@Matrix.Rotation(opened*e,4,axis)@Matrix.Translation(-pivot)@rest
        r.filepath=out.format(f=f);bpy.ops.render.render(write_still=True)
else:r.filepath=out;bpy.ops.render.render(write_still=True)
