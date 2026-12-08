// Export the section 06 table scene (studio group as built for the still) to GLB, unchanged placement. Dev-only: patches product-details.js in flight.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../..'),out=process.argv[2];
const types={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
const server=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}
 if(f.endsWith('product-details.js')){d=d.toString().replace('const savedDirection=','if(table&&window.__grab)await window.__grab(studio,camera);const savedDirection=');}
 r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1440,height:900}});
 pg.on('pageerror',e=>console.log('ERR',e.message));
 let chunks=[];await pg.exposeFunction('__chunk',c=>{chunks.push(c)});
 await pg.addInitScript(()=>{window.__grab=async(studio,camera)=>{
  const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');const THREE=await import('three');
  const scene=new THREE.Scene();const copy=studio.clone(true);
  const swap=[];copy.traverse(o=>{if(o.isInstancedMesh)swap.push(o)});
  for(const im of swap){const g=new THREE.Group();g.name='inst';const m=new THREE.Matrix4();for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);const mesh=new THREE.Mesh(im.geometry,im.material);mesh.applyMatrix4(m);g.add(mesh)}g.applyMatrix4(im.matrix);im.parent.add(g);im.parent.remove(im)}
  const lights=[];copy.traverse(o=>{if(o.isLight)lights.push(o)});lights.forEach(l=>l.parent.remove(l));
  scene.add(copy);const cam=camera.clone();cam.name='still_camera';scene.add(cam);
  const glb=await new GLTFExporter().parseAsync(scene,{binary:true,maxTextureSize:4096});
  const bytes=new Uint8Array(glb);const step=4e6;for(let i=0;i<bytes.length;i+=step){let s='';const part=bytes.subarray(i,i+step);for(let j=0;j<part.length;j+=8192)s+=String.fromCharCode.apply(null,part.subarray(j,j+8192));await window.__chunk(btoa(s))}
  window.__done=true;}});
 await pg.goto(`http://localhost:${server.address().port}/vignette-v4/`);await pg.waitForTimeout(5000);
 await pg.evaluate(()=>document.getElementById('gathering').scrollIntoView());
 await pg.waitForFunction(()=>window.__done,null,{timeout:400000});
 fs.writeFileSync(out,Buffer.concat(chunks.map(c=>Buffer.from(c,'base64'))));console.log('bytes',fs.statSync(out).size);
 await b.close();server.close();});
