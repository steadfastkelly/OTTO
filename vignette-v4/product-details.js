import { makePackaging, packManifest, loadArtwork, fit } from './packaging.js';
// Walnut tabletop drawn in code, no photograph. One tile is 768 mm along the grain and 384 mm across it, so the box stills and the flat lay show the same table at the same scale.
const WALNUT={along:768,across:384,tone:'#78523a'};
// Flat lay of the set, in millimetres: canvas size, tile pitch, the least wood left around the grid and the camera's lean in radians (none: straight down) and the lens's vertical field of view in degrees.
// Faces for the flat lay and the table: a tile spans about 60 canvas px there, so 256 px faces still carry four texels per pixel at a quarter of the memory of 512.
const STILL_FACE=256;
// The owner's photographic set for the packaging (2026-12-08): camera, aim, focus point and f-stop for the Blender render, key light and surface.
// Felt is the mat's navy; paper is a warm seamless sweep. Walnut is the table the other stills share.
const FELT='#1b2442',PAPER='#d6c4a8';
const SET={
 // window: one window-sized light, low and to the side, for the Blender render only (render_still.py); the page's own lights are not used then.
 'package-hero':{camera:[360,-440,240],at:[10,-20,20],fov:32,focus:[204,-106,40],fstop:4,key:[-520,-180,380],window:[-1300,-200,700]},
 'package-knolling':{camera:[20,38,1900],up:[0,1,0],at:[20,38,0],fov:25,fstop:0,key:[-700,600,1100],surface:FELT,window:[-1500,600,900]},
 'package-unboxing':{camera:[360,-840,640],at:[100,-60,55],fov:34,focus:[150,-200,20],fstop:5.6,key:[-420,-260,700],window:[-1200,200,800]},
 'package-film-start':{camera:[-160,-840,640],at:[-395,-60,55],fov:34,fstop:0,key:[-420,-260,700],window:[-1200,200,800]},
 'package-film-end':{camera:[20,38,1900],up:[0,1,0],at:[20,38,0],fov:25,fstop:0,key:[-700,600,1100],window:[-1500,600,900]},
 'package-film-end-tall':{camera:[0,0,2400],up:[0,1,0],at:[0,0,0],fov:25,fstop:0,key:[-700,600,1100],window:[-1500,600,900]},
 'package-detail':{camera:[38,-178,62],at:[0,-38,6],fov:30,focus:[0,-59,4],fstop:2.8,key:[-460,160,300],surface:PAPER,window:[-900,250,300]},
 'package-pour':{camera:[250,-500,370],at:[-30,10,50],fov:37,focus:[40,-10,20],fstop:4.5,key:[-520,260,420],window:[-1500,-500,480]}
};
const LAY={size:[1600,960],pitchX:24.5,pitchY:34,margin:11,tilt:0,fov:10},BLANK='Blank',BACK='Back';
// The page's phone width, at which the table still takes its closer frame.
const PHONE='(max-width:700px)';
// The table still, in millimetres, seen from straight above. across is the owner's 48 in (1220 mm) round table; mat is the owner's 44 in (1118 mm) round navy faux-leather playing mat laid on it, 2 in in from the edge. Not specifications. The table, chairs and rug are
// render ground only and no part of the set. stacks is the number of two-high stacks in each of the four walls, wall is how far a wall's centre line sits from the middle,
// height is the tabletop above the floor and clear is the share of the picture's width left free on each side of the table. Chair heights are measured from the tabletop.
// plate is a render-only colour for this still's copy of the bronze underlay, chosen so the backs read as the hero's amber from straight above. It is no finish specification.
// wall is 340 so the racks' outer edges sit 864 mm (34 in) apart, the owner's playing area on the mat (2026-12-08); it is a render choice like the rest. The table props below are a setting, not part of the set and no
// specification. rack is the walnut body behind each wall: length along the wall, then from the centre side outward a raised flat ledge (where exposures lie face up),
// a lower step the hand stands on, leaning back a little (lean, radians), and a lip; each with its height. pusher is a plain walnut strip as long as the rack, held flush
// against the rack's inner face by magnets hidden inside it (owner, 2026-12-08), so nothing shows between them. dealer places the dealer tile beside East's rack; dice.at are on the table off the end of
// that rack. phone is the closer frame under 700 px: the width of table it shows and its centre, toward East's seat at the bottom of the picture.
const TABLE={size:[1200,1200],across:1220,thick:32,mat:{across:1118,thick:3,colour:'#1b2442'},stacks:19,wall:340,height:740,clear:.14,ground:'#163224',key:3.4,plate:'#f2bf81',
 chair:{colour:'#b5653a',width:460,front:380,seat:400,seatTop:-290,back:40,backTop:-100,round:50},
 rug:{size:2440,module:610,ground:'#ead9bd',square:'#2a3358',line:'#b0633c'},
 dice:{size:16,body:'#1a2137',pip:'#b9805c',at:[[-262,-404,.3,Math.PI],[-288,-432,-.5,Math.PI]]},
 rack:{length:460,ledge:37,step:22,lip:5,ledgeTop:24,stepTop:7,lipTop:13,lean:.14,round:2,tint:'#d9c3b0'},
 pusher:{width:12,height:11},
 dealer:{at:[262,-405],turn:.2},
 phone:{across:620,at:[0,-310]}};
