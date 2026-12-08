# Photographic render of the section 06 table scene exported from the page (placement unchanged). Usage: blender -b -P render.py -- table.glb out.png size samples [phone]
import bpy,sys,math,numpy as np
from mathutils import Vector,Euler
a=sys.argv[sys.argv.index('--')+1:];glb,out,size,samples=a[0],a[1],int(a[2]),int(a[3]);phone=len(a)>4
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
sc=bpy.context.scene
root=bpy.data.objects.new('root',None);sc.collection.objects.link(root)
for o in list(sc.objects):
    if o.parent is None and o is not root:o.parent=root
root.rotation_euler=(-math.pi/2,0,0);root.scale=(.001,)*3
bpy.context.view_layer.update()
def mat(n):return bpy.data.materials.get(n)
def bsdf(m):return m.node_tree.nodes['Principled BSDF']
def bump_from(m,strength,dist,image_index=0):
    nt=m.node_tree;imgs=[n for n in nt.nodes if n.type=='TEX_IMAGE'];
    if not imgs:return
    b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=strength;b.inputs['Distance'].default_value=dist
    src=imgs[min(image_index,len(imgs)-1)];nt.links.new(src.outputs['Color'],b.inputs['Height']);nt.links.new(b.outputs['Normal'],bsdf(m).inputs['Normal'])
# Walnut top and racks: oiled walnut, a soft sheen, the drawn relief as grain depth.
for n in ['Material_0','Material_3']:
    m=mat(n);p=bsdf(m);p.inputs['Coat Weight'].default_value=.18;p.inputs['Coat Roughness'].default_value=.22;p.inputs['Specular IOR Level'].default_value=.45
    rough=[l.from_node for l in m.node_tree.links if l.to_socket.name=='Roughness']
    if rough:
        b=m.node_tree.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.25;b.inputs['Distance'].default_value=.0004
        m.node_tree.links.new(rough[0].outputs[0] if rough[0].type!='SEPARATE_COLOR' else rough[0].inputs[0].links[0].from_node.outputs['Color'],b.inputs['Height']);m.node_tree.links.new(b.outputs['Normal'],p.inputs['Normal'])
mat('Material_1').node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.45
# Navy faux leather: pebbled grain as bump, low sheen, satin.
m=mat('Material_2');p=bsdf(m);p.inputs['Base Color'].default_value=(.02,.034,.095,1);p.inputs['Roughness'].default_value=.55
p.inputs['Sheen Weight'].default_value=.12;p.inputs['Sheen Tint'].default_value=(.3,.4,.8,1);p.inputs['Coat Weight'].default_value=.08;bump_from(m,.5,.0003)
for l in list(m.node_tree.links):
    if l.to_socket.name=='Base Color':m.node_tree.links.remove(l)
# Tile layers: ivory and navy polished acrylic; amber transparent acrylic, its back frosted.
for n in ['Material_5','Material_7']:
    p=bsdf(mat(n));p.inputs['Roughness'].default_value=.12;p.inputs['Coat Weight'].default_value=.6;p.inputs['Coat Roughness'].default_value=.05
for n in ['Material_8','Material_9']:
    p=bsdf(mat(n));p.inputs['Base Color'].default_value=(1,.74,.42,1);p.inputs['Specular IOR Level'].default_value=.3;p.inputs['Transmission Weight'].default_value=1;p.inputs['IOR'].default_value=1.49;p.inputs['Roughness'].default_value=.18
# Faces: keep the approved artwork maps, add the acrylic's clear coat.
for m in bpy.data.materials:
    if m.name.startswith('Material_') and m.name not in('Material_0','Material_1','Material_2','Material_3','Material_4','Material_5','Material_7','Material_8','Material_9','Material_37','Material_38','Material_35','Material_36') and m.use_nodes:
        p=bsdf(m);p.inputs['Coat Weight'].default_value=max(p.inputs['Coat Weight'].default_value,.5);p.inputs['Coat Roughness'].default_value=.06
# Bronze-finished stainless dealer tile: brushed.
for n in ['Material_35','Material_36']:
    p=bsdf(mat(n));p.inputs['Base Color'].default_value=(.62,.38,.2,1);p.inputs['Metallic'].default_value=1;p.inputs['Roughness'].default_value=.28;p.inputs['Anisotropic'].default_value=.6
# Upholstery and rug: woven, velvety at grazing light, the drawn weave as bump.
for n,s in [('Material_37',.5),('Material_38',.35)]:
    m=mat(n);p=bsdf(m);p.inputs['Roughness'].default_value=.95;p.inputs['Sheen Weight'].default_value=.6;p.inputs['Specular IOR Level'].default_value=.2;bump_from(m,s,.0008)
