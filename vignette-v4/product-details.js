import { makePackaging, packManifest, loadArtwork, printFace, fit } from './packaging.js';
// Walnut tabletop drawn in code, no photograph. One tile is 768 mm along the grain and 384 mm across it, so the box stills and the flat lay show the same table at the same scale.
const WALNUT={along:768,across:384,tone:'#78523a'};
// Flat lay of the set, in millimetres: tile pitch and nine tiles in the longest line. Each layout has a canvas size, a column pitch, the least wood left around the grid and the camera's lean in radians; the phone's is tighter and flatter so its tiles stay readable. print is the face texture width.
const LAY={pitchY:34,slots:9,wide:{size:[1600,1120],pitchX:24.5,margin:13,tilt:.1},tall:{size:[1000,2060],pitchX:23.8,margin:6,tilt:.04},print:320};
// fine doubles the texels across the grain for the flat lay, which sees the table from much closer than the box stills do.
function drawWalnut(fine){
 const N=1024,M=fine?2*N:N,colour=document.createElement('canvas'),relief=document.createElement('canvas');
 colour.width=relief.width=N;colour.height=relief.height=M;
 // Fixed-seed lattice, so the grain is the same on every load and capture.
 let seed=977;const lattice=new Float32Array(65536);
 for(let i=0;i<65536;i++){seed=(1664525*seed+1013904223)>>>0;lattice[i]=seed/4294967296}
 const at=(i,j,pi,pj)=>lattice[((i%pi+pi)%pi&255)<<8|((j%pj+pj)%pj&255)];
 // Value noise that wraps after pi by pj cells, so the tile repeats without a join.
 const noise=(x,y,pi,pj)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
  const p=at(i,j,pi,pj),q=at(i+1,j,pi,pj),r=at(i,j+1,pi,pj),s=at(i+1,j+1,pi,pj);return p+(q-p)*a+(r-p+(s-r-q+p)*a)*b};
 // Four boards, 88 to 104 mm wide. heart is the line the growth rings fold around, in mm from the board's edge: inside the board gives long cathedral arcs, outside gives straight grain.
 const boards=[{from:0,tone:1,heart:-80,width:560,arc:1.5,start:.12},{from:104,tone:.9,heart:38,width:150,arc:5,start:.58},{from:192,tone:.96,heart:170,width:520,arc:2,start:.83},{from:292,tone:1.07,heart:55,width:190,arc:3,start:.3},{from:WALNUT.across}];
 const paint=colour.getContext('2d').createImageData(N,M),height=relief.getContext('2d').createImageData(N,M);
 const mm=WALNUT.across/M;
 for(let y=0,k=0;y<M;y++){
  const across=y*mm;let b=0;while(across>=boards[b+1].from)b++;
  const board=boards[b],local=across-board.from,edge=Math.min(local,boards[b+1].from-across),seam=edge<.6?1-edge/.6:0;
  for(let x=0;x<N;x++,k+=4){
   const u=x/N;
   const wander=(noise(u*5+b*3,y/M*20,5,20)-.5)*9+(noise(u*20,y/M*80,20,80)-.5)*2.2;
   const off=local-board.heart+wander,t=off*off/board.width+board.arc*Math.cos(2*Math.PI*(u-board.start)),phase=t-Math.floor(t);
   // Each growth ring darkens slowly, then fades over the last third so the line holds up when the still magnifies it.
   let line=(phase<.7?Math.pow(phase/.7,2.2):.5+.5*Math.cos(Math.PI*(phase-.7)/.3))*(.45+.55*noise(u*7+b*5,y/M*9,7,9));
   let fibre=noise(u*28,y/2,28,512)-.5,pore=noise(u*110,y,110,1024)-.5;
   if(fine){
    // Fibre in millimetres: two unequal spacings (0.75 and about 1.7 mm) read along a line that sways, so the pitch never repeats and no fibre term is finer than four texels.
    const sway=across+(noise(u*12,y/M*48,12,48)-.5)*1.6;
    fibre=.87*(noise(u*28,sway*512/WALNUT.across,28,512)-.5)+.7*(noise(u*17+5,sway*224/WALNUT.across,17,224)-.5);
    // Pores are short dark dashes, about 3 to 4 mm long and under half a millimetre wide, so the wood has crisp detail beside the tiles.
    const dash=Math.max(0,noise(u*256,y/2,256,1024)-.58)+Math.max(0,noise(u*192+7,y/2+31,192,1024)-.64);
    pore=noise(u*110,y/2,110,1024)-.5+1.6*dash;
    // Ring lines break into streaks along the fibre instead of running as even soft bands.
    line*=.65+.7*noise(u*48,sway*320/WALNUT.across,48,320);
   }
   const drift=noise(u*3+b*11,y/M*6,3,6)-.5;
   const streak=Math.max(0,noise(u*4+b*7,y/M*30,4,30)-.55);
   const light=Math.max(0,Math.min(1.2,board.tone*(1+.2*drift)*(1-.42*line-.22*fibre-.2*pore-.5*streak)*(1-.4*seam)));
   paint.data[k]=36+78*light;paint.data[k+1]=26+65*light-4*drift;paint.data[k+2]=20+55*light-6*drift;paint.data[k+3]=255;
   // Red is height for the bump map, green is roughness: ring lines and seams sit lower and stay duller.
   height.data[k]=255*Math.max(0,.8-.5*line-.25*pore-.6*seam);height.data[k+1]=255*Math.min(1,.84+.14*line+.1*fibre+.12*seam);height.data[k+2]=0;height.data[k+3]=255;
  }
 }
 colour.getContext('2d').putImageData(paint,0,0);relief.getContext('2d').putImageData(height,0,0);
 return {colour,relief};
}
// Product photography uses the approved live tile meshes, not generated imagery.
export function installProductDetails(ctx){
 const {THREE,renderer,scene,cam,hero,face,geos,markImage,cutLightDirection,cutSpotPosition,cutSpotMix,setWashMix,bevelSeamMix,markDirty}=ctx;
 const shots=[...document.querySelectorAll('.product-shot')];
 const phone=matchMedia('(max-width:700px)');
 let queue=Promise.resolve(),walnut=null;
 // The coarse pair is built once on first use and shared by the three box stills. The fine pair is twice the size, so the flat lay builds it for its one render and disposes it.
 function walnutMaps(fine){
  if(!fine&&walnut)return walnut;
  const {colour,relief}=drawWalnut(fine);
  const maps={colour:new THREE.CanvasTexture(colour),relief:new THREE.CanvasTexture(relief)};
  maps.colour.colorSpace=THREE.SRGBColorSpace;
  // The box cameras look across the table at a shallow angle, so the grain needs mipmaps and full anisotropy to stay calm toward the back.
  for(const map of Object.values(maps)){map.wrapS=map.wrapT=THREE.RepeatWrapping;map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;map.anisotropy=renderer.capabilities.getMaxAnisotropy()}
  if(!fine)walnut=maps;
  return maps;
 }
 // One tile of each design in the set, face up, a line per family. The list is read from the pack manifest, so the picture cannot drift from what the box holds.
 async function flatLay(studio,tall){
  const art=await loadArtwork();
  const names=[...new Set(Object.values(packManifest).flat())].filter(Boolean),missing=names.filter(name=>!art[name]);
  if(names.length!==50||missing.length)throw Error('The set should hold 50 designs with approved artwork: found '+names.length+(missing.length?', missing '+missing.join(', '):''));
  const ending=suffix=>names.filter(name=>name.endsWith(suffix)),starting=prefix=>names.filter(name=>name.startsWith(prefix));
  const dragons=ending('Dragon'),soap=dragons.filter(name=>name.startsWith('Soap')),framed=dragons.filter(name=>!soap.includes(name));
  // Winds and Dragons share one line of nine: four Winds, a gap, the two framed Dragons, a gap, Soap.
  const lines=[ending('Crak'),ending('Bam'),ending('Dot'),[...ending('Wind'),null,...framed,null,...soap],starting('Flower'),starting('Joker')];
  const placed=lines.flat().filter(Boolean);
  if(placed.length!==50||new Set(placed).size!==50||lines.some(line=>line.length>LAY.slots))throw Error('Flat lay families do not cover the set');
  // Wide screens get a line per row. Phones get the transpose, a line per column, so each tile stays large enough to read.
  const shape=tall?LAY.tall:LAY.wide,items=[];
  lines.forEach((line,l)=>line.forEach((name,i)=>{
   if(!name)return;
   const along=i-(line.length-1)/2,cross=(lines.length-1)/2-l;
   items.push({name,x:(tall?-cross:along)*shape.pitchX,y:(tall?-along:cross)*LAY.pitchY});
  }));
  const across=tall?lines.length:LAY.slots,down=tall?LAY.slots:lines.length;
  const group=new THREE.Group(),owned=[],dispose=()=>{for(const item of owned)item.dispose()};
  try{
   // The hero's own shell materials and bronze plate. Each face is a flat print of its approved SVG on a copy of the ivory cap material.
   const shell=hero.layers.map(layer=>layer.children[0].material),bronze=hero.layers[2].children[1];
   const anisotropy=renderer.capabilities.getMaxAnisotropy();
   for(const item of items){
    const map=new THREE.CanvasTexture(await printFace(art[item.name],LAY.print));owned.push(map);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=anisotropy;
    const front=shell[0][2].clone();owned.push(front);front.color.set('#ffffff');front.map=map;
    const ivory=new THREE.Mesh(geos[0],[shell[0][0],shell[0][1],front]);ivory.position.set(item.x,item.y,0);ivory.castShadow=ivory.receiveShadow=true;group.add(ivory);
   }
   const matrix=new THREE.Matrix4();
   const instances=(geometry,material,shadow)=>{
    const mesh=new THREE.InstancedMesh(geometry,material,items.length);owned.push(mesh);
    items.forEach((item,i)=>mesh.setMatrixAt(i,matrix.makeTranslation(item.x,item.y,0)));
    mesh.castShadow=shadow;mesh.receiveShadow=true;group.add(mesh);
   };
   instances(geos[1],shell[1],true);instances(geos[2],shell[2],false);instances(bronze.geometry,bronze.material,false);
  }catch(e){dispose();throw e}
  studio.add(group);
  return {count:items.length,shape,width:(across-1)*shape.pitchX+fit.tileW,height:(down-1)*LAY.pitchY+fit.tileH,dispose};
 }
 function cloneTile(original,front){
  const root=original.root.clone(true);
  root.visible=true;root.position.set(0,0,0);root.scale.setScalar(1);root.quaternion.identity();
  const spin=root.children[0];spin.quaternion.identity();
  spin.children.forEach(layer=>layer.position.set(0,0,0));spin.children[2].children[1].position.set(0,0,0);
  if(front){spin.children[0].children[1].geometry=front.cap;spin.children[0].children[1].material=front.material}
  return root;
 }
 async function capture(canvas){
  const name=canvas.dataset.shot;
  const packaging=name.startsWith('package-'),flat=name==='family',reverse=name==='reverse';
  // The flat lay's canvas follows the layout, so it is sized before the camera reads its shape.
  const tall=flat&&phone.matches;
  if(flat)[canvas.width,canvas.height]=(tall?LAY.tall:LAY.wide).size;
  const joker=flat?null:await face('Joker1');
  const studio=new THREE.Scene();studio.environment=scene.environment;
  const surface=packaging||flat?WALNUT.tone:'#cbb89c';
  studio.background=new THREE.Color(surface);
  const camera=new THREE.PerspectiveCamera(35,canvas.width/canvas.height,.1,450);
  const rig=new THREE.Group();studio.add(rig);
  const add=(original,x=0,y=0,z=0,rotation=0,front=null)=>{const tile=cloneTile(original,front);tile.position.set(x,y,z);tile.rotation.z=rotation;rig.add(tile);return tile};
  let floorZ=-7,packageModel=null,lay=null,fineMaps=null;
  if(name==='engraving'){
   add(hero,0,0,0,-.12,joker);
   camera.position.set(10,-9,34);camera.lookAt(0,-1,3);camera.fov=36;
  }else if(name==='profile'){
   add(hero,-2,1,-14,0,joker);add(hero,0,0,0,0,joker);add(hero,2,-1,14,0,joker);
   floorZ=-21;camera.position.set(60,-42,67);camera.lookAt(0,0,0);camera.fov=40;
  }else if(reverse){
   // The light path through the amber follows model scale, so the reverse is shot at the hero's desktop scale with the set-up scaled to keep the framing.
   const s=.74,tile=add(hero,0,0,0,-.12,joker);tile.rotation.y=Math.PI;tile.scale.setScalar(s);
   // The bronze coating is double-sided and shadowed itself under this key; the flag is per mesh, the shared bronze is untouched.
   tile.children[0].children[2].children[1].receiveShadow=false;
   floorZ=-7*s;camera.position.set(18*s,-12*s,47*s);camera.lookAt(0,0,4*s);camera.fov=35;
  }else if(packaging){
   packageModel=await makePackaging({THREE,studio,hero,geos,markImage,shot:name});floorZ=0;camera.far=1800;
   camera.up.set(0,0,1);
   if(packageModel.closed){camera.position.set(250,-500,330);camera.lookAt(0,-5,28);camera.fov=33}else if(name==='package-covered'){camera.position.set(40,-760,620);camera.lookAt(-10,-95,20);camera.fov=38}else{camera.position.set(70,-420,720);camera.lookAt(0,32,50);camera.fov=36}
  }else{
   lay=await flatLay(studio,tall);canvas.dataset.designs=String(lay.count);
   // Overhead, leaned a little toward the viewer so the near edges show navy and amber. The lean makes the near tiles larger, so the aim and distance are stepped until the grid sits centred with its margin of wood on the tighter axis.
   const {margin,tilt}=lay.shape,a=lay.width/2,b=lay.height/2,corner=new THREE.Vector3();
   camera.far=1200;camera.fov=35;camera.updateProjectionMatrix();
   let distance=b/Math.tan(THREE.MathUtils.degToRad(17.5)),aim=0;
   for(let pass=0;pass<12;pass++){
    camera.position.set(0,aim-distance*Math.sin(tilt),distance*Math.cos(tilt));camera.lookAt(0,aim,0);camera.updateMatrixWorld();
    let left=1,right=-1,low=1,high=-1;
    for(const x of [-a,a])for(const y of [-b,b])for(const z of [-7,7]){corner.set(x,y,z).project(camera);left=Math.min(left,corner.x);right=Math.max(right,corner.x);low=Math.min(low,corner.y);high=Math.max(high,corner.y)}
    aim+=(low+high)/2*distance*Math.tan(THREE.MathUtils.degToRad(17.5));
    distance*=Math.max((right-left)/2*(a+margin)/a,(high-low)/2*(b+margin)/b);
   }
  }
  camera.updateProjectionMatrix();
  // The box cameras see about 1700 mm of table, so their plane is wide enough that no edge enters the frame.
  const span=packaging?6000:flat?960:480;let finish={color:surface,roughness:.89,metalness:0};
  if(packaging||flat){
   if(flat)fineMaps=walnutMaps(true);
   const {colour,relief}=fineMaps||walnutMaps();
   // Repeat is set in millimetres and the grain is pinned to the scene origin, so the box stills and the flat lay show one table. The origin sits mid-board on straight grain.
   for(const map of [colour,relief]){map.repeat.set(span/WALNUT.along,span/WALNUT.across);map.offset.set(.2-span/WALNUT.along/2,.63-span/WALNUT.across/2)}
   finish={map:colour,roughnessMap:relief,bumpMap:relief,bumpScale:.1,roughness:.68,metalness:0};
  }
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(span,span),new THREE.MeshStandardMaterial(finish));
  ground.position.z=floorZ;ground.rotation.y=0;ground.receiveShadow=true;studio.add(ground);
  const key=new THREE.DirectionalLight('#fff1df',reverse?1.7:flat?2.3:2.5);key.position.set(40,48,38);
  // The reverse key sits about 2.6 degrees off the camera's mirror direction on the back face, toward the lower right of the frame. Exactly on it, the frosted face
  // and the bronze both peak over the mark as a cream glare; further off to the left, the right half of the bronze goes dark.
  if(reverse)key.position.set(-23,16,68);
  // The box is photographed from the front, so its key light comes over the camera's left shoulder.
  if(packaging)key.position.set(-300,-360,640);
  // The flat lay is lit from high on the upper left, so each tile drops a short shadow into the gap beside it and none onto its neighbour's face.
  if(flat)key.position.set(-120,150,220);
  key.castShadow=true;key.shadow.mapSize.setScalar(flat?2048:1024);
  const extent=packaging?340:flat?Math.ceil(Math.hypot(lay.width,lay.height)/2):40;
  Object.assign(key.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:1,far:packaging?1400:flat?700:230});key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias=-.000055;key.shadow.normalBias=packaging?.04:.009;
  studio.add(key,key.target);
  const rim=new THREE.DirectionalLight('#ffbf83',1.5);rim.position.set(-35,14,18);studio.add(rim);
  const fill=new THREE.DirectionalLight('#e1d8c8',flat?.7:reverse||packaging?.85:.42);fill.position.set(-30,-15,30);if(packaging)fill.position.set(30,-25,18);studio.add(fill);
  studio.add(new THREE.AmbientLight('#c5b7a6',packaging?.3:flat?.26:.12));
  const savedDirection=cutLightDirection.clone(),savedSpot=cutSpotPosition.clone(),savedMix=cutSpotMix.value,savedWash=setWashMix.value,savedSeam=bevelSeamMix.value;
  const oldSize=renderer.getSize(new THREE.Vector2()),oldDpr=renderer.getPixelRatio();
  try{
   cutLightDirection.copy(key.position).normalize();cutSpotPosition.copy(key.position);cutSpotMix.value=0;setWashMix.value=0;bevelSeamMix.value=0;
   renderer.setPixelRatio(1);renderer.setSize(canvas.width,canvas.height,false);
   const context=canvas.getContext('2d');const origin=key.position.clone(),delta=packaging?13:flat?10:reverse?12:6;
   // Accumulate a small area-light sample set for soft penumbras; exact physical contacts are retained.
   const offsets=packaging?[[0,0],[-1,-1],[1,-1],[-1,1],[1,1],[0,-1.4],[0,1.4],[-1.4,0],[1.4,0]]:[[0,0],[-1,-1],[1,-1],[-1,1],[1,1]];
   for(let i=0;i<offsets.length;i++){const [x,y]=offsets[i];key.position.copy(origin).add(new THREE.Vector3(x*delta,y*delta,0));cutLightDirection.copy(key.position).normalize();renderer.render(studio,camera);context.globalAlpha=1/(i+1);context.drawImage(renderer.domElement,0,0,canvas.width,canvas.height)}context.globalAlpha=1;
   // A readback check records actual image contrast, not only a successful function call.
   const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;let lo=255,hi=0;
   for(let i=0;i<pixels.length;i+=4*113){const l=(pixels[i]+pixels[i+1]+pixels[i+2])/3;lo=Math.min(lo,l);hi=Math.max(hi,l)}
   if(hi-lo<12)throw Error('Product image lacks usable contrast');
   if(packageModel)canvas.dataset.packagingFit=JSON.stringify(packageModel.fit);
   canvas.dataset.contrast=String(Math.round(hi-lo));canvas.dataset.rendered='true';
  }finally{
   cutLightDirection.copy(savedDirection);cutSpotPosition.copy(savedSpot);cutSpotMix.value=savedMix;setWashMix.value=savedWash;bevelSeamMix.value=savedSeam;
   renderer.setPixelRatio(oldDpr);renderer.setSize(oldSize.x,oldSize.y,false);
   if(document.querySelector('#stage').getBoundingClientRect().bottom>0)renderer.render(scene,cam);markDirty();
   ground.geometry.dispose();ground.material.dispose();key.shadow.map?.dispose();packageModel?.dispose();lay?.dispose();fineMaps?.colour.dispose();fineMaps?.relief.dispose();
  }
 }
 const enqueue=canvas=>{
  if(canvas.dataset.rendered)return;
  canvas.dataset.rendered='loading';
  queue=queue.then(()=>new Promise(resolve=>requestAnimationFrame(resolve))).then(()=>capture(canvas)).catch(e=>{
   // The canvas stays in place so the cause remains inspectable; the note sits beside it.
   canvas.dataset.rendered='error';canvas.dataset.error=String(e?.message||e);console.error('Product detail:',e);
   const message=document.createElement('p');message.className='shot-error';message.textContent='This product view could not be rendered on your device.';canvas.hidden=true;canvas.after(message);
  });
 };
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);enqueue(entry.target)}},{rootMargin:'240px 0px'});
  shots.forEach(canvas=>observer.observe(canvas));
 }else shots.forEach(enqueue);
 // The flat lay has a wide and a tall layout. When a phone is turned or a window crosses 700 px, a lay that was already drawn is drawn again in the other one.
 phone.addEventListener('change',()=>{
  const canvas=shots.find(shot=>shot.dataset.shot==='family');
  if(!canvas?.dataset.rendered)return;
  queue=queue.then(()=>{if(canvas.dataset.rendered==='error')return;delete canvas.dataset.rendered;enqueue(canvas)});
 });
}
