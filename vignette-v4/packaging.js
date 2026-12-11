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
 sleeve:{x:34,y:zoneMid-68.5,w:188,h:137,depth:16,notch:9},
 dice:{x:246,y:zoneMid-47.5,w:80,h:95,depth:22,notch:0},
 dealer:{x:346,y:zoneMid-17.25,w:25,h:34.5,depth:6,notch:6},
 rods:rodWells
};

// Tiles spilled on the mat in front of the standing tile pouch, toward the camera: a seeded stream, denser near the pouch, none overlapping except a few resting on another.
function spill(names){
 let seed=7;const rnd=()=>(seed=(1664525*seed+1013904223)>>>0)/4294967296;
 const placed=[],out=[];
 for(const name of names){
  for(let tries=0;tries<60;tries++){
   const t=Math.pow(rnd(),.8),x=130-t*260+(rnd()-.5)*(40+t*170),y=30-t*230+(rnd()-.5)*(30+t*80),turn=rnd()*Math.PI*2;
   const near=placed.filter(p=>Math.hypot(p[0]-x,p[1]-y)<34);
   const stack=near.length===1&&near[0][2]===0&&rnd()<.6&&Math.hypot(near[0][0]-x,near[0][1]-y)<10;
   if(near.length&&!stack)continue;
   const z=stack?fit.tileT:0;placed.push([x,y,z]);out.push([name,x,y,z,turn,rnd()<.22]);break;
  }
 }
 return out;
}