// One moment of an American game: East (the dealer, at the bottom of the picture) has just drawn and holds 14, the others 13, each counting the tiles exposed on the rack.
// The dice show two, so the wall in front of East was broken two stacks from its right end, and the deal and the draws have taken stacks from there, clockwise round
// the table. With fourteen discards down, the draw has reached the last stacks of North's wall, so every seat still has some of its wall. exposed lists each seat's groups
// (East, South, West, North): three or more of one tile, a Joker standing in for any of them. discards lie face up in the middle.
const PLAY={hands:[14,13,13,13],broken:2,seed:1979,curtsy:.38,
 exposed:[[['7Crak','7Crak','7Crak'],['GreenDragon','GreenDragon','GreenDragon','Joker1']],[['3Dot','3Dot','Joker2']],[['EastWind','EastWind','EastWind','EastWind']],[]],
 discards:['1Crak','9Bam','SouthWind','4Dot','RedDragon','2Bam','8Crak','Flower1','WestWind','6Dot','SoapDragon','1Bam','9Crak','GreenDragon'],
 spread:{at:[0,-135],half:[175,100],turn:.34}};
// The windowpane rug of the earlier drawing, with its own proportions: on a 128 unit module, an 80 unit navy square and 5 unit copper lines on the module edges.
// Pebbled faux-leather grain, one repeating tile: small rounded cells (lighter tops, darker creases between them) over a faint larger mottle. Grey is height and roughness.
function leatherGrain(){
 const n=256,canvas=document.createElement('canvas');canvas.width=canvas.height=n;const pen=canvas.getContext('2d'),img=pen.createImageData(n,n);
 let seed=31;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647,cells=[];for(let i=0;i<900;i++)cells.push([rand()*n,rand()*n]);
 const grid=new Map();for(const c of cells){const k=Math.floor(c[0]/16)+','+Math.floor(c[1]/16);(grid.get(k)||grid.set(k,[]).get(k)).push(c)}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=1e9,b=1e9;const gx=Math.floor(x/16),gy=Math.floor(y/16);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const list=grid.get(((gx+i+16)%16)+','+((gy+j+16)%16))||[];for(const [cx,cy] of list){let dx=Math.abs(cx-x),dy=Math.abs(cy-y);dx=Math.min(dx,n-dx);dy=Math.min(dy,n-dy);const d=Math.hypot(dx,dy);if(d<a){b=a;a=d}else if(d<b)b=d}}
  const crease=Math.min(1,(b-a)/2.2),v=Math.round(120+95*crease+12*Math.sin(x*.05)*Math.sin(y*.043)),i=(y*n+x)*4;img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255}
 pen.putImageData(img,0,0);return canvas;
}
// Golden-hour window light for the table still, as the sun lamp's cookie: the window's opening lit, its frame and muntins dark, and the shadows of leaves from trees
// outside laid over it as soft blots, with a few bright gaps. Everything outside the opening is the room's wall, so no direct sun falls there.
function windowCookie(){
 const n=1024,canvas=document.createElement('canvas');canvas.width=canvas.height=n;const pen=canvas.getContext('2d');
 pen.fillStyle='#000';pen.fillRect(0,0,n,n);
 const [x0,y0,x1,y1]=[.1,.08,.9,.92].map(v=>v*n);pen.fillStyle='#fff';pen.fillRect(x0,y0,x1-x0,y1-y0);
 pen.fillStyle='#000';const bar=.009*n;pen.fillRect(x0+(x1-x0)*.68-bar/2,y0,bar,y1-y0);for(const t of [1/3,2/3])pen.fillRect(x0,y0+(y1-y0)*t-bar/2,x1-x0,bar);
 let seed=7;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<46;i++){const cluster=i%2,cx=n*(cluster?.02+.3*rand():.15+.7*rand()),cy=n*(cluster?.1+.8*rand():.02+.22*rand()),r=n*(.015+.05*rand()),dark=.3+.4*rand();
  const g=pen.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(0,0,0,'+dark+')');g.addColorStop(.6,'rgba(0,0,0,'+dark*.7+')');g.addColorStop(1,'rgba(0,0,0,0)');pen.fillStyle=g;pen.beginPath();pen.arc(cx,cy,r,0,2*Math.PI);pen.fill()}
 return canvas;
}
function drawRug(){
 const canvas=document.createElement('canvas'),n=canvas.width=canvas.height=2048,pen=canvas.getContext('2d',{willReadFrequently:true});
 const cells=TABLE.rug.size/TABLE.rug.module,cell=n/cells,unit=cell/128;
 pen.fillStyle=TABLE.rug.ground;pen.fillRect(0,0,n,n);
 // The navy squares are laid a little thin over the ground, so the rug sits back behind the wood.
 pen.globalAlpha=.9;pen.fillStyle=TABLE.rug.square;for(let i=0;i<cells;i++)for(let j=0;j<cells;j++)pen.fillRect(i*cell+24*unit,j*cell+24*unit,80*unit,80*unit);
 pen.globalAlpha=1;pen.fillStyle=TABLE.rug.line;for(let i=0;i<=cells;i++){pen.fillRect(i*cell-2.5*unit,0,5*unit,n);pen.fillRect(0,i*cell-2.5*unit,n,5*unit)}
 // Wool pile over the pattern, from a fixed seed: each warp and weft yarn, about 2.4 mm, has its own tone, they cross over and under, and every tuft varies a little.
 // The yarn tones are drawn at random rather than in a repeat, so the weave stays calm where the camera shrinks it.
 let seed=613;const next=()=>(seed=(1664525*seed+1013904223)>>>0)/4294967296,warp=new Float32Array(n/2),weft=new Float32Array(n/2);
 for(let i=0;i<n/2;i++){warp[i]=next()-.5;weft[i]=next()-.5}
 const pile=pen.getImageData(0,0,n,n),d=pile.data;
 for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k+=4){
  const over=((x>>1)+(y>>1))&1,yarn=over?warp[x>>1]:weft[y>>1],shade=.93+.12*yarn+.05*(next()-.5);
  d[k]=d[k]*shade;d[k+1]=d[k+1]*shade;d[k+2]=d[k+2]*shade;
 }
 pen.putImageData(pile,0,0);
 return canvas;
}
// Upholstery for the chairs: a woven fabric in the chair's own colour, as a light-and-shade map and a matching bump. Fixed seed; one repeat covers 160 mm.
function drawFabric(){
 const n=512,colour=document.createElement('canvas'),relief=document.createElement('canvas');colour.width=colour.height=relief.width=relief.height=n;
 let seed=389;const next=()=>(seed=(1664525*seed+1013904223)>>>0)/4294967296,thread=new Float32Array(n),pick=new Float32Array(n),slub=new Float32Array(64*64);
 for(let i=0;i<n;i++){thread[i]=next()-.5;pick[i]=next()-.5}for(let i=0;i<slub.length;i++)slub[i]=next()-.5;
 // Slubs: soft patches about 10 mm across where the yarn runs thicker, read from a wrapping lattice so the repeat has no join.
 const soft=(x,y)=>{const u=x/8,v=y/8,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,at=(p,q)=>slub[(q&63)*64+(p&63)];return at(i,j)*(1-a)*(1-b)+at(i+1,j)*a*(1-b)+at(i,j+1)*(1-a)*b+at(i+1,j+1)*a*b};
 const tone=colour.getContext('2d').createImageData(n,n),height=relief.getContext('2d').createImageData(n,n);
 for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k+=4){
  const over=((x>>2)+(y>>2))&1,yarn=over?thread[x>>2]:pick[y>>2],ridge=Math.sin(Math.PI*((over?y:x)&3)/4);
  const v=Math.min(255,226+22*yarn+26*soft(x,y)+10*ridge);tone.data[k]=tone.data[k+1]=tone.data[k+2]=v;tone.data[k+3]=255;
  height.data[k]=height.data[k+1]=height.data[k+2]=150+60*ridge+40*yarn;height.data[k+3]=255;
 }
 colour.getContext('2d').putImageData(tone,0,0);relief.getContext('2d').putImageData(height,0,0);
 return {colour,relief};
}
// fine doubles the texels across the grain for the flat lay, which sees the table from much closer than the box stills do.
// round draws one piece of wood as wide and as long as the table, so no board and no figure comes back anywhere on its top. The other two maps are one repeating tile.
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
 const shots=[...document.querySelectorAll('canvas.product-shot')];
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
    const tile=cloneTile(hero,await face(item.name,STILL_FACE));tile.position.set(item.x,item.y,0);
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
 // A table in the middle of an American game: the square walnut top, four walnut racks with pushers, the walls with one curtsied, the hands standing on the racks,
 // exposures on the rack ledges, discards face up in the middle, the two dice off the end of East's rack with the dealer tile beside it, four chairs and the rug.
 async function tableSetting(studio){
  const names=Object.values(packManifest).flat().filter(Boolean),W=fit.tileW,H=fit.tileH,T=fit.tileT,{stacks,rack,pusher}=TABLE;
  if(names.length!==8*stacks)throw Error('The set has '+names.length+' tiles with a design, which does not build four walls of '+stacks+' stacks');
  // Deal the moment. Each placed name is taken from a count of the set's own names, so no tile is used twice and none is made up.
  const left=new Map();for(const name of names)left.set(name,(left.get(name)||0)+1);
  const take=name=>{if(!left.get(name))throw Error('No '+name+' is left in the set for the table');left.set(name,left.get(name)-1);return name};
  for(const group of PLAY.exposed.flat()){
   const kind=group.filter(name=>!/^Joker\d$/.test(name));
   if(group.length<3||!kind.length||kind.some(name=>name!==kind[0]))throw Error('An exposure is three or more of one tile, Jokers standing in: '+group.join(' '));
  }
  const exposed=PLAY.exposed.map(groups=>groups.map(group=>group.map(take))),discards=PLAY.discards.map(take);
  let seed=PLAY.seed;const next=()=>(seed=(1664525*seed+1013904223)>>>0)/4294967296;
  const rest=[...left].flatMap(([name,n])=>Array(n).fill(name));
  for(let i=rest.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]]}
  const standing=PLAY.hands.map((size,seat)=>rest.splice(0,size-exposed[seat].flat().length)),wall=rest;
  // The wall, stack by stack in the order the deal and the draws take it: from the break in East's wall toward East's left, then on round the table clockwise
  // seen from above (North, West, South) and back to East's right end, the top tile of a stack before the one under it. Seats turn a quarter each: 0 East, 1 South, 2 West, 3 North.
  const order=[];
  for(const [seat,from,to] of [[0,stacks-1-PLAY.broken,0],[3,stacks-1,0],[2,stacks-1,0],[1,stacks-1,0],[0,stacks-1,stacks-PLAY.broken]])for(let i=from;i>=to;i--)for(const z of [21,7])order.push({seat,i,z});
  const drawn=order.length-wall.length,slots=order.slice(drawn),placed=[...wall,...standing.flat(),...exposed.flat(2),...discards];
  if(placed.length!==names.length||wall.length+standing.flat().length+exposed.flat(2).length+discards.length!==152||String(placed.sort())!==String([...names].sort()))throw Error('The table does not hold the 152 tiles of the set once each');
  standing.forEach((hand,seat)=>{if(hand.length+exposed[seat].flat().length!==PLAY.hands[seat])throw Error('Seat '+seat+' does not hold '+PLAY.hands[seat])});
  const group=new THREE.Group(),owned=[],keep=item=>{owned.push(item);return item},dispose=()=>{for(const item of owned)item.dispose()};
  try{
   // Tabletop: the top face carries its own walnut pair, drawn once across the whole top. The repeating pair of the box stills showed the same four boards three times down a top this wide.
   // The top face maps the pair once over its width, u with x and v with y, as on the box stills' ground plane.
   const {colour,relief}=walnutMaps(false,true),span=TABLE.across;keep(colour);keep(relief);
   const wood=keep(new THREE.MeshStandardMaterial({map:colour,roughnessMap:relief,bumpMap:relief,bumpScale:.1,roughness:.68,metalness:0})),rim=keep(new THREE.MeshStandardMaterial({color:WALNUT.tone,roughness:.68,metalness:0}));
   // Round top (owner, 2026-12-08), under the mat, so the mat's face is the playing surface at z 0. The walnut pair is drawn over the full width, so every vertex maps straight onto it.
   const edge=span/2,disc=new THREE.Shape();disc.absarc(0,0,edge,0,2*Math.PI,false);
   const topSlab=keep(new THREE.ExtrudeGeometry(disc,{depth:TABLE.thick,bevelEnabled:false,curveSegments:96})),uvs=topSlab.attributes.uv,pts=topSlab.attributes.position;
   for(let i=0;i<pts.count;i++)uvs.setXY(i,(pts.getX(i)+edge)/span,(pts.getY(i)+edge)/span);
   const top=new THREE.Mesh(topSlab,[wood,rim]);top.position.z=-TABLE.thick-TABLE.mat.thick;top.castShadow=top.receiveShadow=true;group.add(top);
   // The mat: navy faux leather with a fine pebbled grain, its edge eased by a 1 mm bevel.
   const grain=keep(new THREE.CanvasTexture(leatherGrain()));grain.wrapS=grain.wrapT=THREE.RepeatWrapping;const matShape=new THREE.Shape();matShape.absarc(0,0,TABLE.mat.across/2-1,0,2*Math.PI,false);
   const matSlab=keep(new THREE.ExtrudeGeometry(matShape,{depth:TABLE.mat.thick-2,bevelEnabled:true,bevelThickness:1,bevelSize:1,bevelSegments:3,curveSegments:96}));
   const mu=matSlab.attributes.uv,mp=matSlab.attributes.position;for(let i=0;i<mp.count;i++)mu.setXY(i,mp.getX(i)/90,mp.getY(i)/90);
   const leather=keep(new THREE.MeshPhysicalMaterial({color:TABLE.mat.colour,roughness:.72,roughnessMap:grain,bumpMap:grain,bumpScale:.35,sheen:.4,sheenColor:'#6b7aa8',sheenRoughness:.6,clearcoat:.12,clearcoatRoughness:.55}));
   const mat=new THREE.Mesh(matSlab,leather);mat.position.z=-TABLE.mat.thick+1;mat.receiveShadow=true;group.add(mat);
   const seats=[0,1,2,3].map(k=>new THREE.Matrix4().makeRotationZ(k*Math.PI/2)),place=(seat,...steps)=>steps.reduce((m,step)=>m.multiply(step),seats[seat].clone());
   const move=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z),turnZ=a=>new THREE.Matrix4().makeRotationZ(a);
   // From the middle outward at each seat: wall, pusher, rack. inner is where each starts, in millimetres from the centre.
   const half=(stacks-1)/2,wallOut=TABLE.wall+H/2,pusherIn=wallOut+.5,rackIn=pusherIn+pusher.width,depth=rack.ledge+rack.step+rack.lip;
   // Racks and pushers in the tabletop's own walnut, each piece cut from its own stretch of that map with the grain along its length, so no two read alike.
   const bevel=.8,rackWood=keep(new THREE.MeshStandardMaterial({color:rack.tint,map:colour,roughnessMap:relief,bumpMap:relief,bumpScale:.1,roughness:.58,metalness:0}));
   const outline=(points,r)=>{const s=new THREE.Shape(),n=points.length;
    points.forEach((p,i)=>{const a=points[(i+n-1)%n],b=points[(i+1)%n],da=Math.hypot(a[0]-p[0],a[1]-p[1]),db=Math.hypot(b[0]-p[0],b[1]-p[1]),k=Math.min(r,da/2,db/2);
     const from=[p[0]+(a[0]-p[0])*k/da,p[1]+(a[1]-p[1])*k/da];if(i)s.lineTo(...from);else s.moveTo(...from);s.quadraticCurveTo(p[0],p[1],p[0]+(b[0]-p[0])*k/db,p[1]+(b[1]-p[1])*k/db)});
    s.closePath();return s};
   // A walnut bar: points is its section, across (outward from its inner edge) and up; it runs length along x, centred, with its edges eased.
   // Each stretch stays in the middle of the round map (u .23 to .77, v .2 to .8): its corners lie outside the disc and wrap, which cut a seam across a rack.
   let cut=0;
   const bar=(points,length)=>{
    const geometry=keep(new THREE.ExtrudeGeometry(outline(points,rack.round),{depth:length-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:3}));
    geometry.applyMatrix4(new THREE.Matrix4().set(0,0,-1,length/2-bevel,-1,0,0,0,0,1,0,bevel,0,0,0,1));
    const p=geometry.attributes.position,n=geometry.attributes.normal,uv=geometry.attributes.uv,u0=.42+.04*(cut%5),v0=.26+.034*cut++;
    for(let i=0;i<p.count;i++){const end=Math.abs(n.getX(i))>.7,flat=Math.abs(n.getZ(i))>.7;uv.setXY(i,u0+(end?p.getY(i):p.getX(i))/span,v0+(flat?p.getY(i):p.getZ(i))/span)}
    return geometry;
   };
   const rackShape=[[0,0],[0,rack.ledgeTop],[rack.ledge,rack.ledgeTop],[rack.ledge,rack.stepTop],[rack.ledge+rack.step,rack.stepTop],[rack.ledge+rack.step,rack.lipTop],[depth,rack.lipTop],[depth,0]];
   const pusherShape=[[0,0],[0,pusher.height],[pusher.width,pusher.height],[pusher.width,0]];
   for(let k=0;k<4;k++){
    const stand=new THREE.Group();stand.rotation.z=k*Math.PI/2;group.add(stand);
    const pieces=[[bar(rackShape,rack.length),0,-rackIn,0],[bar(pusherShape,rack.length),0,-pusherIn,0]];
    for(const [geometry,x,y,turn] of pieces){const mesh=new THREE.Mesh(geometry,rackWood);mesh.position.set(x,y,0);mesh.rotation.z=turn;mesh.castShadow=mesh.receiveShadow=true;stand.add(mesh)}
   }
   const ledgeTop=rack.ledgeTop+2*bevel,stepTop=rack.stepTop+2*bevel;
   // Walls: the hero's own shells, turned over, against each pusher. The wall still being drawn from is curtsied: its stacks swing out from the pusher toward the
   // middle as one straight row, turned about the far end of its outer edge, so the open end is in reach.
   const turn=new THREE.Matrix4().makeRotationY(Math.PI),open=order[drawn],curtsy=new THREE.Matrix4().makeTranslation(-(half+.5)*W,-wallOut,0).multiply(turnZ(PLAY.curtsy)).multiply(move((half+.5)*W,wallOut,0));
   const backs=slots.map(({seat,i,z})=>({seat,i,z,matrix:place(seat,...(seat===open.seat?[curtsy]:[]),move((i-half)*W,-TABLE.wall,z),turn)}));
   // The open stack has lost its top tile, so the tile under it shows its back too.
   const shown=backs.filter(spot=>spot.z>7||!backs.some(other=>other.seat===spot.seat&&other.i===spot.i&&other.z>7));
   // Hands stand on each rack's step, faces to their player, leaning back a little toward the middle. From above they show their top edge: ivory, navy and amber.
   const lean=new THREE.Matrix4().makeRotationX(Math.PI/2-rack.lean),rise=stepTop+H/2*Math.cos(rack.lean)+T/2*Math.sin(rack.lean);
   const hands=standing.flatMap((hand,seat)=>hand.map((name,j)=>({matrix:place(seat,move((j-(hand.length-1)/2)*(W+.4),-(rackIn+bevel+rack.ledge+rack.step/2),rise),lean)})));
   const shell=hero.layers.map(layer=>layer.children[0].material),plate=hero.layers[2].children[1],matrix=new THREE.Matrix4();
   const instances=(geometry,material,list)=>{
    const mesh=keep(new THREE.InstancedMesh(geometry,material,list.length));
    list.forEach((spot,i)=>mesh.setMatrixAt(i,spot.matrix));mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
   };
   for(let i=0;i<3;i++)instances(geos[i],shell[i],[...backs,...hands]);
   // The backs in view carry the real bronze plate under plain amber. The cut mark is left out: 76 copies of its relief mesh took this still past 30 seconds, and at this scale the mark is about 10 pixels.
   // The plates are plain meshes because the bronze shader reads the light through modelMatrix, which an instance does not set. As in the flat lay, the plate takes some of the key
   // as diffuse light, or from straight above it would only mirror the dim room; here more of it (.3 against .55). This copy is also lightened to TABLE.plate: under the hero's own
   // bronze the backs came out the terracotta of the chairs, and darker. The hero's bronze, amber shell and geometry are untouched.
   const bronze=keep(plate.material.clone());bronze.metalness=.3;bronze.color.set(TABLE.plate);
   for(const spot of shown){const mesh=new THREE.Mesh(plate.geometry,bronze);mesh.matrixAutoUpdate=false;mesh.matrix.copy(spot.matrix);mesh.receiveShadow=false;group.add(mesh)}
   // Exposures and discards show their faces: each is the hero's own recessed cap for its approved SVG, as in the flat lay, built once per design and shared by its repeats.
   // They lie face down on nothing, so the amber layer takes its plain closed shell and the reverse cap with the mark is hidden.
   const art=await loadArtwork(),faceUp=[...new Set([...exposed.flat(2),...discards])];
   for(const name of faceUp){if(!art[name])throw Error('No approved artwork for '+name);if(!ctx.art[name])ctx.art[name]=art[name]}
   const faces=new Map();for(const name of faceUp)faces.set(name,await face(name,STILL_FACE));
   const lay=(name,matrix)=>{
    const tile=cloneTile(hero,faces.get(name)),amber=tile.children[0].children[2];amber.children[0].geometry=geos[2];amber.children[2].visible=false;
    // The tile's own sides already throw its whole outline, so the dense face cap is left out of the shadow map; that saves a third of each pass.
    tile.children[0].children[0].children[1].castShadow=false;
    tile.matrixAutoUpdate=false;tile.matrix.copy(matrix);group.add(tile);
   };
   // Exposures lie face up along each rack's ledge from its player's right, read the right way up from the middle of the table.
   exposed.forEach((groups,seat)=>{let x=rack.length/2-10;for(const set of groups){for(const name of set){x-=W/2;lay(name,place(seat,move(x,-(rackIn+bevel+rack.ledge/2),ledgeTop+T/2)));x-=W/2+.4}x-=8}});
   // Discards: face up and loose in the middle, each at its own small angle, none on another. Positions come from the fixed seed; a spot that would touch a tile already down is drawn again.
   const {at,half:reach,turn:swing}=PLAY.spread,down=[];
   const corners=p=>{const c=Math.cos(p.a),s=Math.sin(p.a);return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[p.x+u*(W/2+.6)*c-v*(H/2+.6)*s,p.y+u*(W/2+.6)*s+v*(H/2+.6)*c])};
   const apart=(p,q)=>{const a=corners(p),b=corners(q);return [p.a,p.a+Math.PI/2,q.a,q.a+Math.PI/2].some(t=>{const along=([x,y])=>x*Math.cos(t)+y*Math.sin(t),pa=a.map(along),pb=b.map(along);return Math.max(...pa)<Math.min(...pb)||Math.max(...pb)<Math.min(...pa)})};
   for(const name of discards){
    for(let tries=0;;tries++){
     if(tries>500)throw Error('No room for the discards');
     const spot={x:at[0]+(2*next()-1)*reach[0],y:at[1]+(2*next()-1)*reach[1],a:(2*next()-1)*swing};
     if(down.every(other=>apart(spot,other))){down.push(spot);lay(name,move(spot.x,spot.y,T/2).multiply(turnZ(spot.a)));break}
    }
   }
   // Two navy dice with bronze pips, the colours and pip layout of the dice in the box. Fixed faces: both show one, the roll that broke the wall two stacks in; one lies turned off square, as it rolled.
   const pips=[[],[[.5,.5]],[[.28,.28],[.72,.72]],[[.28,.28],[.5,.5],[.72,.72]],[[.28,.28],[.72,.28],[.28,.72],[.72,.72]],[[.28,.28],[.72,.28],[.5,.5],[.28,.72],[.72,.72]],[[.28,.25],[.72,.25],[.28,.5],[.72,.5],[.28,.75],[.72,.75]]];
   const dieFaces=[3,4,2,5,6,1].map(count=>{
    const canvas=document.createElement('canvas'),pen=canvas.getContext('2d');canvas.width=canvas.height=128;
    pen.fillStyle=TABLE.dice.body;pen.fillRect(0,0,128,128);pen.fillStyle=TABLE.dice.pip;
    for(const [u,v] of pips[count]){pen.beginPath();pen.arc(u*128,v*128,11,0,2*Math.PI);pen.fill()}
    const map=keep(new THREE.CanvasTexture(canvas));map.colorSpace=THREE.SRGBColorSpace;
    return keep(new THREE.MeshPhysicalMaterial({map,roughness:.5,clearcoat:.2,clearcoatRoughness:.4,envMapIntensity:.3}));/* glossier, the side seen near edge-on in the phone crop mirrored the bright room and read white */
   });
   const cube=keep(new THREE.BoxGeometry(TABLE.dice.size,TABLE.dice.size,TABLE.dice.size));
   for(const [x,y,spin,tip] of TABLE.dice.at){const die=new THREE.Mesh(cube,dieFaces);die.position.set(x,y,TABLE.dice.size/2);die.rotation.set(tip,0,spin,'ZYX');die.castShadow=die.receiveShadow=true;group.add(die)}
   // The dealer tile, as in the box: tile-shaped bronze-finished stainless, 4.4 mm with a 0.3 mm eased edge, the mark side up as a blind engraving read from the mark's own image.
   const rounded=(w,h,r)=>{const s=new THREE.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-Math.PI/2,0,false);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,Math.PI/2,false);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI,false);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,1.5*Math.PI,false);return s};
   const steel=keep(new THREE.MeshStandardMaterial({color:'#b47d50',metalness:.92,roughness:.3}));
   const dealer=new THREE.Group();dealer.position.set(...TABLE.dealer.at,0);dealer.rotation.z=TABLE.dealer.turn;group.add(dealer);
   const body=new THREE.Mesh(keep(new THREE.ExtrudeGeometry(rounded(W,H,2),{depth:4.4,bevelEnabled:true,bevelThickness:.3,bevelSize:.3,bevelSegments:3})),steel);body.position.z=.3;body.castShadow=body.receiveShadow=true;dealer.add(body);
   const mark=await markImage,mask=document.createElement('canvas');mask.width=512;mask.height=Math.round(512*H/W);
   const pen=mask.getContext('2d',{willReadFrequently:true}),width=mask.width*.62,height=width*mark.naturalHeight/mark.naturalWidth;
   pen.fillStyle='black';pen.fillRect(0,0,mask.width,mask.height);pen.drawImage(mark,(mask.width-width)/2,(mask.height-height)/2,width,height);
   const px=pen.getImageData(0,0,mask.width,mask.height);
   for(let i=0;i<px.data.length;i+=4){const a=px.data[i+3]/255,l=Math.max(px.data[i],px.data[i+1],px.data[i+2]);px.data[i]=px.data[i+1]=px.data[i+2]=255-Math.round(235*a*Math.min(1,l/150));px.data[i+3]=255}
   pen.putImageData(px,0,0);
   const engraved=keep(steel.clone());engraved.bumpMap=keep(new THREE.CanvasTexture(mask));engraved.bumpScale=.5;engraved.roughness=.36;
   const signed=new THREE.Mesh(keep(new THREE.PlaneGeometry(W-1.2,H-1.2)),engraved);signed.position.z=5.02;signed.receiveShadow=true;dealer.add(signed);
   // Chairs: a seat pushed part of the way under the top and a back rail behind it, upholstered in a woven fabric of the drawing's terracotta.
   const {chair}=TABLE,cloth=drawFabric(),weave=keep(new THREE.CanvasTexture(cloth.colour)),nap=keep(new THREE.CanvasTexture(cloth.relief));weave.colorSpace=THREE.SRGBColorSpace;
   for(const map of [weave,nap]){map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(1/160,1/160);map.anisotropy=renderer.capabilities.getMaxAnisotropy()}
   const seating=keep(new THREE.MeshStandardMaterial({color:chair.colour,map:weave,bumpMap:nap,bumpScale:.6,roughness:.86,metalness:0}));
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
   return {count:placed.length,wall:wall.length,hands:PLAY.hands.join(','),exposed:exposed.flat(2).length,discards:discards.length,rug,dispose};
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
  const surface=table?TABLE.ground:SET[name]?.surface??(packaging||flat?WALNUT.tone:'#cbb89c');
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
   const look=SET[name];
   if(look){camera.position.set(...look.camera);if(look.up)camera.up.set(...look.up);camera.lookAt(...look.at);camera.fov=look.fov;camera.near=10;camera.far=4000;camera.userData={focus:look.focus,fstop:look.fstop,window:look.window?{position:look.window,target:look.at}:null}}
   else if(packageModel.closed){camera.position.set(250,-500,330);camera.lookAt(0,-5,28);camera.fov=33}else if(name==='package-covered'){camera.position.set(40,-760,620);camera.lookAt(-10,-95,20);camera.fov=38}else{camera.position.set(70,-420,720);camera.lookAt(0,32,50);camera.fov=36}
  }else if(table){
   lay=await tableSetting(studio);floorZ=-TABLE.height;
   canvas.dataset.tiles=String(lay.count);canvas.dataset.wall=String(lay.wall);canvas.dataset.hands=lay.hands;canvas.dataset.exposed=String(lay.exposed);canvas.dataset.discards=String(lay.discards);
   // Straight down, so the table's outline stays square. Over 700 px the whole table, on its middle; on a phone a closer frame toward East's seat, where the faces
   // read and the table's round edge still shows at the bottom. The near plane is pushed out to keep depth steps under the thickness of the bronze plate at this distance.
   const phone=matchMedia(PHONE).matches,[x,y]=phone?TABLE.phone.at:[0,0];canvas.dataset.frame=phone?'phone':'table';
   const distance=(phone?TABLE.phone.across/2:TABLE.across/2/(1-2*TABLE.clear))/Math.tan(THREE.MathUtils.degToRad(17.5));
   camera.fov=35;camera.near=distance/4;camera.far=distance+TABLE.height+200;camera.position.set(x,y,distance);camera.lookAt(x,y,0);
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
  if(SET[name]?.surface)finish={color:surface,roughness:.95,metalness:0};
  else if(packaging||flat){
   if(flat)fineMaps=walnutMaps(true);
   const {colour,relief}=fineMaps||walnutMaps();
   // Repeat is set in millimetres and the grain is pinned to the scene origin, so the box stills and the flat lay show one table. The origin sits mid-board on straight grain.
   for(const map of [colour,relief]){map.repeat.set(span/WALNUT.along,span/WALNUT.across);map.offset.set(.2-span/WALNUT.along/2,.63-span/WALNUT.across/2)}
   finish={map:colour,roughnessMap:relief,bumpMap:relief,bumpScale:.1,roughness:.68,metalness:0};
  }
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(span,span),new THREE.MeshStandardMaterial(finish));
  ground.position.z=floorZ;ground.rotation.y=0;ground.receiveShadow=true;studio.add(ground);
  // The table is lit as late afternoon: one low warm sun through a window, its cookie throwing the muntins and the trees' leaves across the mat and rug (owner, 2026-12-08).
  const key=table?new THREE.SpotLight('#ffc78c',TABLE.key,0,.36,.15,0):new THREE.DirectionalLight('#fff1df',reverse?1.7:flat?2.8:2.5);key.position.set(40,48,38);
  if(table){key.map=new THREE.CanvasTexture(windowCookie());key.map.colorSpace=THREE.SRGBColorSpace}
  // The reverse key sits about 2.6 degrees off the camera's mirror direction on the back face, toward the lower right of the frame. Exactly on it, the frosted face
  // and the bronze both peak over the mark as a cream glare; further off to the left, the right half of the bronze goes dark.
  if(reverse)key.position.set(-23,16,68);
  // The box is photographed from the front, so its key light comes over the camera's left shoulder.
  if(packaging)key.position.set(-300,-360,640);
  if(SET[name])key.position.set(...SET[name].key);
  // The flat lay is lit from high on the upper left, so each tile drops a short shadow into the gap beside it and none onto its neighbour's face.
  if(flat)key.position.set(-150,150,170);
  // The sun stands 26 degrees up from the upper left of the frame, 6 m off, so its rays are near parallel and every rack, wall and chair drops a long shadow toward the lower right.
  if(table)key.position.set(-3800,3800,2630);
  key.castShadow=true;key.shadow.mapSize.setScalar(flat||table?2048:1024);
  const extent=SET[name]?800:packaging?340:table?1100:flat?Math.ceil(Math.hypot(lay.width,lay.height)/2):40;
  if(table)Object.assign(key.shadow.camera,{near:4000,far:8000});else Object.assign(key.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:1,far:SET[name]?2600:packaging?1400:flat?700:230});key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias=-.000055;key.shadow.normalBias=packaging?.04:table?.5:.009;
  studio.add(key,key.target);
  const rim=new THREE.DirectionalLight('#ffbf83',1.5);rim.position.set(-35,14,18);if(!flat&&!table)studio.add(rim);
  const fill=new THREE.DirectionalLight(table?'#a9b6d3':'#e1d8c8',table?.55:flat?.7:reverse||packaging?.85:.42);fill.position.set(-30,-15,30);if(table)fill.position.set(30,-30,40);if(packaging)fill.position.set(30,-25,18);if(!flat)studio.add(fill);
  studio.add(new THREE.AmbientLight('#c5b7a6',packaging?.3:flat?.2:table?.4:.12));
  const savedDirection=cutLightDirection.clone(),savedSpot=cutSpotPosition.clone(),savedMix=cutSpotMix.value,savedWash=setWashMix.value,savedSeam=bevelSeamMix.value;
  const oldSize=renderer.getSize(new THREE.Vector2()),oldDpr=renderer.getPixelRatio();
  try{
   cutLightDirection.copy(key.position).normalize();cutSpotPosition.copy(key.position);cutSpotMix.value=0;setWashMix.value=0;bevelSeamMix.value=0;
   renderer.setPixelRatio(1);renderer.setSize(canvas.width,canvas.height,false);
   const context=canvas.getContext('2d');const origin=key.position.clone(),delta=packaging?13:table?55:flat?10:reverse?12:6;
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
   ground.geometry.dispose();ground.material.dispose();key.shadow.map?.dispose();key.map?.dispose?.();packageModel?.dispose();lay?.dispose();fineMaps?.colour.dispose();fineMaps?.relief.dispose();if(flat||table)ctx.releaseFaces();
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
 // The table still frames itself by width, so crossing 700 px draws it again once the queue is free; a still not yet drawn waits for its turn as before.
 matchMedia(PHONE).addEventListener('change',()=>{
  for(const canvas of shots)if(canvas.dataset.shot==='gathering'&&canvas.dataset.rendered&&canvas.dataset.rendered!=='error')queue=queue.then(()=>{delete canvas.dataset.rendered;enqueue(canvas)});
 });
}
