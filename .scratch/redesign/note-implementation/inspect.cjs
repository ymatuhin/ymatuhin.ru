const {chromium}=require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const path=require('node:path');
const base='http://127.0.0.1:4177';
const output=__dirname;
const slugs=['claude-ai-easier-to-sign-up','amp','11grade','experiment_good_habits_21_days','git_guidelines_in_russian','git-default-editor','session-storage-use-cases','smartjs_started_a_course_on_architecture'];
const report={date:new Date().toISOString(),cases:[],flows:[],errors:[],links:[],baseline:{},limitations:['Chromium only; no physical devices or screen reader','200% root font size; OS/browser full zoom not simulated','External widgets blocked in matrix; live probe reported separately']};
(async()=>{const browser=await chromium.launch();report.browser=browser.version();try{
 const baseline=JSON.parse(fs.readFileSync(path.join(output,'baseline.json')));
 const html=fs.readdirSync('_site',{recursive:true}).filter(p=>p.endsWith('.html')).sort();
 assert.deepEqual(html,baseline.routes.sort(),'published routes changed');
 // /posts/ was subsequently redesigned by explicit request; posts-implementation checks it.
 for(const [file,hash] of Object.entries(baseline.pages)){if(file==='posts/index.html')continue;const current=crypto.createHash('sha256').update(fs.readFileSync(path.join('_site',file),'utf8').replace(/<script[^>]*src="\/assets\/js\/reading-navigation.js"[^>]*><\/script>/,'').replace('@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}','')).digest('hex');report.baseline[file]=current===hash;assert.equal(current,hash,`unrelated page changed: ${file}`);}
 const urls=new Set();
 for(const scale of [1,2])for(const width of [320,390,768,1100,1440]){
  const context=await browser.newContext({viewport:{width,height:900}});
  await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await context.addInitScript(scale=>new MutationObserver((_,o)=>{if(document.documentElement){document.documentElement.style.fontSize=`${scale*100}%`;o.disconnect()}}).observe(document,{childList:true}),scale);
  const page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>report.errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)report.errors.push(`${r.status()} ${r.url()}`)});
  for(const slug of slugs){await page.goto(`${base}/posts/${slug}/`);await page.evaluate(()=>document.fonts.ready);await page.evaluate(async()=>{for(const img of document.querySelectorAll('main img')){img.loading='eager';await img.decode().catch(()=>{})}});
   const facts=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+1,images:[...document.querySelectorAll('main img')].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src),text:document.querySelector('.prose').textContent.trim().length,code:[...document.querySelectorAll('pre')].map(p=>({wide:p.scrollWidth>p.clientWidth+1,scroll:getComputedStyle(p).overflowX,tab:p.tabIndex,fits:p.getBoundingClientRect().right<=document.documentElement.clientWidth+1})),links:[...document.querySelectorAll('.site-nav a,.topics a,.related a,.site-footer a')].map(a=>a.getAttribute('href')).filter(h=>h.startsWith('/')&&!h.startsWith('//'))}));
   facts.links.forEach(h=>urls.add(h));delete facts.links;report.cases.push({slug,width,scale,...facts});assert.equal(facts.overflow,false,`overflow ${slug} ${width} ${scale}`);assert.deepEqual(facts.images,[],`images ${slug}`);assert(facts.text>30);for(const pre of facts.code){assert(pre.fits);if(pre.wide){assert.equal(pre.scroll,'auto');assert(pre.tab>=0)}}
  }
  await context.close();
 }
 const context=await browser.newContext({viewport:{width:1440,height:900},permissions:['clipboard-read','clipboard-write']});await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());const page=await context.newPage();page.setDefaultTimeout(10000);
 for(const url of urls){const response=await context.request.get(base+url);assert.equal(response.status(),200,url);report.links.push(url)}
 // Keyboard: skip, TOC, resize, top, copy success and denial.
 await page.goto(base+'/posts/amp/');await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('href'),'#note');await page.keyboard.press('Enter');assert.equal(await page.locator(':focus').getAttribute('id'),'note');report.flows.push('keyboard skip → note');
 const section=page.locator('.toc-side a').nth(3);await section.focus();const hash=await section.getAttribute('href');await page.keyboard.press('Enter');await page.waitForFunction(h=>document.querySelector(`.toc-side a[href="${h}"]`).getAttribute('aria-current')==='location',hash);assert.equal(await page.locator(':focus').getAttribute('id'),hash.slice(1));
 await page.setViewportSize({width:1100,height:900});await page.locator('.toc-inline summary').click();assert(await page.locator(`.toc-inline a[href="${hash}"]`).isVisible());report.flows.push('keyboard TOC → section; TOC available after resize');
 await page.getByRole('link',{name:'Наверх',exact:true}).click();assert.equal(await page.locator(':focus').getAttribute('id'),'note');assert(await page.evaluate(()=>scrollY<200));report.flows.push('top returns focus and scroll');
 const copy=page.locator('.code-copy').first();await copy.click();await page.waitForFunction(()=>document.querySelector('.code-copy').getAttribute('aria-label')==='Скопировано');const copied=await page.evaluate(()=>navigator.clipboard.readText());assert.equal(copied,await page.locator('.code-block pre').first().textContent());
 await page.evaluate(()=>navigator.clipboard.writeText=async()=>{throw new Error('denied')});await copy.click();await page.waitForFunction(()=>document.querySelector('.copy-status').textContent==='Не удалось скопировать');report.flows.push('clipboard: real copy and denial');
 await page.goto(base+'/posts/');const post=page.locator('a[href="/posts/claude-ai-easier-to-sign-up/"]').first();await post.focus();const position=await page.evaluate(()=>scrollY);await page.keyboard.press('Enter');await page.waitForURL('**/posts/claude-ai-easier-to-sign-up/');await page.goBack();await page.waitForFunction(y=>Math.abs(scrollY-y)<3,position);assert.equal(await page.locator(':focus').getAttribute('href'),'/posts/claude-ai-easier-to-sign-up/');report.flows.push('list → note → browser Back preserves position and focus');
 await page.goto(base+'/posts/amp/#b5');assert(await page.locator('#b5').isVisible());assert(await page.evaluate(()=>Math.abs(document.getElementById('b5').getBoundingClientRect().top)<100));report.flows.push('existing #b5 deep link');
 await page.locator('#comments').scrollIntoViewIfNeeded();assert(await page.locator('.widget-fallback').isVisible());await page.getByLabel('Телеграм',{exact:true}).check();await page.getByLabel('ВКонтакте',{exact:true}).check();assert(await page.locator('.prose').isVisible());report.flows.push('both blocked widgets: fallback and article remain available');
 await context.close();
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}});await nojs.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());const np=await nojs.newPage();await np.goto(base+'/posts/amp/');assert(await np.locator('.prose').isVisible());await np.locator('.toc-inline summary').click();assert(await np.locator('.toc-inline a').first().isVisible());assert(await np.locator('.widget-fallback').isVisible());report.flows.push('JavaScript disabled: text, native TOC and fallback');await nojs.close();
 assert.deepEqual(report.errors,[]);report.ok=true;
}finally{fs.writeFileSync(path.join(output,'inspection.json'),JSON.stringify(report,null,2));await browser.close()}
console.log(JSON.stringify({ok:report.ok,cases:report.cases.length,flows:report.flows,links:report.links.length,baseline:report.baseline}));})().catch(e=>{console.error(e);process.exit(1)});
