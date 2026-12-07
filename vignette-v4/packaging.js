// Millimetre fit study for the Vignette presentation box. Mirrors docs/packaging/build.mjs.
// Tiles stand upright as the box opens: 8 across, 5 deep, two packs per well.
export const fit={tileW:22.225,tileH:31.75,tileT:14,cols:8,rows:5,film:.1,wellW:181,wellH:162,wellDepth:30,sideMargin:12.5,frontMargin:15,rearMargin:30,divider:16,notchRadius:12.5,wall:3,foamFloor:4,trayDepth:25,trayFloor:3,pouchFlat:8,lidClearance:2,lidThickness:3,flap:45};
fit.packW=fit.cols*fit.tileW+2*fit.film;fit.packH=fit.rows*fit.tileH+2*fit.film;fit.packHeight=fit.tileT+2*fit.film;
fit.innerW=2*fit.wellW+fit.divider+2*fit.sideMargin;fit.innerH=fit.wellH+fit.frontMargin+fit.rearMargin;
fit.width=fit.innerW+2*fit.wall;fit.height=fit.innerH+2*fit.wall;
fit.foamTop=fit.wall+fit.foamFloor+fit.wellDepth;
fit.wallTop=fit.foamTop+fit.trayDepth+fit.pouchFlat+fit.lidClearance;fit.totalHeight=fit.wallTop+fit.lidThickness;
fit.trayW=fit.innerW-2;fit.trayH=fit.innerH-2;
fit.packCount=4;fit.packTiles=fit.cols*fit.rows;fit.capacity=fit.packCount*fit.packTiles;
fit.notchDiameter=2*fit.notchRadius;fit.remainingFoam=fit.rearMargin-fit.notchRadius;
if(fit.capacity!==160||fit.remainingFoam<15||fit.wellW-fit.packW<2||fit.wellH-fit.packH<2||2*fit.packHeight+1>fit.wellDepth)throw Error('Invalid packaging fit');
Object.freeze(fit);

// Owner-approved contents of the four packs: 152 playing tiles and 8 blanks (null).
const suit=name=>Array.from({length:36},(_,i)=>String(Math.floor(i/4)+1)+name);
const four=names=>names.flatMap(name=>Array(4).fill(name));
const numbered=(name,from,to)=>Array.from({length:to-from+1},(_,i)=>name+(from+i));
const blanks=[null,null,null,null];
export const packManifest={
 leftTop:[...suit('Crak'),...numbered('Joker',1,4)],
 leftUnder:[...suit('Bam'),...blanks],
 rightTop:[...four(['NorthWind','EastWind','WestWind','SouthWind']),...four(['RedDragon','GreenDragon','SoapDragon']),...numbered('Flower',1,8),...numbered('Joker',5,8)],
 rightUnder:[...suit('Dot'),...blanks]
};

// Accessory wells in tray millimetres, origin at the tray's front-left corner. notch is a rear finger scoop.
const rodLength=152.4,rodChannel=rodLength+4,rodsX=(fit.trayW-(2*rodChannel+10))/2;
const rodWells=[0,1,2,3].map(i=>({x:rodsX+(i%2)*(rodChannel+10),y:10+Math.floor(i/2)*16,w:rodChannel,h:7,depth:7,notch:5}));
const zoneMid=43+(fit.trayH-10-43)/2;
export const trayWells={
 sleeve:{x:34,y:zoneMid-68.5,w:188,h:137,depth:11,notch:9},
 dice:{x:246,y:zoneMid-47.5,w:80,h:95,depth:22,notch:0},
 dealer:{x:346,y:zoneMid-17.25,w:25,h:34.5,depth:6,notch:6},
 rods:rodWells
};

let artworkPromise;
// All 60 approved SVGs, fetched only when a view that prints them is first rendered.
export function loadArtwork(){
 return artworkPromise??=(async()=>{
  const {artworkPacked,artworkNames}=await import('./artwork-registry.js');
  const bytes=Uint8Array.from(atob(artworkPacked),c=>c.charCodeAt(0));
  const art=JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  if(artworkNames.length!==60||artworkNames.some(name=>!art[name]))throw Error('Approved artwork registry is incomplete');
  const missing=[...new Set(Object.values(packManifest).flat())].filter(name=>name&&!art[name]);
  if(missing.length)throw Error('Missing approved artwork '+missing.join(', '));
  return art;
 })();
}

