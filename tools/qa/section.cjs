const {chromium}=require('playwright');
(async()=>{const out=process.argv[2];const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--no-sandbox']});
for(const [w,h] of [[1440,900]]){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://127.0.0.1:8002/vignette-v4/',{waitUntil:'load'});await p.waitForTimeout(4000);
for(const s of ['package-closed','package-covered','package-open']){await p.evaluate(n=>document.querySelector(`[data-shot="${n}"]`).scrollIntoView({block:'center'}),s);await p.waitForFunction(n=>['true','error'].includes(document.querySelector(`[data-shot="${n}"]`).dataset.rendered),s,{timeout:400000})}
const fit=await p.evaluate(()=>{const c=document.querySelector('[data-shot="package-open"]');return {fit:JSON.parse(c.dataset.packagingFit||'{}').totalHeight,overflow:document.documentElement.scrollWidth>innerWidth,states:[...document.querySelectorAll('.product-shot')].map(c=>c.dataset.shot+':'+c.dataset.rendered)}});
await p.locator('#presentation').screenshot({path:`${out}/presentation-${w}.png`});console.log(w,JSON.stringify(fit),errs);await p.close()}
await b.close()})();
