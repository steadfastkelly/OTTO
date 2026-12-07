import { makePackaging } from './packaging.js';
// Product photography uses the approved live tile meshes, not generated imagery.
export function installProductDetails(ctx){
 const {THREE,renderer,scene,cam,hero,face,prepareSet,getFan,geos,art,markImage,cutLightDirection,cutSpotPosition,cutSpotMix,setWashMix,markDirty}=ctx;
 const shots=[...document.querySelectorAll('.product-shot')];
 let queue=Promise.resolve();
 function cloneTile(original,front){
  const root=original.root.clone(true);
  root.visible=true;root.position.set(0,0,0);root.scale.setScalar(1);root.quaternion.identity();
  const spin=root.children[0];spin.quaternion.identity();
  spin.children.forEach(layer=>layer.position.set(0,0,0));
  if(front){spin.children[0].children[1].geometry=front.cap;spin.children[0].children[1].material=front.material}
  return root;
 }
 async function capture(canvas){
  const name=canvas.dataset.shot;
  const packaging=name.startsWith('package-');if(name==='family')await prepareSet();
  const joker=await face('Joker1');
  const studio=new THREE.Scene();studio.environment=scene.environment;
  const wood=name==='family',reverse=name==='reverse';
  const surface=packaging?'#cbb89c':wood?'#594334':'#cbb89c';
  studio.background=new THREE.Color(surface);
  const camera=new THREE.PerspectiveCamera(35,canvas.width/canvas.height,.1,450);
  const rig=new THREE.Group();studio.add(rig);
  const add=(original,x=0,y=0,z=0,rotation=0,front=null)=>{const tile=cloneTile(original,front);tile.position.set(x,y,z);tile.rotation.z=rotation;rig.add(tile);return tile};
  let floorZ=-7,packageModel=null;
  if(name==='engraving'){
   add(hero,0,0,0,-.12,joker);
   camera.position.set(17,-11,57);camera.lookAt(0,0,3);camera.fov=36;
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
   const fan=getFan();if(fan.length!==8)throw Error('Eight tile families are not available');
   fan.forEach((tile,i)=>add(tile,(i%4-1.5)*23.6,(.5-Math.floor(i/4))*33.1,0,0,i===0?joker:null));
   camera.position.set(8,-20,139);camera.lookAt(0,0,0);camera.fov=35;
  }
  camera.updateProjectionMatrix();
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(packaging?2000:480,packaging?2000:480),new THREE.MeshStandardMaterial({color:surface,roughness:.89,metalness:0}));
  ground.position.z=floorZ;ground.rotation.y=0;ground.receiveShadow=true;studio.add(ground);
  const key=new THREE.DirectionalLight('#fff1df',reverse?1.7:2.5);key.position.set(40,48,38);
  if(reverse)key.position.set(-26,17,67);
  // The box is photographed from the front, so its key light comes over the camera's left shoulder.
  if(packaging)key.position.set(-300,-360,640);
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);
  const extent=packaging?340:wood?75:40;
  Object.assign(key.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:1,far:packaging?1400:230});key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias=-.000055;key.shadow.normalBias=packaging?.04:.009;
  studio.add(key,key.target);
  const rim=new THREE.DirectionalLight('#ffbf83',1.5);rim.position.set(-35,14,18);studio.add(rim);
  const fill=new THREE.DirectionalLight('#e1d8c8',reverse||packaging?.85:.42);fill.position.set(-30,-15,30);if(packaging)fill.position.set(30,-25,18);studio.add(fill);
  studio.add(new THREE.AmbientLight('#c5b7a6',packaging?.3:.12));
  const savedDirection=cutLightDirection.clone(),savedSpot=cutSpotPosition.clone(),savedMix=cutSpotMix.value,savedWash=setWashMix.value;
  const oldSize=renderer.getSize(new THREE.Vector2()),oldDpr=renderer.getPixelRatio();
  try{
   cutLightDirection.copy(key.position).normalize();cutSpotPosition.copy(key.position);cutSpotMix.value=0;setWashMix.value=0;
   renderer.setPixelRatio(1);renderer.setSize(canvas.width,canvas.height,false);
   const context=canvas.getContext('2d');const origin=key.position.clone(),delta=packaging?13:6;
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
   cutLightDirection.copy(savedDirection);cutSpotPosition.copy(savedSpot);cutSpotMix.value=savedMix;setWashMix.value=savedWash;
   renderer.setPixelRatio(oldDpr);renderer.setSize(oldSize.x,oldSize.y,false);
   if(document.querySelector('#stage').getBoundingClientRect().bottom>0)renderer.render(scene,cam);markDirty();
   ground.geometry.dispose();ground.material.dispose();key.shadow.map?.dispose();packageModel?.dispose();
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
}
