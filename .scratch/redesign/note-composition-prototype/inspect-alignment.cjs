// Regression check: changing a note or removing its right rail must preserve horizontal geometry.
const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const rows = [];
  for (const width of [390, 1200, 1360, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const sample of ['short', 'long', 'mini-personal']) {
      await page.goto(`http://127.0.0.1:4174/?variant=B&sample=${sample}&clean=1`);
      await page.waitForSelector('.prose');
      rows.push(await page.evaluate(({ width, sample }) => {
        const bounds = selector => { const r = document.querySelector(selector).getBoundingClientRect(); return { x: r.x, width: r.width }; };
        return { width, sample, article: bounds('.note'), text: bounds('.prose > p'), author: bounds('.site-author'),
          side: Boolean(document.querySelector('.article-side')?.checkVisibility()),
          overflow: document.documentElement.scrollWidth > innerWidth };
      }, { width, sample }));
    }
  }
  const failures = rows.filter(row => {
    const baseline = rows.find(r => r.width === row.width && r.sample === 'short');
    return row.overflow || ['article', 'text', 'author'].some(key => ['x', 'width'].some(prop => Math.abs(row[key][prop] - baseline[key][prop]) > .5));
  });
  const report = { rows, failures };
  fs.writeFileSync(path.join(__dirname, `alignment-${process.argv[2] || 'check'}.json`), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ cases: rows.length, failures: failures.map(r => ({ width: r.width, sample: r.sample, textX: r.text.x, articleWidth: r.article.width })) }, null, 2));
  await browser.close();
  process.exitCode = failures.length ? 1 : 0;
})().catch(error => { console.error(error); process.exit(1); });
