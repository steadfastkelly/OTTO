import { makePackaging, packManifest, loadArtwork, fit } from './packaging.js';
// Walnut tabletop drawn in code, no photograph. One tile is 768 mm along the grain and 384 mm across it, so the box stills and the flat lay show the same table at the same scale.
const WALNUT={along:768,across:384,tone:'#78523a'};
// Flat lay of the set, in millimetres: canvas size, tile pitch, the least wood left around the grid and the camera's lean in radians (none: straight down) and the lens's vertical field of view in degrees.
const LAY={size:[1600,960],pitchX:24.5,pitchY:34,margin:11,tilt:0,fov:10},BLANK='Blank',BACK='Back';
// The table still, in millimetres, seen from straight above. across is the owner's estimate of a 48 inch round table, not a specification. The table, chairs and rug are
// render ground only and no part of the set. stacks is the number of two-high stacks in each of the four walls, wall is how far a wall's centre line sits from the middle,
// height is the tabletop above the floor and clear is the share of the picture's width left free on each side of the table. Chair heights are measured from the tabletop.
// plate is a render-only colour for this still's copy of the bronze underlay, chosen so the backs read as the hero's amber from straight above. It is no finish specification.
const TABLE={size:[1200,1200],across:1220,thick:32,stacks:19,wall:300,height:740,clear:.14,ground:'#163224',key:2.15,plate:'#edbd7a',
 chair:{colour:'#b5653a',width:460,front:380,seat:400,seatTop:-290,back:40,backTop:-100,round:50},
 rug:{size:2440,module:610,ground:'#ead9bd',square:'#2a3358',line:'#b0633c'},
 dice:{size:16,body:'#1a2137',pip:'#b9805c',at:[[-30,12,.3,0],[26,-20,-.5,Math.PI/2]]}};
