// Crops of each content element type in context, so the reader view can be eyeballed per note.
const {chromium}=require(process.env.PW||'playwright');
const fs=require('node:fs');const path=require('node:path');
const base=process.env.BASE||'http://localhost:8765';
const inv=require('./inventory.json');
const dir=path.join(__dirname,'shots',process.env.TAG||'before');fs.mkdirSync(dir,{recursive:true});
const selectors=(process.env.SEL||'blockquote,figcaption,table,hr,h4,mark,abbr,s,iframe,.bigger,.pixelated,ol,ul').split(',');
const only=process.env.SLUGS?.split(',');
(async()=>{const browser=await chromium.launch({channel:'chrome'});
for(const width of (process.env.W||'1440,390').split(',').map(Number)){const ctx=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1});await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());const page=await ctx.newPage();
 for(const slug of Object.keys(inv)){if(only&&!only.includes(slug))continue;const has=selectors.filter(s=>page&&true);let loaded=false;
  for(const sel of selectors){const tag=sel.replace(/^\./,'');if(!only&&!inv[slug][1440].tags[tag]&&!inv[slug][1440].legacy.some(c=>c.split(' ').includes(tag)))continue;
   if(!loaded){await page.goto(`${base}/posts/${slug}/`);await page.evaluate(async()=>{await document.fonts.ready;for(const i of document.querySelectorAll('.prose img')){i.loading='eager';await i.decode().catch(()=>{})}});loaded=true}
   const el=page.locator(`.prose ${sel}`).first();if(!await el.count())continue;
   const box=await el.evaluate(e=>{const t=e.closest('.prose > *')||e;t.scrollIntoView({block:'start'});const b=t.getBoundingClientRect();const p=document.querySelector('.prose').getBoundingClientRect();return {x:Math.max(0,p.left-16),y:Math.max(0,b.top+scrollY-120),w:Math.min(p.width+32,innerWidth),h:Math.min(b.height+240,1400)}});
   await page.screenshot({path:path.join(dir,`${tag}-${slug}-${width}.png`),clip:{x:box.x,y:box.y,width:box.w,height:box.h},fullPage:true});}
 }
 await ctx.close();}
await browser.close();})();
