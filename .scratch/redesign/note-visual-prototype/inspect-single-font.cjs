const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const report = { cases: [], errors: [] };
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.on('pageerror', e => report.errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400) report.errors.push(`${r.status()} ${r.url()}`); });
    const ready = async () => { await page.waitForSelector('.prose'); await page.evaluate(() => document.fonts.ready); };
    await page.goto('http://127.0.0.1:4175/?type=book-open&heading=lora&swap=1&sans=1&palette=book-7&sample=long');
    await ready();
    assert.equal(await page.locator('#font').inputValue(), 'open');
    assert.equal(await page.locator('#palette').inputValue(), 'warm-brick');
    assert.equal(await page.locator('#heading, #swap, #sansOnly, #type').count(), 0);
    const fonts = await page.locator('#font option').evaluateAll(opts => opts.map(o => o.value));
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const font of fonts) {
        await page.selectOption('#font', font); await ready();
        const row = await page.evaluate(() => {
          const selectors = ['.prose', '.note-header h1', '.prose h2', '.site-nav', '.metadata', '.discussion', 'textarea', '.submit'];
          const families = Object.fromEntries(selectors.map(s => [s, getComputedStyle(document.querySelector(s)).fontFamily]));
          return { families, overflow: document.documentElement.scrollWidth > innerWidth };
        });
        report.cases.push({ font, width, ...row });
        assert(!row.overflow && new Set(Object.values(row.families)).size === 1, JSON.stringify(report.cases.at(-1)));
      }
    }
    await page.locator('#reply').fill('Черновик');
    await page.locator('[data-reaction="like"]:visible').click();
    const reaction = await page.locator('.reaction-hint:visible').textContent();
    await page.selectOption('#font', 'system');
    await page.selectOption('#palette', 'warm-copper');
    assert.equal(await page.locator('#reply').inputValue(), 'Черновик');
    assert.equal(await page.locator('.reaction-hint:visible').textContent(), reaction);
    const query = new URL(page.url()).searchParams;
    assert.equal(query.get('font'), 'system');
    for (const key of ['type', 'heading', 'swap', 'sans']) assert(!query.has(key));
    const links = await page.locator('[data-sample]').evaluateAll(els => els.map(e => e.href));
    assert(links.length && links.every(href => new URL(href).searchParams.get('font') === 'system'));
    await page.reload(); await ready();
    assert.equal(await page.locator('#font').inputValue(), 'system');
    assert.equal(await page.locator('#palette').inputValue(), 'warm-copper');
    assert.equal(report.errors.length, 0);
    report.passed = true;
    report.interactions = { oldUrlMigration: true, removedPairControls: true, preservesDraftAndReaction: true, relatedLinks: true, urlRestore: true };
  } finally {
    fs.writeFileSync(path.join(__dirname, 'single-font-inspection.json'), JSON.stringify(report, null, 2) + '\n');
    await browser.close();
  }
  console.log(JSON.stringify({ passed: report.passed, cases: report.cases.length, errors: report.errors }));
})().catch(e => { console.error(e); process.exitCode = 1; });