// The windowpane rug of the earlier drawing, with its own proportions: on a 128 unit module, an 80 unit navy square and 5 unit copper lines on the module edges.
function drawRug(){
 const canvas=document.createElement('canvas'),n=canvas.width=canvas.height=1024,pen=canvas.getContext('2d');
 const cells=TABLE.rug.size/TABLE.rug.module,cell=n/cells,unit=cell/128;
 pen.fillStyle=TABLE.rug.ground;pen.fillRect(0,0,n,n);
 pen.fillStyle=TABLE.rug.square;for(let i=0;i<cells;i++)for(let j=0;j<cells;j++)pen.fillRect(i*cell+24*unit,j*cell+24*unit,80*unit,80*unit);
 pen.fillStyle=TABLE.rug.line;for(let i=0;i<=cells;i++){pen.fillRect(i*cell-2.5*unit,0,5*unit,n);pen.fillRect(0,i*cell-2.5*unit,n,5*unit)}
 return canvas;
}
// fine doubles the texels across the grain for the flat lay, which sees the table from much closer than the box stills do.
// round draws one piece of wood as wide and as long as the round table, so no board and no figure comes back anywhere on its top. The other two maps are one repeating tile.
function drawWalnut(fine,round){
 const N=1024,M=fine||round?2*N:N,colour=document.createElement('canvas'),relief=document.createElement('canvas');
 colour.width=relief.width=N;colour.height=relief.height=M;
 // Fixed-seed lattice, so the grain is the same on every load and capture.
 let seed=977;const lattice=new Float32Array(65536);
 for(let i=0;i<65536;i++){seed=(1664525*seed+1013904223)>>>0;lattice[i]=seed/4294967296}
 // Size of this map in tiles of the repeating one. The noise below is read in those units, so grain, fibre and pores keep their size in millimetres; both are 1 for the repeating maps.
 const tilesU=round?TABLE.across/WALNUT.along:1,tilesV=round?TABLE.across/WALNUT.across:1,wrapU=Math.ceil(tilesU),wrapV=Math.ceil(tilesV),total=tilesV*WALNUT.across;
 const at=(i,j,pi,pj)=>lattice[((i%pi+pi)%pi&255)<<8|((j%pj+pj)%pj&255)];
 // Value noise that wraps after pi by pj cells, so the tile repeats without a join.
 const noise=(x,y,pi,pj)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
  const p=at(i,j,pi,pj),q=at(i+1,j,pi,pj),r=at(i,j+1,pi,pj),s=at(i+1,j+1,pi,pj);return p+(q-p)*a+(r-p+(s-r-q+p)*a)*b};
 // Four boards, 88 to 104 mm wide. heart is the line the growth rings fold around, in mm from the board's edge: inside the board gives long cathedral arcs, outside gives straight grain.
 const boards=[{from:0,tone:1,heart:-80,width:560,arc:1.5,start:.12},{from:104,tone:.9,heart:38,width:150,arc:5,start:.58},{from:192,tone:.96,heart:170,width:520,arc:2,start:.83},{from:292,tone:1.07,heart:55,width:190,arc:3,start:.3},{from:WALNUT.across}];
 if(round){
  // The table's own boards, 88 to 104 mm wide like the four above, each with its own tone, heart line and figure read from the same fixed lattice. About a third are cathedral, the rest straight, and each figure runs once along the table's length.
  boards.length=0;
  for(let from=0,b=0;from<total;b++){
   const pick=k=>lattice[40961+7*b+k],wide=88+16*pick(0),cathedral=pick(1)<.36;
   boards.push({from,tone:.86+.12*pick(2),heart:cathedral?wide*(.3+.4*pick(3)):pick(3)<.5?-80:wide+70,width:cathedral?150+40*pick(4):520+40*pick(4),arc:cathedral?3+2*pick(5):1.5+.5*pick(5),start:pick(6)});
   from+=wide;
  }
  boards.push({from:total});
 }
 const paint=colour.getContext('2d').createImageData(N,M),height=relief.getContext('2d').createImageData(N,M);
 // The joint between boards is 0.6 mm of shadow; on the table's map, seen from much further off, it is drawn wider so it survives as a line.
 const mm=total/M,gap=round?1.2:.6;
 for(let y=0,k=0;y<M;y++){
  const across=y*mm;let b=0;while(across>=boards[b+1].from)b++;
  const board=boards[b],local=across-board.from,edge=Math.min(local,boards[b+1].from-across),seam=edge<gap?1-edge/gap:0;
  for(let x=0;x<N;x++,k+=4){
   // shift moves each of the table's boards to its own stretch of the fine noise, which would otherwise come back every 256 cells down the wider map.
   const u=x/N*tilesU,v=y/M*tilesV,shift=round?b*37:0;
   const wander=(noise(u*5+b*3,v*20,5*wrapU,20*wrapV)-.5)*9+(noise(u*20,v*80,20*wrapU,80*wrapV)-.5)*2.2;
   const off=local-board.heart+wander,t=off*off/board.width+board.arc*Math.cos(2*Math.PI*(u/tilesU-board.start)),phase=t-Math.floor(t);
   // Each growth ring darkens slowly, then fades over the last third so the line holds up when the still magnifies it.
   let line=(phase<.7?Math.pow(phase/.7,2.2):.5+.5*Math.cos(Math.PI*(phase-.7)/.3))*(.45+.55*noise(u*7+b*5,v*9,7*wrapU,9*wrapV));
   let fibre=noise(u*28+shift,fine?y/2:v*512,28*wrapU,512)-.5,pore=noise(u*110+shift,fine?y:v*1024,110*wrapU,1024)-.5;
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
   const drift=noise(u*3+b*11,v*6,3*wrapU,6*wrapV)-.5;
   const streak=Math.max(0,noise(u*4+b*7,v*30,4*wrapU,30*wrapV)-.55);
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
 let queue=Promise.resolve(),walnut=null;
 // The coarse pair is built once on first use and shared by the three box stills. The fine pair is twice the size, so the flat lay builds it for its one render and disposes it; so does the table still with its round pair.
 function walnutMaps(fine,round){
  const shared=!fine&&!round;
  if(shared&&walnut)return walnut;
  const {colour,relief}=drawWalnut(fine,round);
  const maps={colour:new THREE.CanvasTexture(colour),relief:new THREE.CanvasTexture(relief)};
  maps.colour.colorSpace=THREE.SRGBColorSpace;
  // The box cameras look across the table at a shallow angle, so the grain needs mipmaps and full anisotropy to stay calm toward the back.
  for(const map of Object.values(maps)){map.wrapS=map.wrapT=THREE.RepeatWrapping;map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;map.anisotropy=renderer.capabilities.getMaxAnisotropy()}
  if(shared)walnut=maps;
  return maps;
 }
 // The set in four lines of ten: each suit one to nine with its Dragon, then the Winds, two Flowers, two Jokers, a blank and one tile turned over to show its back.
 async function flatLay(studio){
  const art=await loadArtwork();
  const suit=(name,last)=>[...Array.from({length:9},(_,i)=>i+1+name),last];
  const lines=[suit('Crak','RedDragon'),suit('Bam','GreenDragon'),suit('Dot','SoapDragon'),['NorthWind','EastWind','WestWind','SouthWind','Flower1','Flower2','Joker1','Joker2',BLANK,BACK]];
  const inSet=new Set(Object.values(packManifest).flat()),missing=lines.flat().filter(name=>name!==BLANK&&name!==BACK&&!(art[name]&&inSet.has(name)));
  if(missing.length)throw Error('Flat lay names without approved artwork in the set: '+missing.join(', '));
  // The hero's face builder reads the page's own artwork map, which holds only the orbit's designs until the set loads; it gets the same approved SVGs for this lay.
  for(const name of lines.flat())if(art[name]&&!ctx.art[name])ctx.art[name]=art[name];
  const items=[];
  lines.forEach((line,l)=>line.forEach((name,i)=>items.push({name,x:(i-(line.length-1)/2)*LAY.pitchX,y:((lines.length-1)/2-l)*LAY.pitchY})));
  const faceUp=items.filter(item=>item.name!==BACK),turned=items.find(item=>item.name===BACK);
  const group=new THREE.Group(),owned=[],dispose=()=>{for(const item of owned)item.dispose()};
  try{
   // The hero's own shell materials and bronze plate, for the blank.
   const shell=hero.layers.map(layer=>layer.children[0].material),bronze=hero.layers[2].children[1];
      // Every face is the hero's own recessed cap for its approved SVG, so the single key light reads the engraving and its paint infill. Only the blank uses the plain shell.
   const blanks=faceUp.filter(item=>item.name===BLANK);
   for(const item of faceUp){
    if(item.name===BLANK)continue;
    const tile=cloneTile(hero,await face(item.name,512));tile.position.set(item.x,item.y,0);
    tile.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});group.add(tile);
   }
   for(const item of blanks){
    const ivory=new THREE.Mesh(geos[0],shell[0]);ivory.position.set(item.x,item.y,0);ivory.castShadow=ivory.receiveShadow=true;group.add(ivory);
   }
   const matrix=new THREE.Matrix4();
   const instances=(geometry,material,shadow)=>{
    const mesh=new THREE.InstancedMesh(geometry,material,blanks.length);owned.push(mesh);
    blanks.forEach((item,i)=>mesh.setMatrixAt(i,matrix.makeTranslation(item.x,item.y,0)));
    mesh.castShadow=shadow;mesh.receiveShadow=true;group.add(mesh);
   };
   if(blanks.length){instances(geos[1],shell[1],true);instances(geos[2],shell[2],false);instances(bronze.geometry,bronze.material,false)}
   // The turned tile is the hero tile itself, so its back carries the real bronze plate and cut mark.
   const back=cloneTile(hero);back.position.set(turned.x,turned.y,0);back.rotation.y=Math.PI;
   // As in the reverse still, the double-sided bronze plate would shadow itself under the key; the flag is per mesh.
   const plate=back.children[0].children[2].children[1];plate.receiveShadow=false;
   // Seen from straight above, a fully metallic plate only mirrors the dim room. This copy takes some of the key as diffuse light so the back reads amber over bronze, as it does in the hero.
   plate.material=bronze.material.clone();owned.push(plate.material);plate.material.metalness=.55;group.add(back);
  }catch(e){dispose();throw e}
  studio.add(group);
  return {count:items.length,width:(lines[0].length-1)*LAY.pitchX+fit.tileW,height:(lines.length-1)*LAY.pitchY+fit.tileH,dispose};
 }
 // The table set for four: a round walnut top, four walls of two-high stacks with every tile face down, two dice, four chairs and the rug. No tile shows its face, so no artwork is printed.
 function tableSetting(studio){
  const names=Object.values(packManifest).flat().filter(Boolean),tiles=8*TABLE.stacks;
  if(names.length!==tiles)throw Error('The set has '+names.length+' tiles with a design, which does not build four walls of '+TABLE.stacks+' stacks');
  const group=new THREE.Group(),owned=[],keep=item=>{owned.push(item);return item},dispose=()=>{for(const item of owned)item.dispose()};
  try{
   // Tabletop: the top face carries its own walnut pair, drawn once across the whole disc. The repeating pair of the box stills showed the same four boards three times down a top this wide.
   // The disc's cap maps the pair once over its diameter, u with x and v with y, as on the box stills' ground plane.
   const {colour,relief}=walnutMaps(false,true),span=TABLE.across;keep(colour);keep(relief);
   const wood=keep(new THREE.MeshStandardMaterial({map:colour,roughnessMap:relief,bumpMap:relief,bumpScale:.1,roughness:.68,metalness:0})),rim=keep(new THREE.MeshStandardMaterial({color:WALNUT.tone,roughness:.68,metalness:0}));
   const top=new THREE.Mesh(keep(new THREE.CylinderGeometry(span/2,span/2,TABLE.thick,128)),[rim,wood,rim]);
   top.rotation.set(Math.PI/2,Math.PI/2,0);top.position.z=-TABLE.thick/2;top.castShadow=top.receiveShadow=true;group.add(top);
   // Walls: the hero's own shells, turned over. The lower tile of each stack is hidden but for its sides, so both rows of shells are instanced.
   const shell=hero.layers.map(layer=>layer.children[0].material),plate=hero.layers[2].children[1];
   const turn=new THREE.Matrix4().makeRotationY(Math.PI),side=new THREE.Matrix4(),place=new THREE.Matrix4(),half=(TABLE.stacks-1)/2;
   const spots=[];
   for(let k=0;k<4;k++){side.makeRotationZ(k*Math.PI/2);for(let i=0;i<TABLE.stacks;i++)for(const z of [7,21])spots.push({upper:z>7,matrix:side.clone().multiply(place.makeTranslation((i-half)*fit.tileW,-TABLE.wall,z)).multiply(turn)})}
   const instances=(geometry,material,list)=>{
    const mesh=keep(new THREE.InstancedMesh(geometry,material,list.length));
    list.forEach((spot,i)=>mesh.setMatrixAt(i,spot.matrix));mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
   };
   for(let i=0;i<3;i++)instances(geos[i],shell[i],spots);
   // The backs in view carry the real bronze plate under plain amber. The cut mark is left out: 76 copies of its relief mesh took this still past 30 seconds, and at this scale the mark is about 10 pixels.
   // The plates are plain meshes because the bronze shader reads the light through modelMatrix, which an instance does not set. As in the flat lay, the plate takes some of the key
   // as diffuse light, or from straight above it would only mirror the dim room; here more of it (.3 against .55). This copy is also lightened to TABLE.plate: under the hero's own
   // bronze the backs came out the terracotta of the chairs, and darker. The hero's bronze, amber shell and geometry are untouched.
   const bronze=keep(plate.material.clone());bronze.metalness=.3;bronze.color.set(TABLE.plate);
   for(const spot of spots.filter(spot=>spot.upper)){const mesh=new THREE.Mesh(plate.geometry,bronze);mesh.matrixAutoUpdate=false;mesh.matrix.copy(spot.matrix);mesh.receiveShadow=false;group.add(mesh)}
   // Two navy dice with bronze pips, the colours and pip layout of the dice in the box. Fixed faces: one shows six, the other is tipped to show two.
   const pips=[[],[[.5,.5]],[[.28,.28],[.72,.72]],[[.28,.28],[.5,.5],[.72,.72]],[[.28,.28],[.72,.28],[.28,.72],[.72,.72]],[[.28,.28],[.72,.28],[.5,.5],[.28,.72],[.72,.72]],[[.28,.25],[.72,.25],[.28,.5],[.72,.5],[.28,.75],[.72,.75]]];
   const dieFaces=[3,4,2,5,6,1].map(count=>{
    const canvas=document.createElement('canvas'),pen=canvas.getContext('2d');canvas.width=canvas.height=128;
    pen.fillStyle=TABLE.dice.body;pen.fillRect(0,0,128,128);pen.fillStyle=TABLE.dice.pip;
    for(const [u,v] of pips[count]){pen.beginPath();pen.arc(u*128,v*128,11,0,2*Math.PI);pen.fill()}
    const map=keep(new THREE.CanvasTexture(canvas));map.colorSpace=THREE.SRGBColorSpace;
    return keep(new THREE.MeshPhysicalMaterial({map,roughness:.3,clearcoat:.5,clearcoatRoughness:.25}));
   });
   const cube=keep(new THREE.BoxGeometry(TABLE.dice.size,TABLE.dice.size,TABLE.dice.size));
   for(const [x,y,spin,tip] of TABLE.dice.at){const die=new THREE.Mesh(cube,dieFaces);die.position.set(x,y,TABLE.dice.size/2);die.rotation.set(tip,0,spin,'ZYX');die.castShadow=die.receiveShadow=true;group.add(die)}
   // Chairs: a seat pushed part of the way under the top and a back rail behind it, as plain solids in the drawing's terracotta.
   const {chair}=TABLE,seating=keep(new THREE.MeshStandardMaterial({color:chair.colour,roughness:.82,metalness:0}));
   const slab=(depth,rise)=>{
    const w=chair.width/2,d=depth/2,r=Math.min(chair.round,d),outline=new THREE.Shape();
    outline.moveTo(-w+r,-d);outline.lineTo(w-r,-d);outline.absarc(w-r,-d+r,r,-Math.PI/2,0);outline.lineTo(w,d-r);outline.absarc(w-r,d-r,r,0,Math.PI/2);outline.lineTo(-w+r,d);outline.absarc(-w+r,d-r,r,Math.PI/2,Math.PI);outline.lineTo(-w,-d+r);outline.absarc(-w+r,-d+r,r,Math.PI,1.5*Math.PI);
    return keep(new THREE.ExtrudeGeometry(outline,{depth:rise,bevelEnabled:false,curveSegments:10}));
   };
   const seat=slab(chair.seat,60),rail=slab(chair.back,chair.backTop-chair.seatTop);
   for(let k=0;k<4;k++){
    const seated=new THREE.Group();seated.rotation.z=k*Math.PI/2;
    for(const [geometry,y,z] of [[seat,-chair.front-chair.seat/2,chair.seatTop-60],[rail,-chair.front-chair.seat-chair.back/2,chair.seatTop]]){
     const mesh=new THREE.Mesh(geometry,seating);mesh.position.set(0,y,z);mesh.castShadow=mesh.receiveShadow=true;seated.add(mesh);
    }
    group.add(seated);
   }
   const rug=keep(new THREE.CanvasTexture(drawRug()));rug.colorSpace=THREE.SRGBColorSpace;rug.anisotropy=renderer.capabilities.getMaxAnisotropy();
   studio.add(group);
   return {count:spots.length,rug,dispose};
  }catch(e){dispose();throw e}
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
  const packaging=name.startsWith('package-'),flat=name==='family',reverse=name==='reverse',table=name==='gathering';
  const joker=flat||table?null:await face('Joker1');
  const studio=new THREE.Scene();studio.environment=scene.environment;
  const surface=table?TABLE.ground:packaging||flat?WALNUT.tone:'#cbb89c';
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
  }else if(table){
   lay=tableSetting(studio);canvas.dataset.tiles=String(lay.count);floorZ=-TABLE.height;
   // Straight down on the middle of the table, so its outline stays a circle. The near plane is pushed out to keep depth steps under the thickness of the bronze plate at this distance.
   const distance=TABLE.across/2/(1-2*TABLE.clear)/Math.tan(THREE.MathUtils.degToRad(17.5));
   camera.fov=35;camera.near=distance/4;camera.far=distance+TABLE.height+200;camera.position.set(0,0,distance);camera.lookAt(0,0,0);
  }else{
   lay=await flatLay(studio);canvas.dataset.designs=String(lay.count);
   // Overhead, leaned a little toward the viewer so the near edges show navy and amber. The lean makes the near tiles larger, so the aim and distance are stepped until the grid sits centred with its margin of wood on the tighter axis.
   const {margin,tilt}=LAY,a=lay.width/2,b=lay.height/2,corner=new THREE.Vector3();
   // A long lens from far above keeps the view as close to straight down as the frame allows: the outer tiles show almost none of their sides.
   const half=THREE.MathUtils.degToRad(LAY.fov/2);camera.far=4000;camera.fov=LAY.fov;camera.updateProjectionMatrix();
   let distance=b/Math.tan(half),aim=0;
   for(let pass=0;pass<12;pass++){
    camera.position.set(0,aim-distance*Math.sin(tilt),distance*Math.cos(tilt));camera.lookAt(0,aim,0);camera.updateMatrixWorld();
    let left=1,right=-1,low=1,high=-1;
    for(const x of [-a,a])for(const y of [-b,b])for(const z of [-7,7]){corner.set(x,y,z).project(camera);left=Math.min(left,corner.x);right=Math.max(right,corner.x);low=Math.min(low,corner.y);high=Math.max(high,corner.y)}
    aim+=(low+high)/2*distance*Math.tan(half);
    distance*=Math.max((right-left)/2*(a+margin)/a,(high-low)/2*(b+margin)/b);
   }
  }
  camera.updateProjectionMatrix();
  // The box cameras see about 1700 mm of table, so their plane is wide enough that no edge enters the frame.
  const span=packaging?6000:table?TABLE.rug.size:flat?960:480;let finish={color:surface,roughness:.89,metalness:0};
  if(table)finish={map:lay.rug,roughness:.95,metalness:0};
  if(packaging||flat){
   if(flat)fineMaps=walnutMaps(true);
   const {colour,relief}=fineMaps||walnutMaps();
   // Repeat is set in millimetres and the grain is pinned to the scene origin, so the box stills and the flat lay show one table. The origin sits mid-board on straight grain.
   for(const map of [colour,relief]){map.repeat.set(span/WALNUT.along,span/WALNUT.across);map.offset.set(.2-span/WALNUT.along/2,.63-span/WALNUT.across/2)}
   finish={map:colour,roughnessMap:relief,bumpMap:relief,bumpScale:.1,roughness:.68,metalness:0};
  }
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(span,span),new THREE.MeshStandardMaterial(finish));
  ground.position.z=floorZ;ground.rotation.y=0;ground.receiveShadow=true;studio.add(ground);
  const key=new THREE.DirectionalLight('#fff1df',reverse?1.7:flat?2.8:table?TABLE.key:2.5);key.position.set(40,48,38);
  // The reverse key sits about 2.6 degrees off the camera's mirror direction on the back face, toward the lower right of the frame. Exactly on it, the frosted face
  // and the bronze both peak over the mark as a cream glare; further off to the left, the right half of the bronze goes dark.
  if(reverse)key.position.set(-23,16,68);
  // The box is photographed from the front, so its key light comes over the camera's left shoulder.
  if(packaging)key.position.set(-300,-360,640);
  // The flat lay is lit from high on the upper left, so each tile drops a short shadow into the gap beside it and none onto its neighbour's face.
  if(flat)key.position.set(-150,150,170);
  // The table is lit from the upper left like the flat lay, but from higher, so the round top drops a short shadow on the rug and the walls a thin one on the wood.
  if(table)key.position.set(-660,825,2200);
  key.castShadow=true;key.shadow.mapSize.setScalar(flat||table?2048:1024);
  const extent=packaging?340:table?1100:flat?Math.ceil(Math.hypot(lay.width,lay.height)/2):40;
  Object.assign(key.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:1,far:packaging?1400:table?3800:flat?700:230});key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias=-.000055;key.shadow.normalBias=packaging?.04:table?.5:.009;
  studio.add(key,key.target);
  const rim=new THREE.DirectionalLight('#ffbf83',1.5);rim.position.set(-35,14,18);if(!flat)studio.add(rim);
  const fill=new THREE.DirectionalLight('#e1d8c8',flat||table?.7:reverse||packaging?.85:.42);fill.position.set(-30,-15,30);if(packaging)fill.position.set(30,-25,18);if(!flat)studio.add(fill);
  studio.add(new THREE.AmbientLight('#c5b7a6',packaging?.3:flat?.2:table?.26:.12));
  const savedDirection=cutLightDirection.clone(),savedSpot=cutSpotPosition.clone(),savedMix=cutSpotMix.value,savedWash=setWashMix.value,savedSeam=bevelSeamMix.value;
  const oldSize=renderer.getSize(new THREE.Vector2()),oldDpr=renderer.getPixelRatio();
  try{
   cutLightDirection.copy(key.position).normalize();cutSpotPosition.copy(key.position);cutSpotMix.value=0;setWashMix.value=0;bevelSeamMix.value=0;
   renderer.setPixelRatio(1);renderer.setSize(canvas.width,canvas.height,false);
   const context=canvas.getContext('2d');const origin=key.position.clone(),delta=packaging?13:table?25:flat?10:reverse?12:6;
   // Accumulate a small area-light sample set for soft penumbras; exact physical contacts are retained.
   // The flat lay is one sharp key, so it takes a single pass; its forty recessed faces make each pass costly.
   const offsets=packaging?[[0,0],[-1,-1],[1,-1],[-1,1],[1,1],[0,-1.4],[0,1.4],[-1.4,0],[1.4,0]]:flat?[[0,0]]:[[0,0],[-1,-1],[1,-1],[-1,1],[1,1]];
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
}