# Lighting: a low late-afternoon sun from the frame's upper left (three +y is Blender -Y here), through a window with a tree outside.
el=math.radians(24);az=Vector((-1,1,0)).normalized();d=Vector((az.x*math.cos(el),az.y*math.cos(el),math.sin(el)))  # direction toward the sun
sun=bpy.data.lights.new('sun','SUN');sun.energy=7;sun.angle=math.radians(.9);sun.color=(1,.70,.42)
so=bpy.data.objects.new('sun',sun);sc.collection.objects.link(so);so.rotation_euler=d.to_track_quat('Z','Y').to_euler()
# Window occluder: frame, muntins and leaves as a cutout on a plane facing the sun, 1.6 m out; invisible to the camera, it only shades.
N=1024;y,x=np.mgrid[0:N,0:N]/N;open_=((x>.12)&(x<.88)&(y>.1)&(y<.9)).astype(float)
for c in [.31,.5,.69]:open_*=1-((abs(x-c)<.005)&(y>.1)&(y<.9))
for c in [.37,.64]:open_*=1-((abs(y-c)<.006)&(x>.12)&(x<.88))
rng=np.random.default_rng(5);leaf=np.ones((N,N))
for i in range(190):
    cx,cy=(rng.uniform(-.05,.45),rng.uniform(.0,1)) if i%3==0 else (rng.uniform(.0,1),rng.uniform(-.05,.3)) if i%3==1 else (rng.uniform(.1,.9),rng.uniform(.1,.9))
    r=rng.uniform(.008,.035);sx=r*rng.uniform(.5,1.6);leaf*=1-rng.uniform(.6,.95)*np.exp(-(((x-cx)/sx)**2+((y-cy)/r)**2)**1.6)
alpha=open_*leaf
img=bpy.data.images.new('window',N,N,alpha=False);px=np.zeros((N,N,4),dtype=np.float32);px[...,0]=px[...,1]=px[...,2]=alpha;px[...,3]=1;img.pixels.foreach_set(px.ravel());img.pack()
bpy.ops.mesh.primitive_plane_add(size=4.2);win=bpy.context.object;win.location=d*1.6;win.rotation_euler=d.to_track_quat('Z','Y').to_euler()
win.visible_camera=False;win.visible_glossy=False;win.visible_diffuse=False
wm=bpy.data.materials.new('window');wm.use_nodes=True;nt=wm.node_tree;nt.nodes.clear()
o_=nt.nodes.new('ShaderNodeOutputMaterial');mix=nt.nodes.new('ShaderNodeMixShader');tr=nt.nodes.new('ShaderNodeBsdfTransparent');df=nt.nodes.new('ShaderNodeBsdfDiffuse');df.inputs['Color'].default_value=(0,0,0,1)
tx=nt.nodes.new('ShaderNodeTexImage');tx.image=img;nt.links.new(tx.outputs['Color'],mix.inputs[0]);nt.links.new(df.outputs[0],mix.inputs[1]);nt.links.new(tr.outputs[0],mix.inputs[2]);nt.links.new(mix.outputs[0],o_.inputs[0]);win.data.materials.append(wm)
# Room bounce: a soft warm-grey world, cooler from the sky side.
w=bpy.data.worlds.new('room');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs['Color'].default_value=(.55,.5,.47,1);bg.inputs['Strength'].default_value=.7
# Camera: the page's still camera, or the phone frame (three (0,-310,983) mm looking down).
cam=next(o for o in sc.objects if o.type=='CAMERA')
if phone:
    cd=bpy.data.cameras.new('phone');cd.sensor_fit='VERTICAL';cd.angle=math.radians(35);cam=bpy.data.objects.new('phone',cd);sc.collection.objects.link(cam);cam.location=(0,-.310,.983);cam.rotation_euler=(0,0,0)
cam.data.clip_start=.05;cam.data.clip_end=20;sc.camera=cam
r=sc.render;r.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=samples;sc.cycles.use_denoising=True;sc.cycles.denoiser='OPENIMAGEDENOISE'
sc.cycles.max_bounces=8;sc.cycles.transmission_bounces=8;sc.cycles.caustics_reflective=False;sc.cycles.caustics_refractive=False
r.resolution_x=r.resolution_y=size;r.resolution_percentage=100;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=0
r.image_settings.file_format='PNG';r.filepath=out;bpy.ops.render.render(write_still=True)
