// Browser inspection of a disposable local prototype; no requests to production.
const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
const base = 'http://127.0.0.1:4174';
const profiles = [{ name: 'mobile', width: 390, height: 844 }, { name: 'desktop', width: 1440, height: 1000 }, { name: 'wide', width: 1920, height: 1080 }];
const ids = ['mini-personal', 'mini-link', 'mini-code', 'short', 'long', 'title', 'personal', 'links'];
(async () => {
  const browser = await chromium.launch({ headless: true });
  const report = { date: new Date().toISOString(), browser: browser.version(), cases: [], interactions: {}, errors: [] };
  const page = await browser.newPage();
  page.on('pageerror', e => report.errors.push(String(e)));
  page.on('response', r => { if (r.status() >= 400) report.errors.push(`${r.status()} ${r.url()}`); });
  for (const profile of profiles) {
    await page.setViewportSize(profile);
    for (const variant of ['A', 'B', 'C']) for (const sample of ids) {
      await page.goto(`${base}/?variant=${variant}&sample=${sample}&clean=1`);
      await page.waitForSelector('.prose');
      await page.evaluate(() => Promise.all([...document.images].map(image => image.complete ? Promise.resolve() : new Promise(r => { image.onload = image.onerror = r; }))));
      const metrics = await page.evaluate(() => {
        const bounds = selector => { const el = document.querySelector(selector); const box = el?.getBoundingClientRect(); return box ? { x: box.x, y: box.y, width: box.width, height: box.height } : null; };
        return { viewport: innerWidth, scrollWidth: document.documentElement.scrollWidth,
          note: bounds('.note'), text: bounds('.prose > p'), author: bounds('.site-author'),
          authorPosition: getComputedStyle(document.querySelector('.site-author')).position,
          hasTitle: Boolean(document.querySelector('h1')), hasTopics: Boolean(document.querySelector('.topics')),
          tocVisible: Boolean(document.querySelector('.toc-side')?.checkVisibility()),
          rightPanelVisible: Boolean(document.querySelector('.article-side')?.checkVisibility()),
          resourceCount: document.querySelectorAll('.resource-links a').length,
          resourcesOccurInText: [...document.querySelectorAll('.resource-links a')].every(a => [...document.querySelectorAll('.prose a')].some(source => source.href === a.href)),
          missingImages: [...document.images].filter(i => !i.naturalWidth).map(i => i.src),
          unresolvedMarkup: /\{%|\{\{|\{: rel=/.test(document.querySelector('.prose').textContent),
          recommendations: document.querySelectorAll('.related li').length };
      });
      report.cases.push({ profile: profile.name, variant, sample, ...metrics });
      if (process.env.PROTOTYPE_CAPTURE === '1' && ['mini-personal', 'short', 'long'].includes(sample)) {
        await page.screenshot({ path: path.join(__dirname, 'captures', `${profile.name}-${variant}-${sample}.png`) });
        if (sample === 'long') {
          await page.locator('.reactions').scrollIntoViewIfNeeded();
          await page.screenshot({ path: path.join(__dirname, 'captures', `${profile.name}-${variant}-long-bottom.png`) });
        }
      }
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/?variant=B&sample=mini-personal`);
  await page.waitForSelector('.prose');
  await page.locator('.author-details summary').click();
  report.interactions.authorExpanded = await page.locator('.author-details p').isVisible();
  await page.locator('.author-details summary').click();
  report.interactions.authorCollapsed = !(await page.locator('.author-details p').isVisible());
  await page.locator('.like').click({ clickCount: 3 });
  report.interactions.repeatedLikes = await page.locator('#like-count').textContent();
  await page.locator('#reply').fill('Проверочный локальный ответ');
  await page.locator('.submit').click();
  report.interactions.localReply = await page.locator('#comments-list').textContent();
  await page.locator('#variant').selectOption('A');
  report.interactions.variantUrl = new URL(page.url()).searchParams.get('variant');
  await page.keyboard.press('Tab');
  await page.locator('body').click({ position: { x: 3, y: 3 } });
  await page.keyboard.press('ArrowRight');
  report.interactions.keyboardVariant = new URL(page.url()).searchParams.get('variant');
  await page.locator('#sample').selectOption('long');
  await page.locator('#settings-toggle').click();
  await page.locator('#comments').selectOption('2');
  report.interactions.comments = await page.locator('.comment').count();
  report.interactions.relatedCounts = [];
  for (const value of ['0', '1', '2', '3']) {
    await page.locator('#related').selectOption(value);
    report.interactions.relatedCounts.push(await page.locator('.related li').count());
  }
  await page.locator('#updated').check();
  report.interactions.updated = (await page.locator('.metadata').textContent()).includes('Обновлено');
  await page.locator('#outdated').uncheck();
  report.interactions.outdatedRemoved = await page.locator('.outdated-mark').count() === 0;
  await page.locator('#outdated').check();
  report.interactions.outdatedAdded = await page.locator('.outdated-mark').count() === 1;
  await page.locator('#settings-toggle').click();
  await page.locator('.toc-inline summary').click();
  const anchor = page.locator('.toc-inline a').first();
  const href = await anchor.getAttribute('href');
  await anchor.click();
  report.interactions.tocAnchor = { hash: new URL(page.url()).hash, expected: href };
  await page.setViewportSize({ width: 1440, height: 280 });
  await page.goto(`${base}/?variant=B&sample=long&clean=1`);
  await page.waitForSelector('.prose');
  report.interactions.shortViewportSidebar = await page.locator('.site-author').evaluate(el => getComputedStyle(el).position);
  fs.writeFileSync(path.join(__dirname, 'inspection.json'), JSON.stringify(report, null, 2));
  await browser.close();
  console.log(JSON.stringify({ cases: report.cases.length, overflows: report.cases.filter(c => c.scrollWidth > c.viewport), missingImages: report.cases.filter(c => c.missingImages.length), errors: report.errors, interactions: report.interactions }, null, 2));
})().catch(error => { console.error(error); process.exit(1); });