// Flat print of one approved SVG on an ivory tile face, width pixels wide: the artwork is cropped to its ink, kept at its own aspect and set at the approved artwork height.
export async function printFace(svg,width){
 const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await im.decode();
 // The source is scanned at five thirds of the print width, which is 320 px for the box's 192 px prints.
 const scan=Math.round(width*5/3);
 const src=document.createElement('canvas');src.width=Math.round(scan*im.naturalWidth/im.naturalHeight);src.height=scan;const sc=src.getContext('2d',{willReadFrequently:true});sc.drawImage(im,0,0,src.width,src.height);const pix=sc.getImageData(0,0,src.width,src.height).data;
 let x0=src.width,y0=src.height,x1=0,y1=0;for(let y=0;y<src.height;y++)for(let x=0;x<src.width;x++){const i=(y*src.width+x)*4;if(pix[i+3]>15&&Math.min(pix[i],pix[i+1],pix[i+2])<245){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}}
 const c=document.createElement('canvas');c.width=width;c.height=Math.round(width*fit.tileH/fit.tileW);const ctx=c.getContext('2d');ctx.fillStyle='#f0e4cf';ctx.fillRect(0,0,c.width,c.height);const ah=24.119/fit.tileH*c.height,aw=ah*(x1-x0+1)/(y1-y0+1);
 ctx.drawImage(src,x0,y0,x1-x0+1,y1-y0+1,(c.width-aw)/2,(c.height-ah)/2,aw,ah);
 return c;
}

