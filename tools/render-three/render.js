// Offline frame renderer: drives the hero's own three.js scene (vignette-v5/index.html?render) so the turn, dealer and set
// frames use exactly the hero's materials and light (owner, 2026-12-14). Usage:
//   node render.js <shot> <outDir> <width> <height> [from] [to]
// Needs Playwright with Chromium, and three@0.160.1 under NM (default /tmp/nm/node_modules) because the page imports it from jsdelivr.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const [,,shot,out,Wd,Hd,from='0',to]=process.argv,ROOT=path.resolve(__dirname,'../..'),NM=process.env.NM||'/tmp/nm/node_modules';
const shots=require('./shots.js');
(async()=>{
 const spec=shots[shot];if(!spec)throw Error('unknown shot '+shot);
 fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:800,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.route(/cdn\.jsdelivr\.net/,async r=>{const m=r.request().url().match(/npm\/([^@]+)@[^/]+\/(.*)$/);try{await r.fulfill({path:NM+'/'+m[1]+'/'+m[2]})}catch(e){r.abort()}});
 await p.route(/^http:\/\/otto\.local\//,r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';r.fulfill({path:ROOT+decodeURIComponent(f)}).catch(()=>r.abort())});
 await p.goto('http://otto.local/vignette-v5/?render',{waitUntil:'load'});
 await p.waitForFunction(()=>window.ottoRender,null,{timeout:120000});
 if(process.env.LIGHT_P)await p.evaluate(`window.LIGHT_P=${+process.env.LIGHT_P}`);if(process.env.LIGHT_Q)await p.evaluate(`window.LIGHT_Q=${+process.env.LIGHT_Q}`);
 await p.evaluate(`(${spec.setup.toString().startsWith("async")?"async function "+spec.setup.toString().slice(6):"function "+spec.setup.toString()})(window.ottoRender,${+Wd},${+Hd})`);
 await p.evaluate(()=>{const r=window.ottoRender,white=new r.THREE.MeshBasicMaterial({color:0xffffff});r.shoot=()=>{const {renderer,scene,cam}=r;renderer.setClearColor(0x0c101a,1);renderer.render(scene,cam);const a=renderer.domElement.toDataURL('image/png');const bg=scene.background;scene.overrideMaterial=white;scene.background=null;renderer.setClearColor(0,0);renderer.render(scene,cam);const m=renderer.domElement.toDataURL('image/png');scene.overrideMaterial=null;scene.background=bg;renderer.setClearColor(0x0c101a,1);return [a,m]}});
 if(process.env.EVAL)await p.evaluate(process.env.EVAL);
 const N=spec.frames,last=to===undefined?N-1:+to;
 for(let i=+from;i<=last;i++){
  const [url,mask]=await p.evaluate(`(function ${spec.frame.toString()})(window.ottoRender,${i},${N})`),n=String(i).padStart(3,'0');
  fs.writeFileSync(path.join(out,'f'+n+'.png'),Buffer.from(url.split(',')[1],'base64'));fs.writeFileSync(path.join(out,'m'+n+'.png'),Buffer.from(mask.split(',')[1],'base64'));
  if(i%12===0)console.log('frame',i);
 }
 if(errs.length)console.log('errors',errs);await b.close();console.log('DONE');
})().catch(e=>{console.error(e);process.exit(1)});
