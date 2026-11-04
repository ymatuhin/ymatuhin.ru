// Inventory of content elements in every note: what is there and what looks broken.
const {chromium}=require(process.env.PW||'playwright');
const fs=require('node:fs');const path=require('node:path');
const base=process.env.BASE||'http://localhost:8765';
const slugs=fs.readdirSync('_site/posts',{withFileTypes:true}).filter(d=>d.isDirectory()&&fs.existsSync(`_site/posts/${d.name}/index.html`)&&fs.readFileSync(`_site/posts/${d.name}/index.html`,'utf8').includes('<main class="note"')).map(d=>d.name).sort();
(async()=>{const browser=await chromium.launch({channel:'chrome'});const out={};
for(const width of [390,1440]){const ctx=await browser.newContext({viewport:{width,height:900}});await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());const page=await ctx.newPage();
 for(const slug of slugs){await page.goto(`${base}/posts/${slug}/`);await page.evaluate(async()=>{await document.fonts.ready;for(const i of document.querySelectorAll('.prose img')){i.loading='eager';await i.decode().catch(()=>{})}});
  const f=await page.evaluate(()=>{const prose=document.querySelector('.prose');const pr=prose.getBoundingClientRect();const vw=document.documentElement.clientWidth;
   const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.width),Math.round(b.height)]};
   const tags={};for(const e of prose.querySelectorAll('*'))tags[e.localName]=(tags[e.localName]||0)+1;
   const imgs=[...prose.querySelectorAll('img')].map(i=>({src:i.getAttribute('src').slice(0,90),nat:[i.naturalWidth,i.naturalHeight],box:r(i),alt:i.getAttribute('alt'),broken:!i.naturalWidth,up:i.naturalWidth?+(i.getBoundingClientRect().width/i.naturalWidth).toFixed(2):0,parent:i.parentElement.localName,inText:(i.closest('p,li')?.textContent.trim().length||0)>0}));
   const wide=[...prose.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>vw+1&&!e.closest('pre,table')).map(e=>e.localName+'.'+e.className).slice(0,5);
   const inline=[...prose.querySelectorAll('[style]')].map(e=>e.localName+':'+e.getAttribute('style').slice(0,60));
   const legacy=[...prose.querySelectorAll('[class]')].map(e=>e.className).filter(c=>!/^(blk|blk_h|code-block|code-copy|copy-status|token|language-|block-anchor|visually-hidden|upd)/.test(c));
   const emptyP=[...prose.querySelectorAll('p')].filter(p=>!p.textContent.trim()&&!p.querySelector('img,iframe,video,picture')).length;
   const brs=[...prose.querySelectorAll('br')].length;
   const iframes=[...prose.querySelectorAll('iframe,video,object,embed')].map(e=>({tag:e.localName,src:(e.getAttribute('src')||'').slice(0,80),box:r(e)}));
   const tables=[...prose.querySelectorAll('table')].map(t=>({box:r(t),scroll:t.scrollWidth>t.clientWidth+1,rows:t.rows.length}));
   const pseudoHeadings=[...prose.querySelectorAll('p')].filter(p=>p.children.length===1&&/^(strong|b)$/.test(p.firstElementChild.localName)&&p.textContent.trim()===p.firstElementChild.textContent.trim()).map(p=>p.textContent.trim().slice(0,50));
   const firstEl=prose.firstElementChild?.localName+'/'+(prose.firstElementChild?.firstElementChild?.localName||'');
   return {tags,imgs,wide,inline,legacy:[...new Set(legacy)],emptyP,brs,iframes,tables,pseudoHeadings,firstEl,overflow:document.documentElement.scrollWidth>vw+1}});
  (out[slug]??={})[width]=f;}
 await ctx.close();}
await browser.close();fs.writeFileSync(path.join(__dirname,'inventory.json'),JSON.stringify(out,null,1));console.log(slugs.length,'notes');})();