// Where each shot puts the pieces, in millimetres on the surface: x to the right, y away from the camera, [x, y, z, turn].
// The first three are the original fit studies; the rest are the owner's photographic set (2026-12-08).
export function poses(shot){
 const h=fit.height,open=-Math.PI*.57,back=-(Math.PI+Math.asin(fit.wallTop/h));
 const tiles=['1Dot','RedDragon','EastWind','7Bam','Joker1','3Crak','Flower2','9Dot','GreenDragon','SoapDragon','5Bam','2Crak','NorthWind','Joker5','8Dot','4Crak','6Dot','WestWind','Flower5','9Crak','3Bam','1Crak'];
 const pose={
  'package-closed':{box:[0,0,0],lid:0},
  'package-open':{box:[0,0,0],lid:open,packs:'box'},
  'package-covered':{box:[0,0,0],lid:open,packs:'hidden',tray:{in:'box',at:[0,0,fit.foamTop],full:true},out:{zip:[-30,-h/2-135,0,.1]}},
  // A: the closed box from low on its front corner, two dice in the foreground.
  'package-hero':{box:[0,0,0,0],lid:0,out:{dice:[[5,70,-160,0,.5],[2,108,-142,0,-.25]]}},
  // B: every piece laid out square from above, the box open with its lid folded back flat.
  'package-knolling':{box:[-395,62,0],lid:back,packs:'laid',laid:[[-505,-238],[-297,-238],[-89,-238],[119,-238]],
   tray:{at:[42,190],full:false},
   out:{bagFlat:[461,108,29],shufflers:[[341,-72,0,0,0],[335,-208,0,0,3],[338,-211,2.5,0,2],[341,-214,5,0,1,'back']],sleeve:[538,-74],guides:[[538,-30,5,0]],rods:[[538,-210],[538,-230],[538,-250],[538,-270]],
    pouch:[-110,23],dice:[[5,-52,23],[2,-24,23]],dealer:[12,23]}},
  // C: lid up, the tray lifted out beside the box, the dice pouch and dice set out in front.
  'package-unboxing':{box:[-130,60,0,.04],lid:open,packs:'box',tray:{at:[235,-165,0,-.18],full:true},
   out:{pouch:[0,-235,0,.4],dice:[[5,52,-268,0,.3],[2,82,-246,0,-.4]]}},
  // Unboxing film (owner, 2026-12-10): everything packed in the closed box, then every piece laid out. Same box spot as the flat lay so the box never slides.
  'package-film-start':{box:[-395,62,0],lid:0,packs:'box',painted:'all',tray:{in:'box',at:[0,0,fit.foamTop],full:true,guide:true},zipIn:true},
  'package-film-end':{box:[-395,62,0],lid:back,packs:'laid',laid:[[-505,-238],[-297,-238],[-89,-238],[119,-238]],
   tray:{at:[42,190],full:false},
   out:{zip:[461,108,0,0],shufflers:[[341,-72,0,0,0],[335,-208,0,0,3],[338,-211,2.5,0,2],[341,-214,5,0,1,'back']],sleeve:[538,-74],guides:[[538,-30,5,0]],rods:[[538,-210],[538,-230],[538,-250],[538,-270]],
    pouch:[-110,23],dice:[[5,-52,23],[2,-24,23]],dealer:[12,23]}},
  // Phones: the same pieces in a 3:4 portrait lay. Rows: box and tile pouch, the four packs, then the tray and the small pieces.
  'package-film-end-tall':{box:[-205,250,0],lid:back,packs:'laid',laid:[[-288,-50],[-96,-50],[96,-50],[288,-50]],
   tray:{at:[-185,-330],full:false},
   out:{zip:[215,470,0,0],shufflers:[[150,-300,0,0,0],[150,-470,0,0,3],[153,-473,2.5,0,2],[156,-476,5,0,1,'back']],sleeve:[355,-330],guides:[[355,-286,5,0]],rods:[[-310,-520],[-310,-540],[-310,-560],[-310,-580]],
    pouch:[-140,-540],dice:[[5,-70,-525,0,.3],[2,-42,-552,0,-.4]],dealer:[0,-540]}},
  // D: close on the dice pouch, the two dice and the bronze dealer tile.
  'package-detail':{lid:0,out:{pouch:[18,48,0,0,'stand'],dice:[[5,-28,6,0,.35],[2,-2,-8,0,-.3]],dealers:[['front',-15,-62,0,.22],['back',14,-56,0,-.28]]}},
  // E: the tile pouch standing on its gusset base, tiles spilled out in front of it across the mat, a few face down.
  'package-pour':{lid:0,out:{bag:[-20,115,0,.14]},loose:spill(tiles)}
 }[shot];
 if(!pose)throw Error('Unknown packaging shot '+shot);
 return pose;
}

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
 const {RoundedBoxGeometry}=await import('three/addons/geometries/RoundedBoxGeometry.js');
 const {width:w,height:h,wall:t,wallTop:z,foamTop:f,innerW:iw,innerH:ih,wellW:ww,wellH:wh}=fit;
 const pose=poses(shot),closed=pose.lid===0;
 const art=pose.packs==='box'||pose.packs==='laid'||pose.loose?await loadArtwork():null;
 const rig=new THREE.Group();studio.add(rig);
 // The box and its lid, placed by the pose; the detail shots leave it out.
 const box=new THREE.Group();box.name='box';if(pose.box){box.position.set(...pose.box.slice(0,3));box.rotation.z=pose.box[3]||0;rig.add(box)}
 const owned=[],materials=[];
 const keep=(...items)=>{for(const item of items)(item.isMaterial?materials:owned).push(item);return items[0]};
 const noiseCanvas=document.createElement('canvas');noiseCanvas.width=noiseCanvas.height=128;
 const nc=noiseCanvas.getContext('2d'),data=nc.createImageData(128,128);
 let seed=241;for(let i=0;i<data.data.length;i+=4){seed=(1664525*seed+1013904223)>>>0;const value=120+(seed>>>27);data.data[i]=data.data[i+1]=data.data[i+2]=value;data.data[i+3]=255}nc.putImageData(data,0,0);
 const grain=keep(new THREE.CanvasTexture(noiseCanvas));grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.repeat.set(12,8);
 const paper=keep(new THREE.MeshStandardMaterial({name:'softtouch',color:'#1a2137',roughness:.88,metalness:0,bumpMap:grain,bumpScale:.09}));
 const foam=keep(new THREE.MeshStandardMaterial({name:'foam',color:'#2b2c31',roughness:.97,bumpMap:grain,bumpScale:.18}));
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
 // Engraved text as a height map, for the back of the dealer tile.
 const textRelief=(aspect,word)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512/aspect);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.save();x.translate(c.width/2,c.height/2);x.fillStyle='#141414';x.font='500 84px Jost, Arial, sans-serif';x.textAlign='center';x.textBaseline='middle';x.letterSpacing='10px';x.fillText(word,0,4);x.restore();return keep(new THREE.CanvasTexture(c))};
 const blind=(base,aspect,scale,depth)=>{const mat=keep(base.clone());mat.bumpMap=relief(aspect,scale);mat.bumpScale=depth;return mat};

 // Rigid base: floor and four wrapped walls.
 board(box,w,h,t,0,0,t/2,paper);
 for(const sign of [-1,1]){board(box,w,t,z-t,0,sign*(h-t)/2,(z+t)/2,paper);board(box,t,ih,z-t,sign*(w-t)/2,0,(z+t)/2,paper)}
 // Foam: a solid floor under the tiles, then two wells cut through. Finger notches on the rear edge only.
 board(box,iw,ih,fit.foamFloor,0,0,t+fit.foamFloor/2,foam);
 const centers=[-(ww+fit.divider)/2,(ww+fit.divider)/2],wellY=-ih/2+fit.frontMargin+wh/2;
 const slab=new THREE.Shape();slab.moveTo(-iw/2,-ih/2);slab.lineTo(iw/2,-ih/2);slab.lineTo(iw/2,ih/2);slab.lineTo(-iw/2,ih/2);slab.closePath();
 for(const x of centers)slab.holes.push(cavity(THREE.Path,x-ww/2,wellY-wh/2,x+ww/2,wellY+wh/2,fit.notchRadius));
 add(box,new THREE.ExtrudeGeometry(slab,{depth:fit.wellDepth,bevelEnabled:false,curveSegments:20}),foam,0,0,t+fit.foamFloor);

 // Book-style lid hinged on the rear long edge, with a magnetic front flap.
 const lid=new THREE.Group();lid.name='lid';lid.position.set(0,h/2,z);box.add(lid);lid.rotation.x=pose.lid;
 await document.fonts.load('italic 40px "Cormorant Garamond"').catch(()=>{});
 const printCanvas=document.createElement('canvas');printCanvas.width=1024;printCanvas.height=Math.round(1024*h/w);
 const pc=printCanvas.getContext('2d');pc.fillStyle='#1a2137';pc.fillRect(0,0,printCanvas.width,printCanvas.height);
 pc.save();pc.translate(printCanvas.width/2,printCanvas.height/2);pc.rotate(Math.PI);pc.textAlign='center';pc.textBaseline='middle';pc.fillStyle='#f5eddf';pc.font='italic 40px "Cormorant Garamond", Georgia, serif';pc.fillText('One Table. Three Others.',0,0);pc.restore();
 const printMap=keep(new THREE.CanvasTexture(printCanvas));printMap.colorSpace=THREE.SRGBColorSpace;
 const printedLid=keep(paper.clone());printedLid.color.set('#ffffff');printedLid.map=printMap;printedLid.bumpMap=null;
 board(lid,w,h,fit.lidThickness,0,-h/2,fit.lidThickness/2,[paper,paper,paper,paper,blind(paper,w/h,.2,.65),printedLid]);
 board(lid,w,fit.lidThickness,fit.flap,0,-h-fit.lidThickness/2,fit.lidThickness-fit.flap/2,paper);

 // Shared finishes for the accessories.
 const cloth=keep(new THREE.MeshStandardMaterial({color:'#1a2137',roughness:.96,bumpMap:grain,bumpScale:.22}));
 const plastic=keep(new THREE.MeshPhysicalMaterial({color:'#1b2440',roughness:.42,clearcoat:.25,clearcoatRoughness:.4}));
 const silicone=keep(new THREE.MeshStandardMaterial({name:'silicone',color:'#e6dccb',roughness:.62}));
 const steel=keep(new THREE.MeshStandardMaterial({name:'steel',color:'#b47d50',metalness:.92,roughness:.3}));
 // Navy tweed for the tile bag: the 6 mm herringbone of docs/packaging/patterns/herringbone.svg in navy yarns, with a few light and bronze flecks. One texture repeat is 48 mm.
 const tweedCanvas=document.createElement('canvas');tweedCanvas.width=tweedCanvas.height=512;
 {const x=tweedCanvas.getContext('2d'),m=64;x.fillStyle='#141b30';x.fillRect(0,0,512,512);
  // Herringbone: columns of short diagonal ribs, the slant reversing from one column to the next.
  x.lineWidth=6;x.lineCap='butt';for(let i=0;i<8;i++){x.save();x.beginPath();x.rect(i*m,0,m,512);x.clip();const k=i%2?1:-1;for(let j=-3;j<23;j++){x.strokeStyle=j%2?'#3a4876':'#26315a';x.beginPath();x.moveTo(i*m,j*m/2.5);x.lineTo(i*m+m,j*m/2.5+k*m*.9);x.stroke()}x.restore()}
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let k=0;k<900;k++){x.fillStyle=k%9?'rgba(205,196,174,.34)':'rgba(170,112,72,.45)';x.fillRect(rnd()*512,rnd()*512,1+rnd()*3,1+rnd()*1.5)}}
 const tweedMap=keep(new THREE.CanvasTexture(tweedCanvas));tweedMap.colorSpace=THREE.SRGBColorSpace;tweedMap.wrapS=tweedMap.wrapT=THREE.RepeatWrapping;tweedMap.anisotropy=8;
 const tweed=keep(new THREE.MeshStandardMaterial({name:'tweed',color:'#ffffff',map:tweedMap,roughness:.94,bumpMap:tweedMap,bumpScale:.5}));
 const tan=keep(new THREE.MeshStandardMaterial({name:'leather',color:'#9c6a43',roughness:.62,bumpMap:grain,bumpScale:.12}));
 // Forest green velvet and copper-colour cord for the dice pouch (premium-spec line 9).
 const velvet=keep(new THREE.MeshPhysicalMaterial({name:'velvet',color:'#20372a',roughness:.82,sheen:1,sheenColor:'#6f9a7e',sheenRoughness:.42,side:THREE.DoubleSide,bumpMap:grain,bumpScale:.08}));
 const cord=keep(new THREE.MeshStandardMaterial({name:'cord',color:'#a8693f',roughness:.72,bumpMap:grain,bumpScale:.25}));
 const brass=keep(new THREE.MeshStandardMaterial({color:'#b47d50',metalness:.85,roughness:.34}));
 // Each piece is built standing on z=0 about its own centre, then set where the pose puts it.
 const set=(item,parent,[x,y,zz=0,turn=0])=>{item.position.set(x,y,zz);item.rotation.z=turn;parent.add(item);return item};
 const group=()=>new THREE.Group();
 // Printed faces from the proofs in docs/packaging (tools/render-gathering/print_textures.js).
 const loadMap=async src=>{const im=new Image();im.src=new URL(src,document.baseURI).href;await im.decode();const t=keep(new THREE.Texture(im));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t};
 const [shufflerMap,guideMap]=await Promise.all([loadMap('renders/shuffler-print.webp'),loadMap('renders/guide-card.webp')]);
 const shufflerInk=keep(new THREE.MeshPhysicalMaterial({name:'shuffler',map:shufflerMap,roughness:.42,clearcoat:.25,clearcoatRoughness:.4}));
 const cardEdge=keep(new THREE.MeshStandardMaterial({name:'card',color:'#f7f1e6',roughness:.85}));
 const cardInk=keep(new THREE.MeshStandardMaterial({name:'card',map:guideMap,roughness:.8}));
 // A flat face over a shape, its UVs spread over the whole card, or over one cell of the 2 × 4 shuffler atlas [column, row].
 const face=(shape,w,h,cell)=>{const g=new THREE.ShapeGeometry(shape,16),uv=g.attributes.uv,p=g.attributes.position;
  for(let i=0;i<uv.count;i++){let u=(p.getX(i)+w/2)/w,v=(p.getY(i)+h/2)/h;if(cell){u=(cell[0]+u)/2;v=1-(cell[1]+1)/4+v/4}uv.setXY(i,u,v)}return g};
 // Navy shuffler, 7 × 5 in with 12 mm corners and a 150 × 6 mm slot 14 mm from the top edge. seat 0 to 3 is E, S, W, N.
 const shuffler=(seat=0)=>{const g=group(),s=rounded(177.8,127,12),y=63.5-14,hw=75,r=3,slot=new THREE.Path();
  slot.moveTo(-hw+r,y-r);slot.lineTo(hw-r,y-r);slot.absarc(hw-r,y,r,-Math.PI/2,Math.PI/2,false);slot.lineTo(-hw+r,y+r);slot.absarc(-hw+r,y,r,Math.PI/2,Math.PI*1.5,false);s.holes.push(slot);
  add(g,new THREE.ExtrudeGeometry(s,{depth:2.5,bevelEnabled:false,curveSegments:16}),plastic);
  add(g,face(s,177.8,127,[0,seat]),shufflerInk,0,0,2.52,false);
  add(g,face(s,177.8,127,[1,seat]),shufflerInk,0,0,-.02,false).rotation.y=Math.PI;return g};
 // Ivory tile key card, 7 × 5 in on 0.4 mm board.
 const guide=()=>{const g=group(),s=rounded(177.8,127,3);add(g,new THREE.ExtrudeGeometry(s,{depth:.4,bevelEnabled:false}),cardEdge);add(g,face(s,177.8,127),cardInk,0,0,.42,false);return g};
 // Lays a shuffler from a pose entry [x, y, z, turn, seat, 'back'], printed back up when asked.
 const placeShuffler=(parent,[x,y,zz=0,turn=0,seat=0,side])=>{const item=set(shuffler(seat),parent,[x,y,zz,turn]);if(side==='back'){item.rotation.y=Math.PI;item.position.z+=2.5}return item};
 const sleeve=()=>{const g=group();board(g,184,133,5,0,0,2.5,[paper,paper,paper,paper,blind(paper,184/133,.2,-.5),paper]);return g};
 // Drawstring dice pouch, 70 x 90 mm flat: a soft body on a flat base, gathered at the neck by a cord loop with two knotted tails.
 // Standing it is about 60 mm tall; lying (in the tray, or laid out) it is pressed to about a third of its depth.
 const pouch=(standing=false)=>{
  const g=group(),body=group();g.add(body);
  const profile=[[0,0],[9,.5],[15,1.8],[19,3.8],[21.4,7],[22.6,14],[22,23],[18.6,32],[12,40],[7.2,45.5],[6.4,47.5],[8,50.5],[11.5,55],[13.4,58.5],[13,60.2]].map(([r,h])=>new THREE.Vector2(r,h));
  const lg=new THREE.LatheGeometry(profile,72),pa=lg.attributes.position;
  for(let i=0;i<pa.count;i++){
   const x=pa.getX(i),h=pa.getY(i),zz=pa.getZ(i),r=Math.hypot(x,zz),th=Math.atan2(zz,x);if(r<.01)continue;
   const neck=Math.exp(-(((h-48)/7)**2))+Math.max(0,(h-48)/12),pleat=1+(.012+.2*neck)*Math.cos(9*th+.4)+.03*Math.cos(2*th+.7)*(1-neck);
   const lip=h>57?1.6*Math.sin(7*th):0;pa.setXYZ(i,x*pleat,h+lip,zz*pleat);
  }
  lg.rotateX(Math.PI/2);lg.computeVertexNormals();add(body,lg,velvet);
  const loop=add(body,new THREE.TorusGeometry(7.6,1.25,10,48),cord,0,0,47.2);loop.rotation.x=.08;
  for(const [a,drop] of [[.35,26],[.72,19]]){
   const c=Math.cos(a),sn=Math.sin(a),pts=[[7.6,47],[14,46],[21,40],[24.5,32],[25.2,drop]].map(([r,h],k)=>new THREE.Vector3(r*c-k*.6*sn,r*sn+k*.6*c,h));
   add(body,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,1.1,8),cord);
   const end=pts[pts.length-1];add(body,new THREE.SphereGeometry(2.3,16,12),cord,end.x,end.y,end.z-1.2).scale.set(1,1,1.35);
  }
  if(!standing){body.scale.set(1,.34,1);body.rotation.x=-Math.PI/2;body.position.set(0,-30,22.6*.34)}
  return g;
 };
 const pips=[[],[[.5,.5]],[[.28,.28],[.72,.72]],[[.28,.28],[.5,.5],[.72,.72]],[[.28,.28],[.72,.28],[.28,.72],[.72,.72]],[[.28,.28],[.72,.28],[.5,.5],[.28,.72],[.72,.72]],[[.28,.25],[.72,.25],[.28,.5],[.72,.5],[.28,.75],[.72,.75]]];
 const dieFace=count=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#1a2137';x.fillRect(0,0,128,128);x.fillStyle='#b9805c';for(const [u,v] of pips[count]){x.beginPath();x.arc(u*128,v*128,11,0,2*Math.PI);x.fill()}const map=keep(new THREE.CanvasTexture(c));map.colorSpace=THREE.SRGBColorSpace;return keep(new THREE.MeshStandardMaterial({map,roughness:.5}))};
 const dieFaces=[3,4,2,5,6,1].map(dieFace);
 // A die's top face is chosen by turning it about x. Faces [3,4,2,5,6,1] sit on +x,-x,+y,-y,+z,-z, so 6, 1, 2 and 5 can be on top.
 // Edges rounded at the tiles' 2 mm radius.
 const die=(top=6)=>{const g=group(),m=add(g,new RoundedBoxGeometry(16,16,16,4,2),dieFaces,0,0,8);m.rotation.x={6:0,1:Math.PI,2:Math.PI/2,5:-Math.PI/2}[top]??0;return g};
 const rodLength=152.4;
 const rod=()=>{const g=group();add(g,new THREE.CapsuleGeometry(3,rodLength-6,8,20),silicone,0,0,3).rotation.z=Math.PI/2;return g};
 // Bronze-finished stainless dealer tile with the mark engraved into its face.
 // Dealer tile: the mark on one face, DEALER on the other. side 'back' lays it DEALER up.
 const dealer=(side)=>{
  const g=group(),d=add(g,new THREE.ExtrudeGeometry(rounded(fit.tileW,fit.tileH,2),{depth:4.4,bevelEnabled:true,bevelThickness:.3,bevelSize:.3,bevelSegments:3}),steel,0,0,.3);
  const engraved=side==='back'?Object.assign(keep(steel.clone()),{bumpMap:textRelief(fit.tileW/fit.tileH,'DEALER'),bumpScale:.5}):blind(steel,fit.tileW/fit.tileH,.62,.5);engraved.roughness=.36;add(g,new THREE.PlaneGeometry(fit.tileW-1.2,fit.tileH-1.2),engraved,0,0,d.position.z+4.72,false);return g;
 };
 // Tile pouch in navy tweed with an antique copper zip and a tan leather pull. Folded flat it is 360 x 195 mm.
 const zipPouch=()=>{
  const g=group(),flat=add(g,new THREE.ExtrudeGeometry(rounded(360,195,10),{depth:6,bevelEnabled:true,bevelThickness:1,bevelSize:1,bevelSegments:4}),tweed,0,0,1);
  flat.geometry.attributes.uv.array.forEach((v,k,a)=>a[k]=v/48);
  // Zip on the top seam (drawings rev B, owner 2026-12-11): folded flat it runs along the top edge, not across the front panel; the pull hangs over it.
  board(g,330,2.2,4,0,98.3,4.5,brass);board(g,10,4,6,150,99,4.5,brass);board(g,12,26,2.2,150,86,8.9,tan);return g;
 };
 // Standing, filled: a 56 mm gusset base, about 360 mm wide and 165 mm tall, the sides closing to the zip.
 // Tan twill zip tape and pull, with OTTO embroidered on the pull (owner, 2026-12-08).
 const twillCanvas=document.createElement('canvas');twillCanvas.width=128;twillCanvas.height=512;{const x=twillCanvas.getContext('2d');x.fillStyle='#a77b52';x.fillRect(0,0,128,512);x.lineWidth=2;for(let i=-512;i<640;i+=6){x.strokeStyle=i%12?'#b8895d':'#93693f';x.beginPath();x.moveTo(i,0);x.lineTo(i+512,512);x.stroke()}
  x.save();x.translate(64,256);x.rotate(-Math.PI/2);x.font='600 64px Jost, Arial, sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=3;x.strokeStyle='#121a33';x.setLineDash([5,3]);x.strokeText('OTTO',0,0);x.fillStyle='#1a2137';x.fillText('OTTO',0,0);x.restore()}
 const twillMap=keep(new THREE.CanvasTexture(twillCanvas));twillMap.colorSpace=THREE.SRGBColorSpace;twillMap.anisotropy=8;
 const twill=keep(new THREE.MeshStandardMaterial({name:'twill',color:'#a77b52',roughness:.9,bumpMap:grain,bumpScale:.15}));
 const twillPull=keep(new THREE.MeshStandardMaterial({name:'twill',map:twillMap,roughness:.88,bumpMap:twillMap,bumpScale:.4}));
 // Standing tile pouch. lying: laid on its back for the flat lay, with the pull resting on the face.
 const standingPouch=(lying=false)=>{
  const g=group(),H=165,N=128,levels=[0,.5,2,4.5,8,12];for(let k=1;k<=40;k++)levels.push(12+(H-12)*k/40);
  const pos=[],uv=[],idx=[];
  levels.forEach(zz=>{
   const t=zz/H,inset=zz<12?8*(1-zz/12)**2:0,a=(350+10*t)/2-inset,b=(4+54*(1-t**1.9)+6*Math.sin(Math.PI*t)*(1-t))/2-inset,n=1.6+2.6*(1-t)**.5;
   const ring=[];for(let i=0;i<=N;i++){const th=Math.PI/2+2*Math.PI*i/N,c=Math.cos(th),sn=Math.sin(th);
    let x=a*Math.sign(c)*Math.abs(c)**(2/n),y=b*Math.sign(sn)*Math.abs(sn)**(2/n);
    y+=Math.sign(y)*(6*Math.sin(Math.PI*t)*(1-t)*(1-Math.abs(x/a)**6)+(.8*Math.sin(x*.045+1.3)*Math.sin(t*9)+.5*Math.sin(x*.11+t*14))*t*(1-t)*4);ring.push([x,y])}
   let len=0;ring.forEach(([x,y],i)=>{if(i)len+=Math.hypot(x-ring[i-1][0],y-ring[i-1][1]);pos.push(x,y,zz);uv.push(len/48,zz/48)});
  });
  const R=N+1;for(let l=0;l<levels.length-1;l++)for(let i=0;i<N;i++){const p=l*R+i,q=p+R;idx.push(p,p+1,q,p+1,q+1,q)}
  const sides=new THREE.BufferGeometry();sides.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));sides.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));sides.setIndex(idx);sides.computeVertexNormals();
  const nm=sides.attributes.normal;for(let l=0;l<levels.length;l++){const p=l*R,q=p+N;const v=new THREE.Vector3(nm.getX(p)+nm.getX(q),nm.getY(p)+nm.getY(q),nm.getZ(p)+nm.getZ(q)).normalize();nm.setXYZ(p,v.x,v.y,v.z);nm.setXYZ(q,v.x,v.y,v.z)}
  add(g,sides,tweed);
  const base=new THREE.ShapeGeometry(rounded(350-16,58-16,18));base.attributes.uv.array.forEach((v,k,a)=>a[k]=v/48);add(g,base,tweed,0,0,.05).rotation.x=Math.PI;
  board(g,338,12,1.4,0,0,H+.1,twill);const zip=add(g,new THREE.CylinderGeometry(1.4,1.4,336,10),brass,0,0,H+1.2);zip.rotation.z=Math.PI/2;
  board(g,8,6,5,158,0,H+1.8,brass);
  const pull=board(g,16,2.4,52,158,lying?-13.5:-11.5,H-27,[twill,twill,twillPull,twillPull,twill,twill]);pull.rotation.x=lying?-.1:-.29;if(!lying)pull.rotation.z=Math.PI;
  return g;
 };

 // Tiles: the approved three-layer exterior with a flat print of the approved SVG on the face.
 const base=hero.layers,shellMats=base.map(l=>l.children[0].material),bronze=base[2].children[1];
 const mapCache=new Map();
 // Low-resolution original SVG maps are sufficient at package scale; the macro renderer keeps the true recessed meshes.
 async function paint(name){
  if(!name)return shellMats[0][2];
  if(mapCache.has(name))return mapCache.get(name);
  const c=await printFace(art[name],192);
  const map=keep(new THREE.CanvasTexture(c));map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  const mat=keep(shellMats[0][2].clone());mat.color.set('#ffffff');mat.map=map;mapCache.set(name,mat);return mat;
 }
 // The tile geometry is the hero's and shared, so these meshes are not handed to keep() and never disposed here.
 const loose=(name,faceDown=false)=>{
  const g=group(),tile=group();tile.position.z=fit.tileT/2;if(faceDown)tile.rotation.y=Math.PI;g.add(tile);
  for(const [geo,mat,shadow] of [[geos[0],[shellMats[0][0],shellMats[0][1],mapCache.get(name)||shellMats[0][2]],true],[geos[1],shellMats[1],true],[geos[2],shellMats[2],false],[bronze.geometry,bronze.material,false]]){const m=new THREE.Mesh(geo,mat);m.castShadow=shadow;m.receiveShadow=true;tile.add(m)}
  return g;
 };
 const film=keep(new THREE.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.09,roughness:.12,metalness:0,depthWrite:false,clearcoat:1,clearcoatRoughness:.08}));
 // One shrink-wrapped pack of 40, tiles flat and face up, 8 across and 5 deep, standing on z=0.
 const pack=(list,faces)=>{
  const g=group(),matrix=new THREE.Matrix4(),upright=new THREE.Quaternion(),scale=new THREE.Vector3(1,1,1);
  // Reading order: left to right, rear row first, so the art reads upright to the person at the front.
  const positions=list.map((name,i)=>({name:faces?name:null,p:new THREE.Vector3((i%fit.cols-(fit.cols-1)/2)*fit.tileW,((fit.rows-1)/2-Math.floor(i/fit.cols))*fit.tileH,fit.packHeight/2)}));
  const buckets=new Map();for(const item of positions){if(!buckets.has(item.name))buckets.set(item.name,[]);buckets.get(item.name).push(item)}
  const instances=(geo,mat,items,shadow=true)=>{const mesh=new THREE.InstancedMesh(geo,mat,items.length);items.forEach((item,i)=>{matrix.compose(item.p,upright,scale);mesh.setMatrixAt(i,matrix)});mesh.castShadow=shadow;mesh.receiveShadow=true;g.add(mesh)};
  for(const [name,items] of buckets)instances(geos[0],[shellMats[0][0],shellMats[0][1],mapCache.get(name)||shellMats[0][2]],items);
  instances(geos[1],shellMats[1],positions);instances(geos[2],shellMats[2],positions,false);
  instances(bronze.geometry,bronze.material,positions,false);
  if(faces)add(g,new THREE.BoxGeometry(fit.packW,fit.packH,fit.packHeight),film,0,0,fit.packHeight/2,false);
  return g;
 };
 const lists=[[packManifest.leftUnder,packManifest.leftTop],[packManifest.rightUnder,packManifest.rightTop]];
 // In the box only the two top packs show their faces; laid out, all four do.
 const painted=pose.painted==='all'||pose.packs==='laid'?Object.values(packManifest):pose.packs==='box'?[packManifest.leftTop,packManifest.rightTop]:[];
 await Promise.all([...new Set([...painted.flat(),...(pose.loose||[]).map(t=>t[0])])].map(paint));
 if(pose.packs==='box'||pose.packs==='hidden')for(let well=0;well<2;well++)for(let layer=0;layer<2;layer++){
  const p=set(pack(lists[well][layer],pose.packs==='box'&&(layer===1||pose.painted==='all')),box,[centers[well],wellY,t+fit.foamFloor+fit.packHeight*layer]);p.visible=pose.packs==='box';p.name='pack-'+(well?'right':'left')+(layer?'Top':'Under');
 }
 if(pose.packs==='laid')[packManifest.leftTop,packManifest.leftUnder,packManifest.rightTop,packManifest.rightUnder].forEach((list,i)=>set(pack(list,true),rig,pose.laid[i]).name='pack-'+['leftTop','leftUnder','rightTop','rightUnder'][i]);

 // The lift-out tray: foam with fitted wells, and, when full, every accessory in its well.
 if(pose.tray){
  const tw=fit.trayW,th=fit.trayH,td=fit.trayDepth,floor=fit.trayFloor,body=td-floor;
  const holder=set(group(),pose.tray.in==='box'?box:rig,pose.tray.at);holder.name='tray';holder.rotation.x=pose.tray.tilt||0;
  const tray=group();tray.position.set(-tw/2,-th/2,0);holder.add(tray);
  board(tray,tw,th,floor,tw/2,th/2,floor/2,paper);
  const wells=[trayWells.sleeve,trayWells.dice,trayWells.dealer,...trayWells.rods];
  const outline=new THREE.Shape();outline.moveTo(0,0);outline.lineTo(tw,0);outline.lineTo(tw,th);outline.lineTo(0,th);outline.closePath();
  for(const v of wells)outline.holes.push(cavity(THREE.Path,v.x,v.y,v.x+v.w,v.y+v.h,v.notch));
  add(tray,new THREE.ExtrudeGeometry(outline,{depth:body,bevelEnabled:false,curveSegments:16}),foam,0,0,floor);
  // Each well's foam floor sits at its own depth below the tray top.
  for(const v of wells)if(body-v.depth>0)add(tray,new THREE.ExtrudeGeometry(cavity(THREE.Shape,v.x,v.y,v.x+v.w,v.y+v.h,v.notch),{depth:body-v.depth,bevelEnabled:false,curveSegments:16}),foam,0,0,floor);
  // Grosgrain lift tabs on both short ends, in the set's bronze (owner, 2026-12-10).
  const ribbon=keep(new THREE.MeshStandardMaterial({name:'ribbon',color:'#b47d50',roughness:.7,bumpMap:grain,bumpScale:.1}));
  for(const x of [5,tw-5])board(tray,10,26,.8,x,th/2,td+.4,ribbon);
  const seat=v=>td-v.depth,mid=v=>[v.x+v.w/2,v.y+v.h/2];
  const out=pose.out||{};
  if(pose.tray.full){
   const [sx,sy]=mid(trayWells.sleeve),sz=seat(trayWells.sleeve);
   // Four navy shufflers, East on top, with the guide sleeve resting on them.
   if(!out.shufflers)[3,2,1,0].forEach((seat,i)=>placeShuffler(tray,[sx,sy,sz+i*2.5,0,seat]).name='shuffler-'+seat);
   if(!out.sleeve)set(sleeve(),tray,[sx,sy,sz+10]).name='sleeve';
   if(pose.tray.guide)set(guide(),tray,[sx,sy,sz+10.5]).name='guide-0';  // the tile key cards, inside the sleeve
   const [dx,dy]=mid(trayWells.dice),dz=seat(trayWells.dice);
   // Small drawstring pouch with the two dice set beside it.
   if(!out.pouch)set(pouch(),tray,[dx,dy+17,dz]).name='pouch';
   if(!out.dice)[[-12,-28,.3],[11,-25,-.5]].forEach(([ox,oy,turn],i)=>set(die(6),tray,[dx+ox,dy+oy,dz,turn]).name='die-'+i);
   // Four bone silicone rods, each in its own channel.
   if(!out.rods)trayWells.rods.forEach((v,i)=>{const [rx,ry]=mid(v);set(rod(),tray,[rx,ry,seat(v)]).name='rod-'+i});
   const [kx,ky]=mid(trayWells.dealer);if(!out.dealer)set(dealer(),tray,[kx,ky,seat(trayWells.dealer)]).name='dealer';
  }
 }
 // Pieces the pose sets out on the surface, each at [x, y, z, turn] in millimetres.
 const out=pose.out||{};
 (out.shufflers||[]).forEach(at=>placeShuffler(rig,at).name='shuffler-'+(at[4]||0));
 if(out.sleeve)set(sleeve(),rig,out.sleeve).name='sleeve';
 (out.guides||[]).forEach((at,i)=>set(guide(),rig,at).name='guide-'+i);
 if(out.pouch)set(pouch(out.pouch[4]==='stand'),rig,out.pouch).name='pouch';
 (out.dice||[]).forEach(([top,...at],i)=>set(die(top),rig,at).name='die-'+i);
 (out.rods||[]).forEach((at,i)=>set(rod(),rig,at).name='rod-'+i);
 if(out.dealer)set(dealer(),rig,out.dealer).name='dealer';
 (out.dealers||[]).forEach(([side,...at])=>{set(dealer(side),rig,at).name='dealer-'+side});
 if(out.zip)set(zipPouch(),rig,out.zip).name='zip';
 if(pose.zipIn)set(zipPouch(),box,[0,0,f+fit.trayDepth]).name='zip';  // folded flat on the tray, under the lid
 if(out.bagFlat){const p=set(standingPouch(true),rig,out.bagFlat);p.rotation.x=-Math.PI/2}
 if(out.bag)set(standingPouch(),rig,out.bag);
 // Loose tiles: [name, x, y, z, turn, faceDown, tiltX].
 for(const [name,x,y,zz,turn,down,tilt] of pose.loose||[]){const g=set(loose(name,down),rig,[x,y,zz,turn]);if(tilt)g.rotation.x=tilt}
 return {rig,closed,fit,dispose:()=>{owned.forEach(x=>x.dispose());materials.forEach(x=>x.dispose())}};
}
