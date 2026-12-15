// Shot definitions for render.js. setup(r,w,h) runs once in the page; frame(r,i,n) poses frame i and returns a PNG data URL.
// Both are serialised into the page, so they may only use their arguments.
// Every frame is shot twice: the picture, opaque over the page colour, and a white coverage mask. Rendering the picture
// over a transparent clear made three's transmission carry the clear alpha into the amber, which washed its edges cream
// once un-premultiplied. merge.py turns the pair into a straight-alpha frame.
module.exports={
 // Tile turn: from the hero's resting pose, Joker face, through the edge (ivory, navy, amber left to right), to the amber back,
 // turning about the vertical under the hero's reverse lighting.
 turn:{frames:144,
  setup(r,w,h){const {renderer,scene,cam,hero}=r;scene.background=null;renderer.setClearColor(0x0c101a,1);renderer.setPixelRatio(1);renderer.setSize(w,h,false);
   cam.aspect=w/h;cam.position.set(0,0,75);cam.lookAt(0,0,0);cam.updateProjectionMatrix();
   hero.root.position.set(0,0,0);hero.root.scale.setScalar(.93);hero.layers.forEach(l=>l.position.z=0);hero.layers[2].children[1].position.z=0;hero.root.visible=true;
   // Soften the key light's glint on the navy edge while the tile turns (owner, 2026-12-15: "too harsh"): a rougher edge spreads the same light wider and dimmer. Render only.
   const k=+(window.EDGE_SOFT??1.9);hero.root.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>{if(m.color&&m.color.getHex()===0x171839&&!m.userData.soft){m.userData.soft=1;m.roughness*=k;m.clearcoatRoughness*=k}});
    // the amber's side and bevel (first material of the shell) carries the brightest glint: widen it the same way
    if(o.isMesh&&Array.isArray(o.material)&&o.material.length===3&&o.material[0].transmission&&!o.material[0].userData.soft){const b=o.material[0];b.userData.soft=1;const a=+(window.BEVEL_SOFT??3);b.roughness=Math.min(1,Math.max(b.roughness,.05)*a);if(b.clearcoat)b.clearcoatRoughness=Math.min(1,Math.max(b.clearcoatRoughness,.05)*a)}})},
  frame(r,i,n){const {renderer,scene,cam,hero}=r,t=i/(n-1),s=t*t*(3-2*t);
   hero.spin.rotation.set(-.28,-.36,-.26);hero.root.rotation.set(0,-Math.PI*t,0);r.state(window.LIGHT_P??0,window.LIGHT_Q??0);r.lights.rimLight.intensity=window.RIM??.25;/* the hero's own front studio, held fixed: deeper amber and a darker groove (owner, 2026-12-14) *//* one fixed studio for the whole turn: lights that move with the scroll made the tile pulse brighter and darker; the hero's warm rim, at full strength, flared off the bronze through the amber edge */return r.shoot()}},

 // Dealer tile: bronze-finished steel, 4.4 mm thick with a 0.3 mm eased edge, the Otto mark engraved on one face and DEALER on
 // the other, built from the same groove profile, cavity shading and bronze as the hero's amber back. Mark face first, through
 // the edge, to DEALER, in the same studio as the tile turn.
 dealer:{frames:120,
  async setup(r,w,h){const {THREE,renderer,scene,cam,hero,W,H,R}=r;scene.background=null;renderer.setClearColor(0x0c101a,1);renderer.setPixelRatio(1);renderer.setSize(w,h,false);
   cam.aspect=w/h;cam.position.set(0,0,75);cam.lookAt(0,0,0);cam.updateProjectionMatrix();hero.root.visible=false;
   const D=4.4,E=.3,DEPTH=.35,a=W/2-E,b=H/2-E,rr=R-E,STEP=.025;
   const clamp=(x,y)=>{let cx=Math.min(Math.abs(x),a),cy=Math.min(Math.abs(y),b);const qx=Math.max(cx-(a-rr),0),qy=Math.max(cy-(b-rr),0),d=Math.hypot(qx,qy);if(d>rr){cx=(a-rr)+qx*rr/d;cy=(b-rr)+qy*rr/d}return [Math.sign(x)*cx,Math.sign(y)*cy]};
   // A height-field face over the whole flat of the tile, its outline clamped to the rounded edge so it closes on the body.
   const cap=(profile,pw,ph,sign)=>{const nx=Math.ceil(2*a/STEP),ny=Math.ceil(2*b/STEP),pos=[],uv=[],idx=[],z=sign*D/2,m=profile.data;
    const val=(x,y)=>{const u=Math.max(0,Math.min(pw-1,(x/W+.5)*pw-.5)),v=Math.max(0,Math.min(ph-1,(.5-y/H)*ph-.5)),ix=Math.floor(u),iy=Math.floor(v),fx=u-ix,fy=v-iy,at=(i,j)=>m[(Math.min(ph-1,j)*pw+Math.min(pw-1,i))*4]/255;return (at(ix,iy)*(1-fx)+at(ix+1,iy)*fx)*(1-fy)+(at(ix,iy+1)*(1-fx)+at(ix+1,iy+1)*fx)*fy};
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x0=-a+2*a*i/nx,y0=-b+2*b*j/ny,[x,y]=clamp(x0,y0),edge=i===0||j===0||i===nx||j===ny||x!==x0||y!==y0;pos.push(x,y,z-sign*(edge?0:DEPTH*val(x,y)));uv.push(x/W+.5,y/H+.5)}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=j*(nx+1)+i,q=p+1,s2=q+nx+1,t=p+nx+1;if(sign>0)idx.push(p,q,s2,p,s2,t);else idx.push(p,s2,q,p,t,s2)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const mat=r.bronze.clone();r.cavityMaterial(mat,profile,DEPTH,sign,r.grooveFillet);
    mat.customProgramCacheKey=()=>'otto-dealer-face-'+sign;return new THREE.Mesh(g,mat)};
   const shape=new THREE.Shape(),sx=a-rr,sy=b-rr;shape.moveTo(-sx,-b);shape.lineTo(sx,-b);shape.absarc(sx,-sy,rr,-Math.PI/2,0);shape.lineTo(a,sy);shape.absarc(sx,sy,rr,0,Math.PI/2);shape.lineTo(-sx,b);shape.absarc(-sx,sy,rr,Math.PI/2,Math.PI);shape.lineTo(-a,-sy);shape.absarc(-sx,-sy,rr,Math.PI,1.5*Math.PI);
   const body=new THREE.ExtrudeGeometry(shape,{depth:D-2*E,bevelEnabled:true,bevelThickness:E,bevelSize:E,bevelSegments:6,curveSegments:24});body.translate(0,0,-(D-2*E)/2);
   const hidden=new THREE.MeshBasicMaterial({visible:false}),side=r.bronze.clone();
   const g=new THREE.Group(),spin=new THREE.Group();g.add(spin);spin.add(new THREE.Mesh(body,[hidden,side]));
   // Faces: the mark as on the amber back (drawn mirrored, read from -z), DEALER in the brand's Jost on +z.
   {// The mark from the brand guide's vector (mark-brand.svg), cut the same way as DEALER. The page's mark is a pixel trace whose stair-steps read as a rough,
    // jittery engraving on polished steel (owner, 2026-12-14).
    const im=await r.imageOf(await (await fetch('/tools/render-three/mark-brand.svg')).text()),mc=document.createElement('canvas');mc.width=r.mark.w*2;mc.height=r.mark.h*2;const mx=mc.getContext('2d');const mw=mc.width*.64;
    mx.translate(mc.width,0);mx.scale(-1,1);mx.drawImage(im,(mc.width-mw)/2,(mc.height-mw)/2,mw,mw);const d=mx.getImageData(0,0,mc.width,mc.height).data;
        spin.add(cap(r.cutProfile(d,mc.width,mc.height,3,r.grooveFillet),mc.width,mc.height,-1))}
   await document.fonts.load('500 200px Jost');const c=document.createElement('canvas');c.width=r.mark.w*2;c.height=r.mark.h*2;const x=c.getContext('2d');
   x.fillStyle='#fff';x.font='500 '+Math.round(c.width*.135)+'px Jost';x.textAlign='center';x.textBaseline='middle';x.letterSpacing=Math.round(c.width*.018)+'px';x.fillText('DEALER',c.width/2,c.height/2);
   const px=x.getImageData(0,0,c.width,c.height).data;spin.add(cap(r.cutProfile(px,c.width,c.height,3,r.grooveFillet),c.width,c.height,1));
   g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(g);r.dealer={root:g,spin};g.scale.setScalar(.93)},
  frame(r,i,n){const t=i/(n-1);r.dealer.spin.rotation.set(-.28,-.36,-.26);r.dealer.root.rotation.set(0,Math.PI*(1-t),0);
   r.state(1,0);r.lights.rimLight.intensity=.25;return r.shoot()}},

 // The set, as four rows of ten for the "Distinct by design" board: the same tile model, faces and collection light as the
 // hero's Set stage. Row 4 ends on a blank and on one tile turned to its amber back. Frame i is row i+1. Orthographic, so the
 // ten tiles in a row match. Faces come from handoff/assets/tiles.
 set:{frames:4,
  async setup(r,w,h){const {THREE,renderer,scene,hero,W,H,T}=r;scene.background=null;renderer.setPixelRatio(1);renderer.setSize(w,h,false);hero.root.visible=false;
   const rows=[['1Crak','2Crak','3Crak','4Crak','5Crak','6Crak','7Crak','8Crak','9Crak','RedDragon'],['1Bam','2Bam','3Bam','4Bam','5Bam','6Bam','7Bam','8Bam','9Bam','GreenDragon'],
    ['1Dot','2Dot','3Dot','4Dot','5Dot','6Dot','7Dot','8Dot','9Dot','SoapDragon'],['NorthWind','EastWind','WestWind','SouthWind','Flower1','Flower1','Joker1','Joker1','Blank','Back']];
   for(const n of new Set(rows.flat()))if(!r.art[n]&&n!=='Back'&&n!=='Blank')r.art[n]=await (await fetch('/handoff/assets/tiles/'+n+'.svg')).text();
   r.art.Blank='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140"><rect x="49" y="69" width=".02" height=".02" fill="#000" fill-opacity=".004"/></svg>';
   const gap=1.7,pitch=W+gap,half=5*pitch*1.025,aspect=w/h,cam=new THREE.OrthographicCamera(-half,half,half/aspect,-half/aspect,1,400);cam.position.set(0,0,150);cam.lookAt(0,0,0);r.setCam=cam;
   const sw=r.lights.setWash;Object.assign(sw.shadow.camera,{left:-140,right:140,top:60,bottom:-60});sw.shadow.mapSize.set(4096,1024);sw.shadow.camera.updateProjectionMatrix();
   r.rows=[];for(const names of rows){const g=new THREE.Group();g.visible=false;scene.add(g);
    for(const [k,n] of names.entries()){const t=await r.tile(n==='Back'?'Joker1':n,1024);t.root.position.set((k-4.5)*pitch,0,0);t.spin.rotation.set(0,0,0);if(n==='Back'){t.spin.rotation.set(0,Math.PI,0);/* head-on bronze mirrors the dark room: lift its reflections so the back reads as clear amber over bronze */const bz=r.bronze.clone();bz.envMapIntensity=(r.bronze.envMapIntensity||1)*+(window.BZ||5);t.root.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(m=>m===r.bronze?bz:m):(o.material===r.bronze?bz:o.material)});r.backTile=t.root}
     t.root.traverse(o=>{if(o.isMesh){const ms=[].concat(o.material);o.castShadow=ms.every(v=>!v.transmission);o.receiveShadow=true}});g.add(t.root)}
    r.rows.push(g)}},
  frame(r,i,n){r.rows.forEach((g,k)=>g.visible=k===i);r.state(window.LIGHT_P??.3,window.LIGHT_Q??1);r.lights.rimLight.intensity=.25;
  // One soft light above the top-left corner of the whole 4x10 board (owner, 2026-12-15): each tile sees it from a slightly different angle, the engraving
  // shadows fall down-right, and the rounded edges fall off into shade instead of the diagonal wash, which made the faces read as dished.
  if(!window.SET_WASH){const {THREE}=r,L=r.lights,rowY=(1.5-i)*(r.H+2.5),pos=new THREE.Vector3(+(window.LX??-170),+(window.LY??120)-rowY,+(window.LZ??140));
   L.setWash.intensity=0;L.setWash.castShadow=false;r.setWashMix.value=0;L.rimLight.intensity=0;L.keyLight.intensity=+(window.KEY??.35);L.fillLight.intensity=+(window.FILL??.18);
   const sp=L.cornerKey;sp.position.copy(pos);sp.target.position.set(0,-rowY*.15,0);sp.target.updateMatrixWorld();sp.angle=Math.PI/3;sp.penumbra=1;sp.decay=2;
   sp.intensity=+(window.SPOT??120000);sp.castShadow=true;sp.shadow.mapSize.set(4096,4096);sp.shadow.radius=+(window.SOFT??6);sp.shadow.blurSamples=16;sp.shadow.bias=-.0004;sp.shadow.camera.near=60;sp.shadow.camera.far=500;sp.shadow.camera.updateProjectionMatrix();
   r.cutSpotPosition.copy(pos);r.cutSpotMix.value=+(window.CUTSPOT??.6);r.cutLightDirection.copy(pos).sub(new THREE.Vector3(0,-rowY*.15,0)).normalize()}// Row 4: the back tile's amber refracts less, so screen-space transmission stops pulling the dark page in at its right edge. Only this row shows amber
  // face-on, so the shared material is changed for this frame and put back.
  const thin=[];if(i===3&&r.backTile)r.backTile.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>{if(m.transmission&&!thin.some(x=>x[0]===m)){thin.push([m,m.thickness]);m.thickness*=+(window.THIN||.6)}})});
  const c=r.cam;r.cam=r.setCam;const out=r.shoot();r.cam=c;thin.forEach(([m,v])=>m.thickness=v);return out}},
};
