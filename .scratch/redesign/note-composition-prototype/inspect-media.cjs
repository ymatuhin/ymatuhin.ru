// Targeted visual diagnostic: media must not expand toward the author rail.
const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const results = [];
  for (const width of [390, 1200, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const sample of ['short', 'title', 'long']) {
      await page.goto(`http://127.0.0.1:4174/?variant=B&sample=${sample}&clean=1`);
      await page.waitForSelector('.prose img');
      await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
      results.push(await page.evaluate(({ width, sample }) => {
        const rect = selector => document.querySelector(selector).getBoundingClientRect();
        const author = rect('.site-author');
        const text = rect('.prose > p');
        const desktop = getComputedStyle(document.querySelector('.identity')).flexDirection === 'column';
        return { width, sample, textStart: text.x, authorEnd: author.right,
          media: [...document.querySelectorAll('.prose img, .prose pre')].map(el => {
            const bounds = el.getBoundingClientRect();
            return { type: el.tagName, start: bounds.x, end: bounds.right, width: bounds.width,
              towardSidebar: desktop ? Math.max(0, text.x - bounds.x) : 0,
              sidebarGap: desktop ? bounds.x - author.right : null };
          }), overflow: document.documentElement.scrollWidth > innerWidth,
          avatarRadius: getComputedStyle(document.querySelector('.avatar')).borderRadius,
          cornerShape: getComputedStyle(document.querySelector('.avatar')).cornerShape || 'unsupported',
          tocVisible: Boolean(document.querySelector('.toc-side')?.checkVisibility()) };
      }, { width, sample }));
      if (process.env.PROTOTYPE_CAPTURE === '1' && width === 1440 && sample === 'short') await page.screenshot({ path: path.join(__dirname, 'captures', `media-${process.argv[2] || 'check'}.png`) });
    }
  }
  const failed = results.filter(r => r.overflow || r.media.some(m => m.towardSidebar > 1));
  fs.writeFileSync(path.join(__dirname, `media-${process.argv[2] || 'check'}.json`), JSON.stringify({ results, failed }, null, 2));
  console.log(JSON.stringify({ cases: results.length, failures: failed.map(r => ({ width: r.width, sample: r.sample, intrusion: Math.max(...r.media.map(m => m.towardSidebar)), minimumGap: Math.min(...r.media.map(m => m.sidebarGap ?? Infinity)) })) }, null, 2));
  await browser.close();
  process.exitCode = failed.length ? 1 : 0;
})().catch(error => { console.error(error); process.exit(1); });