export async function makePackaging({THREE,studio,hero,geos,markImage,shot}){
 const {width:w,height:h,wall:t,wallTop:z,foamTop:f,innerW:iw,innerH:ih,wellW:ww,wellH:wh}=fit;
 const closed=shot==='package-closed',covered=shot==='package-covered';
 const art=closed?null:await loadArtwork();
 const rig=new THREE.Group();studio.add(rig);
 const owned=[],materials=[];
 const keep=(...items)=>{for(const item of items)(item.isMaterial?materials:owned).push(item);return items[0]};
 const noiseCanvas=document.createElement('canvas');noiseCanvas.width=noiseCanvas.height=128;
 const nc=noiseCanvas.getContext('2d'),data=nc.createImageData(128,128);
 let seed=241;for(let i=0;i<data.data.length;i+=4){seed=(1664525*seed+1013904223)>>>0;const value=120+(seed>>>27);data.data[i]=data.data[i+1]=data.data[i+2]=value;data.data[i+3]=255}nc.putImageData(data,0,0);
 const grain=keep(new THREE.CanvasTexture(noiseCanvas));grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.repeat.set(12,8);
 const paper=keep(new THREE.MeshStandardMaterial({color:'#1a2137',roughness:.88,metalness:0,bumpMap:grain,bumpScale:.09}));
 const foam=keep(new THREE.MeshStandardMaterial({color:'#2b2c31',roughness:.97,bumpMap:grain,bumpScale:.18}));
 const add=(parent,geometry,material,x=0,y=0,zz=0,shadow=true)=>{const mesh=new THREE.Mesh(keep(geometry),material);mesh.position.set(x,y,zz);mesh.castShadow=shadow;mesh.receiveShadow=true;parent.add(mesh);return mesh};
 const board=(parent,width,height,depth,x,y,zz,mat)=>add(parent,new THREE.BoxGeometry(width,height,depth),mat,x,y,zz);
 const rounded=(width,height,radius)=>{const s=new THREE.Shape(),a=width/2,b=height/2;s.moveTo(-a+radius,-b);s.lineTo(a-radius,-b);s.absarc(a-radius,-b+radius,radius,-Math.PI/2,0,false);s.lineTo(a,b-radius);s.absarc(a-radius,b-radius,radius,0,Math.PI/2,false);s.lineTo(-a+radius,b);s.absarc(-a+radius,b-radius,radius,Math.PI/2,Math.PI,false);s.lineTo(-a,-b+radius);s.absarc(-a+radius,-b+radius,radius,Math.PI,1.5*Math.PI,false);return s};
 // A rectangular cavity with an optional semicircular finger scoop on its rear edge only.
 const cavity=(Type,x0,y0,x1,y1,notch)=>{const p=new Type(),cx=(x0+x1)/2;p.moveTo(x0,y0);p.lineTo(x1,y0);p.lineTo(x1,y1);if(notch){p.lineTo(cx+notch,y1);p.absarc(cx,y1,notch,0,Math.PI,false)}p.lineTo(x0,y1);p.closePath();return p};
 // The original mark's luminance as a height map: blind relief, no pigment or foil.
 const img=await markImage;
 const relief=(aspect,scale)=>{
  const mask=document.createElement('canvas');mask.width=1024;mask.height=Math.round(1024/aspect);const mx=mask.getContext('2d',{willReadFrequently:true});
  mx.fillStyle='black';mx.fillRect(0,0,mask.width,mask.height);
  const lw=mask.width*scale,lh=lw*img.naturalHeight/img.naturalWidth;mx.drawImage(img,(mask.width-lw)/2,(mask.height-lh)/2,lw,lh);
  const px=mx.getImageData(0,0,mask.width,mask.height);
  for(let i=0;i<px.data.length;i+=4){const a=px.data[i+3]/255,l=Math.max(px.data[i],px.data[i+1],px.data[i+2]);const v=255-Math.round(235*a*Math.min(1,l/150));px.data[i]=px.data[i+1]=px.data[i+2]=v;px.data[i+3]=255}
  mx.putImageData(px,0,0);return keep(new THREE.CanvasTexture(mask));
 };
 const blind=(base,aspect,scale,depth)=>{const mat=keep(base.clone());mat.bumpMap=relief(aspect,scale);mat.bumpScale=depth;return mat};

 // Rigid base: floor and four wrapped walls.
 board(rig,w,h,t,0,0,t/2,paper);
 for(const sign of [-1,1]){board(rig,w,t,z-t,0,sign*(h-t)/2,(z+t)/2,paper);board(rig,t,ih,z-t,sign*(w-t)/2,0,(z+t)/2,paper)}
 // Foam: a solid floor under the tiles, then two wells cut through. Finger notches on the rear edge only.
 board(rig,iw,ih,fit.foamFloor,0,0,t+fit.foamFloor/2,foam);
 const centers=[-(ww+fit.divider)/2,(ww+fit.divider)/2],wellY=-ih/2+fit.frontMargin+wh/2;
 const slab=new THREE.Shape();slab.moveTo(-iw/2,-ih/2);slab.lineTo(iw/2,-ih/2);slab.lineTo(iw/2,ih/2);slab.lineTo(-iw/2,ih/2);slab.closePath();
 for(const x of centers)slab.holes.push(cavity(THREE.Path,x-ww/2,wellY-wh/2,x+ww/2,wellY+wh/2,fit.notchRadius));
 add(rig,new THREE.ExtrudeGeometry(slab,{depth:fit.wellDepth,bevelEnabled:false,curveSegments:20}),foam,0,0,t+fit.foamFloor);

 // Book-style lid hinged on the rear long edge, with a magnetic front flap.
 const lid=new THREE.Group();lid.position.set(0,h/2,z);rig.add(lid);lid.rotation.x=closed?0:-Math.PI*.57;
 await document.fonts.load('italic 40px "Cormorant Garamond"').catch(()=>{});
 const printCanvas=document.createElement('canvas');printCanvas.width=1024;printCanvas.height=Math.round(1024*h/w);
 const pc=printCanvas.getContext('2d');pc.fillStyle='#1a2137';pc.fillRect(0,0,printCanvas.width,printCanvas.height);
 pc.save();pc.translate(printCanvas.width/2,printCanvas.height/2);pc.rotate(Math.PI);pc.textAlign='center';pc.textBaseline='middle';pc.fillStyle='#f5eddf';pc.font='italic 40px "Cormorant Garamond", Georgia, serif';pc.fillText('One Table. Three Others.',0,0);pc.restore();
 const printMap=keep(new THREE.CanvasTexture(printCanvas));printMap.colorSpace=THREE.SRGBColorSpace;
 const printedLid=keep(paper.clone());printedLid.color.set('#ffffff');printedLid.map=printMap;printedLid.bumpMap=null;
 board(lid,w,h,fit.lidThickness,0,-h/2,fit.lidThickness/2,[paper,paper,paper,paper,blind(paper,w/h,.2,.65),printedLid]);
 board(lid,w,fit.lidThickness,fit.flap,0,-h-fit.lidThickness/2,fit.lidThickness-fit.flap/2,paper);

 if(!closed){
  const base=hero.layers,shellMats=base.map(l=>l.children[0].material);
  const mapCache=new Map();
  // Low-resolution original SVG maps are sufficient at package scale; the macro renderer keeps the true recessed meshes.
  async function paint(name){
   if(!name)return shellMats[0][2];
   if(mapCache.has(name))return mapCache.get(name);
   const c=await printFace(art[name],192);
   const map=keep(new THREE.CanvasTexture(c));map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
   const mat=keep(shellMats[0][2].clone());mat.color.set('#ffffff');mat.map=map;mapCache.set(name,mat);return mat;
  }
  // Only the two top packs show their faces, so only those are painted.
  const shown=covered?[]:[packManifest.leftTop,packManifest.rightTop];
  await Promise.all([...new Set(shown.flat())].map(paint));
  const film=keep(new THREE.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.09,roughness:.12,metalness:0,depthWrite:false,clearcoat:1,clearcoatRoughness:.08}));
  const bronze=base[2].children[1];
  const lists=[[packManifest.leftUnder,packManifest.leftTop],[packManifest.rightUnder,packManifest.rightTop]];
  for(let well=0;well<2;well++)for(let layer=0;layer<2;layer++){
   const pack=new THREE.Group();pack.position.set(centers[well],wellY,t+fit.foamFloor+fit.packHeight*layer);pack.visible=!covered;rig.add(pack);
   const list=lists[well][layer],faces=layer===1;
   const matrix=new THREE.Matrix4(),upright=new THREE.Quaternion(),scale=new THREE.Vector3(1,1,1);
   // Reading order: left to right, rear row first, so the art reads upright to the person at the front.
   const positions=list.map((name,i)=>({name:faces?name:null,p:new THREE.Vector3((i%fit.cols-(fit.cols-1)/2)*fit.tileW,((fit.rows-1)/2-Math.floor(i/fit.cols))*fit.tileH,fit.packHeight/2)}));
   const buckets=new Map();for(const item of positions){if(!buckets.has(item.name))buckets.set(item.name,[]);buckets.get(item.name).push(item)}
   const instances=(geo,mat,items,shadow=true)=>{const mesh=new THREE.InstancedMesh(geo,mat,items.length);items.forEach((item,i)=>{matrix.compose(item.p,upright,scale);mesh.setMatrixAt(i,matrix)});mesh.castShadow=shadow;mesh.receiveShadow=true;pack.add(mesh)};
   // All 160 tiles use the approved three-layer exterior geometry.
   for(const [name,items] of buckets)instances(geos[0],[shellMats[0][0],shellMats[0][1],mapCache.get(name)||shellMats[0][2]],items);
   instances(geos[1],shellMats[1],positions);instances(geos[2],shellMats[2],positions,false);
   instances(bronze.geometry,bronze.material,positions,false);
   if(faces)add(pack,new THREE.BoxGeometry(fit.packW,fit.packH,fit.packHeight),film,0,0,fit.packHeight/2,false);
  }
 }

 if(covered){
  const tw=fit.trayW,th=fit.trayH,td=fit.trayDepth,floor=fit.trayFloor,body=td-floor;
  const tray=new THREE.Group();tray.position.set(-tw/2,-th/2,f);rig.add(tray);
  board(tray,tw,th,floor,tw/2,th/2,floor/2,paper);
  const wells=[trayWells.sleeve,trayWells.dice,trayWells.dealer,...trayWells.rods];
  const outline=new THREE.Shape();outline.moveTo(0,0);outline.lineTo(tw,0);outline.lineTo(tw,th);outline.lineTo(0,th);outline.closePath();
  for(const v of wells)outline.holes.push(cavity(THREE.Path,v.x,v.y,v.x+v.w,v.y+v.h,v.notch));
  add(tray,new THREE.ExtrudeGeometry(outline,{depth:body,bevelEnabled:false,curveSegments:16}),foam,0,0,floor);
  // Each well's foam floor sits at its own depth below the tray top.
  for(const v of wells)if(body-v.depth>0)add(tray,new THREE.ExtrudeGeometry(cavity(THREE.Shape,v.x,v.y,v.x+v.w,v.y+v.h,v.notch),{depth:body-v.depth,bevelEnabled:false,curveSegments:16}),foam,0,0,floor);
  const seat=v=>td-v.depth,mid=v=>[v.x+v.w/2,v.y+v.h/2];
  const cloth=keep(new THREE.MeshStandardMaterial({color:'#1a2137',roughness:.96,bumpMap:grain,bumpScale:.22}));
  // Two navy plastic shufflers, with the guide sleeve resting on them.
  const plastic=keep(new THREE.MeshPhysicalMaterial({color:'#1b2440',roughness:.42,clearcoat:.25,clearcoatRoughness:.4}));
  const [sx,sy]=mid(trayWells.sleeve),sz=seat(trayWells.sleeve);
  for(let i=0;i<2;i++)add(tray,new THREE.ExtrudeGeometry(rounded(177.8,127,4),{depth:2.5,bevelEnabled:false}),plastic,sx,sy,sz+2.5*i);
  board(tray,184,133,5,sx,sy,sz+7.5,[paper,paper,paper,paper,blind(paper,184/133,.2,-.5),paper]);
  // Small drawstring pouch with the two dice set beside it.
  const [dx,dy]=mid(trayWells.dice),dz=seat(trayWells.dice);
  const pg=new THREE.SphereGeometry(1,48,32),pa=pg.attributes.position;
  for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),zz=pa.getZ(i),gather=Math.max(0,(y-.45)/.55),fold=1+.035*Math.cos(12*Math.atan2(zz,x))*(.5+gather);pa.setXYZ(i,x*fold*(1-.38*gather),y,zz*fold*(1-.25*gather))}
  pg.computeVertexNormals();
  add(tray,pg,cloth,dx,dy+17,dz+8).scale.set(27,27,8);
  const pips=[[],[[.5,.5]],[[.28,.28],[.72,.72]],[[.28,.28],[.5,.5],[.72,.72]],[[.28,.28],[.72,.28],[.28,.72],[.72,.72]],[[.28,.28],[.72,.28],[.5,.5],[.28,.72],[.72,.72]],[[.28,.25],[.72,.25],[.28,.5],[.72,.5],[.28,.75],[.72,.75]]];
  const dieFace=count=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#1a2137';x.fillRect(0,0,128,128);x.fillStyle='#b9805c';for(const [u,v] of pips[count]){x.beginPath();x.arc(u*128,v*128,11,0,2*Math.PI);x.fill()}const map=keep(new THREE.CanvasTexture(c));map.colorSpace=THREE.SRGBColorSpace;return keep(new THREE.MeshPhysicalMaterial({map,roughness:.3,clearcoat:.5,clearcoatRoughness:.25}))};
  const dieFaces=[3,4,2,5,6,1].map(dieFace);
  [[-12,-28,.3],[11,-25,-.5]].forEach(([ox,oy,turn])=>{board(tray,16,16,16,dx+ox,dy+oy,dz+8,dieFaces).rotation.z=turn});
  // Four bone silicone rods, each in its own channel.
  const silicone=keep(new THREE.MeshStandardMaterial({color:'#e6dccb',roughness:.62}));
  for(const v of trayWells.rods){const [rx,ry]=mid(v);add(tray,new THREE.CapsuleGeometry(3,rodLength-6,8,20),silicone,rx,ry,seat(v)+3).rotation.z=Math.PI/2}
  // Bronze-finished stainless dealer tile with the mark engraved into its face.
  const steel=keep(new THREE.MeshStandardMaterial({color:'#b47d50',metalness:.92,roughness:.3}));
  const [kx,ky]=mid(trayWells.dealer);
  const dealer=add(tray,new THREE.ExtrudeGeometry(rounded(fit.tileW,fit.tileH,2),{depth:4.4,bevelEnabled:true,bevelThickness:.3,bevelSize:.3,bevelSegments:3}),steel,kx,ky,seat(trayWells.dealer)+.3);
  const engraved=blind(steel,fit.tileW/fit.tileH,.62,.5);engraved.roughness=.36;
  add(tray,new THREE.PlaneGeometry(fit.tileW-1.2,fit.tileH-1.2),engraved,kx,ky,dealer.position.z+4.72,false);
  // Fabric lift tabs on both short ends.
  for(const x of [5,tw-5])board(tray,10,26,.8,x,th/2,td+.4,cloth);
  // The flat zip pouch rides on top of the tray in the box. It is set beside the box here so the tray stays visible.
  const leather=keep(new THREE.MeshStandardMaterial({color:'#1a2137',roughness:.7,bumpMap:grain,bumpScale:.3}));
  const zip=new THREE.Group();zip.position.set(-30,-h/2-135,0);zip.rotation.z=.1;rig.add(zip);
  add(zip,new THREE.ExtrudeGeometry(rounded(360,195,10),{depth:6,bevelEnabled:true,bevelThickness:1,bevelSize:1,bevelSegments:4}),leather,0,0,1);
  add(zip,new THREE.PlaneGeometry(200,108),blind(leather,200/108,.2,-.6),0,-8,8.05,false);
  const brass=keep(new THREE.MeshStandardMaterial({color:'#b47d50',metalness:.85,roughness:.34}));
  board(zip,330,3,.8,0,82,8.3,brass);board(zip,14,7,2.2,150,82,9,brass);
 }
 return {rig,closed,fit,dispose:()=>{owned.forEach(x=>x.dispose());materials.forEach(x=>x.dispose())}};
}
