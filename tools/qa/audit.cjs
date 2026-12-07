const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const out=process.argv[2];const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--no-sandbox']});
const report={};
for(const [w,h] of [[390,844],[768,1024],[1440,900]]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});const errs=[],reqs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 p.on('response',async r=>{try{const buf=await r.body();reqs.push([r.url().replace(/^https?:\/\//,'').slice(0,70),buf.length,r.headers()['content-encoding']||''])}catch(e){}});
 await p.addInitScript(()=>{window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true});window.__lcp=0;new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lcp=[Math.round(e.startTime),e.element?.tagName,(e.element?.textContent||'').slice(0,30)]}).observe({type:'largest-contentful-paint',buffered:true})});
 await p.goto('http://127.0.0.1:8002/vignette-v4/',{waitUntil:'load'});await p.waitForTimeout(5000);
 const total=await p.evaluate(()=>document.documentElement.scrollHeight);
 const r={total,errs};
 if(w===390){
  r.vitals=await p.evaluate(()=>({cls:+window.__cls.toFixed(4),lcp:window.__lcp,nav:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0)}));
  r.requests=reqs.sort((a,b)=>b[1]-a[1]).slice(0,14);r.bytes=reqs.reduce((s,x)=>s+x[1],0);r.count=reqs.length;
  r.dom=await p.evaluate(()=>{
   const lum=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
   const parse=s=>{const m=s.match(/[\d.]+/g);return m?m.map(Number):null};
   const bgOf=el=>{for(let e=el;e;e=e.parentElement){const c=parse(getComputedStyle(e).backgroundColor);if(c&&(c[3]===undefined||c[3]>.9))return c}return [255,255,255]};
   const texts=[];const seen=new Set();
   for(const el of document.querySelectorAll('body *')){if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')continue;const fg=parse(cs.color),bg=bgOf(el);const L1=lum(fg),L2=lum(bg);const ratio=+((Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05)).toFixed(2);const size=parseFloat(cs.fontSize);const key=cs.color+bg+size;if(seen.has(key))continue;seen.add(key);texts.push({t:el.textContent.trim().slice(0,28),tag:el.tagName,size,weight:cs.fontWeight,fam:cs.fontFamily.split(',')[0],ratio,op:cs.opacity})}
   const heads=[...document.querySelectorAll('h1,h2,h3,h4')].map(h=>h.tagName+': '+h.textContent.trim().slice(0,40));
   const inter=[...document.querySelectorAll('a,button,input,select,summary,[tabindex]')].map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,type:e.type||'',text:(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,26),href:e.getAttribute('href'),w:Math.round(r.width),h:Math.round(r.height),label:e.getAttribute('aria-label')}});
   return {title:document.title,lang:document.documentElement.lang,desc:document.querySelector('meta[name=description]')?.content,og:!!document.querySelector('meta[property="og:image"]'),landmarks:['header','nav','main','footer'].map(t=>t+':'+document.querySelectorAll(t).length),heads,inter,texts,imgs:[...document.images].map(i=>({alt:i.alt,w:i.getAttribute('width'),lazy:i.loading,src:i.src.slice(0,40)})),reduced:[...document.styleSheets].some(s=>{try{return [...s.cssRules].some(r=>r.conditionText?.includes('prefers-reduced-motion'))}catch(e){return false}}),fonts:[...document.fonts].map(f=>f.family+' '+f.weight+' '+f.style+' '+f.status),links:[...document.querySelectorAll('link[rel]')].map(l=>l.rel+' '+(l.href||'').slice(0,60)),scripts:[...document.scripts].map(s=>(s.src||'inline '+s.textContent.length).slice(0,70)+(s.type?' ['+s.type+']':''))}});
  // keyboard walk
  await p.evaluate(()=>scrollTo(0,0));const walk=[];for(let i=0;i<22;i++){await p.keyboard.press('Tab');walk.push(await p.evaluate(()=>{const e=document.activeElement,cs=getComputedStyle(e),r=e.getBoundingClientRect();return e.tagName+' "'+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,18)+'" outline:'+cs.outlineStyle+' '+cs.outlineWidth+' '+cs.outlineColor+' shadow:'+(cs.boxShadow!=='none')+' inView:'+(r.top>=0&&r.bottom<=innerHeight)}))}
  r.walk=walk;
 }
 // viewport steps
 const steps=Math.min(26,Math.ceil(total/h));const stepPx=(total-h)/(steps-1);
 for(let i=0;i<steps;i++){await p.evaluate(y=>scrollTo(0,y),Math.round(i*stepPx));await p.waitForTimeout(w===1440?1500:900);try{await p.screenshot({path:`${out}/${w}-${String(i).padStart(2,'0')}.jpg`,type:'jpeg',quality:60,timeout:150000})}catch(e){r.shotFail=(r.shotFail||0)+1}}
 r.steps=steps;
 fs.writeFileSync(out+'/report.json',JSON.stringify({...report,[w]:r},null,1));
 report[w]=r;await p.close()}
// reduced motion
const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await p.goto('http://127.0.0.1:8002/vignette-v4/',{waitUntil:'load'});await p.waitForTimeout(4000);await p.screenshot({path:out+'/reduced-0.jpg',type:'jpeg',quality:60,timeout:150000}).catch(()=>{});await p.evaluate(()=>scrollTo(0,2500));await p.waitForTimeout(1500);await p.screenshot({path:out+'/reduced-1.jpg',type:'jpeg',quality:60,timeout:150000}).catch(()=>{});
fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,1));await b.close()})();
