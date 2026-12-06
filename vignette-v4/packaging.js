// Millimetre fit study. Four 40-tile flat lays, two per bay. All accessory sizes are provisional.
export const fit={tileW:22.225,tileH:31.75,tileT:14,cols:5,rows:8,gap:.35,clearance:.8,wall:3,divider:16,notchRadius:12.5,foamTop:34,trayDepth:30,wrapHeight:14.8,lidClearance:2,lidThickness:3};
fit.width=370.55;fit.height=247.85;fit.innerW=fit.width-2*fit.wall;fit.innerH=fit.height-2*fit.wall;
// Tiles rotate 90 degrees in each 5 by 8 pack to preserve the approved footprint.
fit.wellW=fit.cols*fit.tileH+(fit.cols-1)*fit.gap+2*fit.clearance;
fit.wellH=fit.rows*fit.tileW+(fit.rows-1)*fit.gap+2*fit.clearance;
fit.marginX=(fit.innerW-2*fit.wellW-fit.divider)/2;fit.marginY=(fit.innerH-fit.wellH)/2;
fit.wallTop=fit.foamTop+fit.trayDepth+fit.lidClearance;fit.totalHeight=fit.wallTop+fit.lidThickness;
fit.trayW=fit.innerW-2;fit.trayH=fit.innerH-2;fit.capacity=2*fit.cols*fit.rows*2;
fit.notchDiameter=2*fit.notchRadius;fit.remainingFoam=fit.marginY-fit.notchRadius;
fit.packCount=4;fit.packTiles=40;fit.packHeight=fit.wrapHeight;
if(fit.capacity!==160||fit.remainingFoam<10||fit.marginX<10||3.35+2*fit.wrapHeight>fit.foamTop)throw Error('Invalid packaging fit');
Object.freeze(fit);
export async function makePackaging({THREE,studio,hero,face,geos,art,markImage,shot}){
 const {width:w,height:h,wall:t,wallTop:z,foamTop:f,innerW:iw,innerH:ih,wellW:ww,wellH:wh}=fit;
 const rig=new THREE.Group();studio.add(rig);
 const owned=[],materials=[];
 const noiseCanvas=document.createElement('canvas');noiseCanvas.width=noiseCanvas.height=128;
 const nc=noiseCanvas.getContext('2d'),data=nc.createImageData(128,128);
 let seed=241;for(let i=0;i<data.data.length;i+=4){seed=(1664525*seed+1013904223)>>>0;const value=120+(seed>>>27);data.data[i]=data.data[i+1]=data.data[i+2]=value;data.data[i+3]=255}nc.putImageData(data,0,0);
 const grain=new THREE.CanvasTexture(noiseCanvas);grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.repeat.set(12,8);owned.push(grain);
 const paper=new THREE.MeshStandardMaterial({color:'#1a2137',roughness:.88,metalness:0,bumpMap:grain,bumpScale:.09});
 const foam=new THREE.MeshStandardMaterial({color:'#25262a',roughness:.97,bumpMap:grain,bumpScale:.18});
 const inside=new THREE.MeshStandardMaterial({color:'#20283c',roughness:.91});
 materials.push(paper,foam,inside);
 const board=(parent,width,height,depth,x,y,zz,mat)=>{
  const g=new THREE.BoxGeometry(width,height,depth);owned.push(g);const m=new THREE.Mesh(g,mat);m.position.set(x,y,zz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m
 };
 // Base, wrapped sidewalls and a continuous base floor.
 board(rig,w,h,t,0,0,t/2,paper);
 for(const sign of [-1,1]){board(rig,w,t,z-t,0,sign*(h-t)/2,(z+t)/2,paper);board(rig,t,ih,z-t,sign*(w-t)/2,0,(z+t)/2,paper)}
 // Two foam wells with finger-pull notches. Actual cavity geometry, not painted openings.
 const shape=new THREE.Shape();shape.moveTo(-iw/2,-ih/2);shape.lineTo(iw/2,-ih/2);shape.lineTo(iw/2,ih/2);shape.lineTo(-iw/2,ih/2);shape.closePath();
 const centers=[-(ww+fit.divider)/2,(ww+fit.divider)/2];
 for(const x of centers){
  const a=x-ww/2,b=x+ww/2,y=-wh/2,k=wh/2,r=fit.notchRadius;
  const hole=new THREE.Path();hole.moveTo(a,y);hole.lineTo(x-r,y);hole.absarc(x,y,r,Math.PI,2*Math.PI,false);hole.lineTo(b,y);hole.lineTo(b,k);hole.lineTo(x+r,k);hole.absarc(x,k,r,0,Math.PI,false);hole.lineTo(a,k);hole.closePath();shape.holes.push(hole);
 }
 const fg=new THREE.ExtrudeGeometry(shape,{depth:f-t,bevelEnabled:false,curveSegments:16});owned.push(fg);const fm=new THREE.Mesh(fg,foam);fm.position.z=t;fm.castShadow=fm.receiveShadow=true;rig.add(fm);
 // Thin base liner supports the bottom layer. The lid is hinged at the rear.
 board(rig,iw,ih,.35,0,0,t+.175,inside);
 const lid=new THREE.Group();lid.position.set(0,h/2,z);rig.add(lid);
 const lidThickness=3;
 const lidBoard=board(lid,w,h,lidThickness,0,-h/2,lidThickness/2,paper);
 const closed=shot==='package-closed',covered=shot==='package-covered';lid.rotation.x=closed?0:-Math.PI*0.57;
 // Use original logo luminance solely as a negative relief mask; no pigment or foil.
 const img=await markImage;const mask=document.createElement('canvas');mask.width=1024;mask.height=Math.round(1024*h/w);const mx=mask.getContext('2d',{willReadFrequently:true});
 mx.fillStyle='black';mx.fillRect(0,0,mask.width,mask.height);
 const lw=mask.width*.25,lh=lw*img.naturalHeight/img.naturalWidth;
 mx.drawImage(img,(mask.width-lw)/2,(mask.height-lh)/2,lw,lh);
 const px=mx.getImageData(0,0,mask.width,mask.height);
 for(let i=0;i<px.data.length;i+=4){const a=px.data[i+3]/255,l=Math.max(px.data[i],px.data[i+1],px.data[i+2]);const v=255-Math.round(235*a*Math.min(1,l/150));px.data[i]=px.data[i+1]=px.data[i+2]=v;px.data[i+3]=255}mx.putImageData(px,0,0);
 const relief=new THREE.CanvasTexture(mask);owned.push(relief);
 const deboss=paper.clone();deboss.bumpMap=relief;deboss.bumpScale=.65;materials.push(deboss);
 // Integrate the finish into the board face, avoiding overlapping coplanar planes.
 const printCanvas=document.createElement('canvas');printCanvas.width=1024;printCanvas.height=mask.height;
 const pc=printCanvas.getContext('2d');pc.fillStyle='#1a2137';pc.fillRect(0,0,printCanvas.width,printCanvas.height);
 pc.save();pc.translate(printCanvas.width/2,printCanvas.height/2);pc.rotate(Math.PI);pc.textAlign='center';pc.textBaseline='middle';pc.fillStyle='#f5eddf';pc.font='italic 36px Georgia';pc.fillText('The art of gathering.',0,0);pc.restore();
 const printMap=new THREE.CanvasTexture(printCanvas);printMap.colorSpace=THREE.SRGBColorSpace;owned.push(printMap);
 const printedLid=paper.clone();printedLid.color.set('#ffffff');printedLid.map=printMap;materials.push(printedLid);
 lidBoard.material=[paper,paper,paper,paper,deboss,printedLid];
 // Low-resolution original SVG maps are sufficient at package scale; the macro renderer retains the true recessed meshes.
 if(!closed){
  const base=hero.layers,shellMats=base.map(l=>l.children[0].material);
  const mapCache=new Map();
  async function paint(name){
   if(!name)return shellMats[0][2];
   if(mapCache.has(name))return mapCache.get(name);
   if(!art[name])throw Error('Missing approved artwork '+name);
   const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art[name]);await img.decode();
   const src=document.createElement('canvas');src.width=Math.round(320*img.naturalWidth/img.naturalHeight);src.height=320;const sc=src.getContext('2d',{willReadFrequently:true});sc.drawImage(img,0,0,src.width,src.height);const pix=sc.getImageData(0,0,src.width,src.height).data;
   let x0=src.width,y0=src.height,x1=0,y1=0;for(let y=0;y<src.height;y++)for(let x=0;x<src.width;x++){const i=(y*src.width+x)*4;if(pix[i+3]>15&&Math.min(pix[i],pix[i+1],pix[i+2])<245){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}}
   const c=document.createElement('canvas');c.width=192;c.height=Math.round(192*fit.tileH/fit.tileW);const ctx=c.getContext('2d');ctx.fillStyle='#f0e4cf';ctx.fillRect(0,0,c.width,c.height);const ah=24.119/fit.tileH*c.height,aw=ah*(x1-x0+1)/(y1-y0+1);
   ctx.drawImage(src,x0,y0,x1-x0+1,y1-y0+1,(c.width-aw)/2,(c.height-ah)/2,aw,ah);
   const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;owned.push(map);
   const mat=shellMats[0][2].clone();mat.color.set('#ffffff');mat.map=map;materials.push(mat);mapCache.set(name,mat);return mat;
  }
  const suit=n=>Array.from({length:36},(_,i)=>String(Math.floor(i/4)+1)+n).concat([null,null,null,null]);
  // Exact artwork allocation within the four bundles is not yet a manufacturing manifest.
  const mixed=['NorthWind','EastWind','SouthWind','WestWind','RedDragon','GreenDragon','SoapDragon'].flatMap(n=>Array(4).fill(n)).concat(['Flower1','Flower2','Flower3','Flower4','Joker1','Joker2','Joker3','Joker4',null,null,null,null]);
  const packs=[suit('Bam'),suit('Crak'),mixed,suit('Dot')];
  const unique=[...new Set(packs.flat())];await Promise.all(unique.map(paint));
  const film=new THREE.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.075,roughness:.19,metalness:0,depthWrite:false,clearcoat:.65});materials.push(film);
  const bronze=base[2].children[1];
  for(let well=0;well<2;well++)for(let layer=0;layer<2;layer++){
   const pack=new THREE.Group();pack.position.set(centers[well],0,t+.35+fit.wrapHeight*layer);pack.visible=!covered;rig.add(pack);
   const list=packs[well*2+layer];const buckets=new Map();
   const matrix=new THREE.Matrix4(),rot=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),Math.PI/2),scale=new THREE.Vector3(1,1,1);
   const positions=list.map((name,i)=>({name,p:new THREE.Vector3((i%fit.cols-(fit.cols-1)/2)*(fit.tileH+fit.gap),(Math.floor(i/fit.cols)-(fit.rows-1)/2)*(fit.tileW+fit.gap),fit.wrapHeight/2)}));
   for(const item of positions){if(!buckets.has(item.name))buckets.set(item.name,[]);buckets.get(item.name).push(item)}
   function instances(geo,mat,items,shadow=true){const mesh=new THREE.InstancedMesh(geo,mat,items.length);items.forEach((item,i)=>{matrix.compose(item.p,rot,scale);mesh.setMatrixAt(i,matrix)});mesh.castShadow=shadow;mesh.receiveShadow=true;pack.add(mesh)}
   // All 160 tiles use the approved three-layer exterior geometry.
   for(const [name,items] of buckets)instances(geos[0],[shellMats[0][0],shellMats[0][1],mapCache.get(name)||shellMats[0][2]],items);
   instances(geos[1],shellMats[1],positions);instances(geos[2],shellMats[2],positions,false);
   // Coating mesh uses the original geometry/material, including its own local offset.
   const coatingPositions=positions.map(item=>({p:item.p.clone().add(bronze.position.clone().applyQuaternion(rot))}));instances(bronze.geometry,bronze.material,coatingPositions,false);
   board(pack,ww-1,wh-1,.12,0,0,fit.wrapHeight-.18,film).castShadow=false;
  }
  if(covered){
   const tray=new THREE.Group();tray.position.z=f;rig.add(tray);
   const tw=fit.trayW,th=fit.trayH,td=fit.trayDepth,baseDepth=2.5;
   board(tray,tw,th,baseDepth,0,0,baseDepth/2,paper);
   const wells=[{x:-67,y:37,w:208,h:146,depth:12},{x:109,y:57,w:124.5,h:104,depth:25},{x:109,y:-38,w:124.5,h:78,depth:5},{x:0,y:-94,w:342.5,h:30,depth:8}];
   for(let i=0;i<wells.length;i++){const a=wells[i];if(Math.abs(a.x)+a.w/2>tw/2||Math.abs(a.y)+a.h/2>th/2)throw Error('Accessory well outside tray');for(const b of wells.slice(i+1)){if(Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.h+b.h)/2)throw Error('Intersecting accessory wells')}}
   const outline=new THREE.Shape();outline.moveTo(-tw/2,-th/2);outline.lineTo(tw/2,-th/2);outline.lineTo(tw/2,th/2);outline.lineTo(-tw/2,th/2);outline.closePath();
   for(const v of wells){const a=v.x-v.w/2,b=v.x+v.w/2,c=v.y-v.h/2,d=v.y+v.h/2;outline.holes.push(new THREE.Path([new THREE.Vector2(a,c),new THREE.Vector2(a,d),new THREE.Vector2(b,d),new THREE.Vector2(b,c),new THREE.Vector2(a,c)]))}
   const g=new THREE.ExtrudeGeometry(outline,{depth:td-baseDepth,bevelEnabled:false});owned.push(g);const foamMesh=new THREE.Mesh(g,foam);foamMesh.position.z=baseDepth;foamMesh.castShadow=foamMesh.receiveShadow=true;tray.add(foamMesh);
   for(const v of wells){const height=td-v.depth-baseDepth;if(height>0)board(tray,v.w,v.h,height,v.x,v.y,baseDepth+height/2,foam)}
   const wood=new THREE.MeshStandardMaterial({color:'#48372e',roughness:.58});const cloth=new THREE.MeshStandardMaterial({color:'#1a2137',roughness:.96,bumpMap:grain,bumpScale:.22});const metal=new THREE.MeshStandardMaterial({color:'#b47d50',metalness:.88,roughness:.28});materials.push(wood,cloth,metal);
   for(let i=0;i<2;i++)board(tray,197,133,2.5,-67,37,19.25+2.5*i,wood);
   const sleeveCanvas=document.createElement('canvas');sleeveCanvas.width=768;sleeveCanvas.height=558;const sc=sleeveCanvas.getContext('2d');sc.fillStyle='#1a2137';sc.fillRect(0,0,768,558);sc.fillStyle='#d5a896';sc.textAlign='center';sc.font='32px Georgia';sc.fillText('Vignette.',384,270);sc.font='18px Arial';sc.fillText('TILE GUIDES',384,325);
   const sleeveMap=new THREE.CanvasTexture(sleeveCanvas);sleeveMap.colorSpace=THREE.SRGBColorSpace;owned.push(sleeveMap);const sleeveMat=paper.clone();sleeveMat.color.set('#ffffff');sleeveMat.map=sleeveMap;materials.push(sleeveMat);
   board(tray,190,138,4.5,-67,37,25.25,[paper,paper,paper,paper,sleeveMat,paper]);
   // Pouch placeholder is a softly rounded envelope within the approved loaded-pouch limit.
   const pg=new THREE.SphereGeometry(1,48,32);const pa=pg.attributes.position;for(let i=0;i<pa.count;i++){let x=pa.getX(i),y=pa.getY(i),zz=pa.getZ(i);const gather=Math.max(0,(y-.45)/.55);const fold=1+.035*Math.cos(12*Math.atan2(zz,x))*(.5+gather);pa.setXYZ(i,x*fold*(1-.38*gather),y,zz*fold*(1-.25*gather))}pg.computeVertexNormals();owned.push(pg);const pouch=new THREE.Mesh(pg,cloth);pouch.scale.set(53,44,11);pouch.position.set(109,57,16);pouch.castShadow=pouch.receiveShadow=true;tray.add(pouch);
   const cord=new THREE.MeshStandardMaterial({color:'#273149',roughness:.84});materials.push(cord);
   for(const sign of [-1,1]){const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(109+sign*15,91,23),new THREE.Vector3(109+sign*35,96,21),new THREE.Vector3(109+sign*54,75,15),new THREE.Vector3(109+sign*50,58,11)]);const cg=new THREE.TubeGeometry(curve,24,1.5,8,false);owned.push(cg);const mesh=new THREE.Mesh(cg,cord);mesh.castShadow=true;tray.add(mesh)}
   for(let i=0;i<3;i++){const cg=new THREE.CylinderGeometry(15,15,3,48);owned.push(cg);const coin=new THREE.Mesh(cg,metal);coin.rotation.x=Math.PI/2;coin.position.set(70+39*i,-24,26.5);coin.castShadow=coin.receiveShadow=true;tray.add(coin)}
   // A provisional engraved coil on both sides of the collectible metal tile.
   function coilMaterial(reverse){const c=document.createElement('canvas');c.width=256;c.height=366;const cx=c.getContext('2d');cx.fillStyle='#c8c8c8';cx.fillRect(0,0,256,366);cx.strokeStyle='#444444';cx.lineWidth=5;cx.lineCap='round';cx.beginPath();for(let i=0;i<=280;i++){const a=i/280*Math.PI*6,r=4+i/280*82,x=128+Math.cos(reverse?-a:a)*r,y=(reverse?150:183)+Math.sin(reverse?-a:a)*r;if(i===0)cx.moveTo(x,y);else cx.lineTo(x,y)}cx.stroke();if(reverse){cx.font='29px Georgia';cx.fillStyle='#444444';cx.textAlign='center';cx.fillText('Vignette',128,304)}const tex=new THREE.CanvasTexture(c);owned.push(tex);const mat=metal.clone();mat.bumpMap=tex;mat.bumpScale=.25;materials.push(mat);return mat}
   board(tray,22.225,31.75,3,109,-60,26.5,[metal,metal,metal,metal,coilMaterial(false),coilMaterial(true)]);
   for(let i=0;i<2;i++)board(tray,320,22,3,0,-94,23.5+3*i,wood);
  }
 }
 return {rig,closed,fit,dispose:()=>{owned.forEach(x=>x.dispose());materials.forEach(x=>x.dispose())}};
}
