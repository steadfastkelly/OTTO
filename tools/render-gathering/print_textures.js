// Captures the print proofs in docs/packaging as textures for the packaging renderer.
// Usage: node print_textures.js  (from anywhere). Writes vignette-v4/renders/shuffler-print.webp and guide-card.webp.
// Shuffler atlas: two columns (front, back) by four rows (E, S, W, N), 700 × 500 px a cell, no die line, square corners.
const {chromium}=require('playwright'),path=require('path');
const root=path.resolve(__dirname,'../..'),fs=require('fs'),{execFileSync}=require('child_process');
(async()=>{const b=await chromium.launch();
 const grab=async(page,scale)=>{const p=await b.newPage({deviceScaleFactor:scale});await p.goto('file://'+path.join(root,page),{waitUntil:'load',timeout:30000});await p.evaluate(()=>document.fonts.ready);
  const c=p.locator('.card'),n=await c.count(),out=[];for(let i=0;i<n;i++)out.push(await c.nth(i).screenshot());await p.close();return out};
 const sh=await grab('docs/packaging/shufflers/index.html#flat',700/672),guide=await grab('docs/packaging/guide-card/index.html',1400/672);
 const tmp=fs.mkdtempSync('/tmp/print-');sh.forEach((buf,i)=>fs.writeFileSync(`${tmp}/s${i}.png`,buf));fs.writeFileSync(`${tmp}/g.png`,guide[0]);
 execFileSync('python3',['-I','-c',`import sys;from PIL import Image
t,o=sys.argv[1],sys.argv[2];a=Image.new('RGB',(1400,2000))
for i in range(8):a.paste(Image.open(f'{t}/s{i}.png').convert('RGB').resize((700,500)),((i%2)*700,(i//2)*500))
a.save(o+'/shuffler-print.webp',quality=88);Image.open(t+'/g.png').convert('RGB').resize((1400,1000)).save(o+'/guide-card.webp',quality=88)`,tmp,path.join(root,'vignette-v4/renders')]);
 await b.close();console.log('wrote shuffler-print.webp, guide-card.webp')})();
