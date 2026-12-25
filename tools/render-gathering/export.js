// Export the page's 3D stills (each canvas data-shot scene as built in product-details.js) to GLB plus a JSON of its lights, background and frame, for render.py.
// Usage: node export.js <outdir> [shot,shot,...]. SHOT_AS=<shot> stands that pose in for package-knolling, for poses with no still on the page (the unboxing film). Serves the repo, turns each <img data-shot> back into its canvas, and grabs each scene just before it would be drawn.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../..'),outdir=process.argv[2],want=(process.argv[3]||'').split(',').filter(Boolean);
const types={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.json':'application/json','.webp':'image/webp'};
const server=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}
 if(f.endsWith('product-details.js'))d=d.toString().replace('const savedDirection=','if(window.__grab)await window.__grab(name,studio,camera,canvas);const savedDirection=');
 if(f.endsWith('vignette-v4/index.html')&&process.env.SHOT_AS)d=d.toString().replace('data-shot="package-knolling"','data-shot="'+process.env.SHOT_AS+'"');
 if(f.endsWith('vignette-v4/index.html'))d=d.toString().replace(/<img class="product-shot([^"]*)" data-shot="([a-z-]+)"[^>]*?width="(\d+)" height="(\d+)"[^>]*>/g,'<canvas class="product-shot$1" data-shot="$2" width="$3" height="$4"></canvas>').replace(/<picture>(?:<source[^>]*>)*(<canvas[^>]*><\/canvas>)<\/picture>/g,'$1');
 r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 fs.mkdirSync(outdir,{recursive:true});
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1440,height:900}});
 pg.on('pageerror',e=>console.log('ERR',e.message));
 const parts={};await pg.exposeFunction('__chunk',(n,c)=>{(parts[n]=parts[n]||[]).push(c)});
 await pg.exposeFunction('__meta',(n,j)=>{fs.writeFileSync(path.join(outdir,n+'.json'),j);fs.writeFileSync(path.join(outdir,n+'.glb'),Buffer.concat(parts[n].map(c=>Buffer.from(c,'base64'))));console.log('saved',n,fs.statSync(path.join(outdir,n+'.glb')).size)});
 await pg.addInitScript(want=>{window.__grabbed=[];window.__grab=async(name,studio,camera,canvas)=>{
  if(want.length&&!want.includes(name))return;
  const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');const THREE=await import('three');
  studio.updateMatrixWorld(true);const lights=[];
  studio.traverse(o=>{if(!o.isLight)return;const p=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld),t=o.target?new THREE.Vector3().setFromMatrixPosition(o.target.matrixWorld):new THREE.Vector3();
   lights.push({type:o.type,color:o.color.getHex(),intensity:o.intensity,position:p.toArray(),target:t.toArray(),angle:o.angle||0})});
  const scene=new THREE.Scene();const copy=studio.clone(true);
  const swap=[];copy.traverse(o=>{if(o.isInstancedMesh)swap.push(o)});
  for(const im of swap){const g=new THREE.Group();const m=new THREE.Matrix4();for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);const mesh=new THREE.Mesh(im.geometry,im.material);mesh.applyMatrix4(m);g.add(mesh)}g.applyMatrix4(im.matrix);im.parent.add(g);im.parent.remove(im)}
  const drop=[];copy.traverse(o=>{if(o.isLight)drop.push(o)});drop.forEach(l=>l.parent&&l.parent.remove(l));
  scene.add(copy);const cam=camera.clone();cam.name='still_camera';scene.add(cam);
  const glb=new Uint8Array(await new GLTFExporter().parseAsync(scene,{binary:true,maxTextureSize:4096}));
  for(let i=0;i<glb.length;i+=4e6){let s='';const part=glb.subarray(i,i+4e6);for(let j=0;j<part.length;j+=8192)s+=String.fromCharCode.apply(null,part.subarray(j,j+8192));await window.__chunk(name,btoa(s))}
  const bg=studio.background&&studio.background.isColor?studio.background.getHex():null;
  const u=camera.userData||{},focus=u.focus?camera.position.distanceTo(new THREE.Vector3(...u.focus)):null;
  await window.__meta(name,JSON.stringify({name,width:canvas.width,height:canvas.height,fov:camera.fov,lights,background:bg,focus,fstop:u.fstop||null,window:u.window||null}));window.__grabbed.push(name)}},want);
 await pg.goto(`http://localhost:${server.address().port}/vignette-v4/`);await pg.waitForTimeout(5000);
 const shots=await pg.evaluate(w=>[...document.querySelectorAll('canvas[data-shot]')].map(c=>c.dataset.shot).filter(n=>!w.length||w.includes(n)),want);
 for(const n of shots){await pg.evaluate(n=>document.querySelector(`[data-shot="${n}"]`).scrollIntoView(),n);await pg.waitForFunction(n=>window.__grabbed.includes(n),n,{timeout:400000})}
 await b.close();server.close();});
