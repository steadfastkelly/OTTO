const {chromium}=require('playwright');
(async()=>{
 const out=process.argv[2],port=process.argv[3]||8000;
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const logs=[];page.on('console',m=>{if(m.type()==='error')logs.push(m.text())});page.on('pageerror',e=>logs.push('PAGEERROR '+e.message));page.on('requestfailed',r=>logs.push('REQFAIL '+r.url()));
 await page.goto(`http://127.0.0.1:${port}/vignette-v4/`,{waitUntil:'load'});
 await page.waitForTimeout(6000);
 await page.screenshot({path:out+'/hero.png'});
 const shots=await page.$$eval('[data-shot]',els=>els.map(e=>e.dataset.shot));
 const res={};
 for(const s of shots){
  const el=await page.$(`[data-shot="${s}"]`);
  if(!el){res[s]='gone';continue}
  try{await el.scrollIntoViewIfNeeded()}catch(e){res[s]='canvas replaced before scroll (error)';continue}
  try{await page.waitForFunction(n=>{const c=document.querySelector(`[data-shot="${n}"]`);return !c||c.dataset.rendered==='true'||c.dataset.rendered==='error'},s,{timeout:120000})}catch(e){res[s]='timeout';continue}
  const st=await page.evaluate(n=>{const c=document.querySelector(`canvas[data-shot="${n}"]`);return c?{error:c.dataset.error,rendered:c.dataset.rendered,contrast:c.dataset.contrast,url:c.toDataURL('image/png')}:null},s);
  if(st){require('fs').writeFileSync(`${out}/${s}.png`,Buffer.from(st.url.split(',')[1],'base64'));res[s]={rendered:st.rendered,contrast:st.contrast,error:st.error}}else res[s]='canvas replaced (error)';
 }
 console.log(JSON.stringify({res,logs},null,1));
 await browser.close();
})();
