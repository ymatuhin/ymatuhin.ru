// Manual browser verification and screenshots; no production tests.
const { chromium } = require('/private/tmp/pw06/node_modules/playwright');
const path = require('node:path');
const fs = require('node:fs');
const base = `http://127.0.0.1:${process.env.PORT || 4176}`;
(async () => {
  const browser = await chromium.launch({headless:true,channel:'chrome'});
  const page = await browser.newPage();
  const issues = [];
  const states = [];
  page.on('pageerror',e=>issues.push(e.message));
  page.on('response',r=>{if(r.status()>=400)issues.push(`${r.status()} ${r.url()}`);});
  const out=path.join(__dirname,'screenshots');fs.mkdirSync(out,{recursive:true});
  for(const width of [1440,390,320]) {
    await page.setViewportSize({width,height:1000});
    for(const variant of ['journal','focus','topics','index','workshop']) {
      await page.goto(`${base}/?variant=${variant}`);
      await page.evaluate(()=>document.fonts.ready);
      const state=await page.evaluate(()=>({
        variant:document.querySelector('main').dataset.variant,
        headings:document.querySelectorAll('main h1').length,
        switchers:document.querySelectorAll('.proto-switcher').length,
        overflow:document.documentElement.scrollWidth>innerWidth,
        entries:document.querySelectorAll('main article,main .proto-year li').length,
        switcher:document.querySelector('.proto-switcher').getBoundingClientRect().toJSON(),
      }));
      if(state.variant!==variant||state.headings!==1||state.switchers!==1||state.overflow||!state.entries)issues.push(JSON.stringify({width,...state}));
      await page.screenshot({path:path.join(out,`${variant}-${width}.png`),fullPage:true});
      states.push({width,...state});
    }
  }
  await page.goto(`${base}/?variant=topics`);
  await page.locator('[data-topic]').nth(1).click();
  const filter=await page.evaluate(()=>({pressed:document.querySelectorAll('[data-topic][aria-pressed="true"]').length,visible:document.querySelectorAll('[data-tags]:not([hidden])').length,total:document.querySelectorAll('[data-tags]').length,link:document.getElementById('topic-all').getAttribute('href')}));
  if(filter.pressed!==1||filter.visible===0||filter.visible===filter.total)issues.push('Filter failed '+JSON.stringify(filter));
  await page.keyboard.press('ArrowRight');await page.waitForURL('**/?variant=index');
  await page.reload();
  if(await page.locator('main').getAttribute('data-variant')!=='index')issues.push('Reload failed');
  await page.goto(`${base}/?variant=journal`);
  await page.locator('.proto-journal-entry h2 a').first().click();
  if(await page.locator('.prose').count()===0)issues.push('Post link failed');
  const result={states,filter,issues};
  fs.writeFileSync(path.join(__dirname,'verification.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({variantsChecked:states.length,filter,issues}));
  await browser.close();if(issues.length)process.exitCode=1;
})();
