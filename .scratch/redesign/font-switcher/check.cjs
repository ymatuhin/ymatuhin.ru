const { chromium } = require('/private/tmp/pw06/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = 'http://127.0.0.1:4186';
const report = { cases: [], errors: [] };

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const context = await browser.newContext();
    await context.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
    const page = await context.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('response', response => {
      if (response.url().includes('/fonts/preview/') && response.status() >= 400) report.errors.push(response.url());
    });
    const ready = () => page.waitForFunction(() => /вариативный|без загрузки/.test(document.querySelector('.font-switcher-status').textContent));
    await page.goto(base);
    await ready();
    const fonts = await page.locator('#site-font option').evaluateAll(options => options.map(o => ({ id: o.value, family: o.dataset.family })));
    assert.equal(fonts.length, 11);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const font of fonts) {
        await page.selectOption('#site-font', font.id);
        await ready();
        for (const weight of ['400', '500', '600']) {
          await page.locator(`input[name="site-font-weight"][value="${weight}"]`).check();
          await ready();
          const result = await page.evaluate(() => ({
            family: getComputedStyle(document.querySelector('.post-card')).fontFamily,
            weight: getComputedStyle(document.querySelector('.post-card')).fontWeight,
            overflow: document.documentElement.scrollWidth > innerWidth,
          }));
          assert(result.family.includes(font.id === 'system' ? 'system-ui' : `Preview ${font.family}`), JSON.stringify(result));
          assert.equal(result.weight, weight);
          assert.equal(result.overflow, false);
          if (font.id !== 'system') assert(await page.evaluate(({ family, weight }) => document.fonts.check(`${weight} 16px "Preview ${family}"`, 'Ёжик съел щавель'), { family: font.family, weight }));
          report.cases.push({ font: font.id, width, weight });
        }
      }
    }
    await page.reload();
    await ready();
    assert.equal(await page.locator('#site-font').inputValue(), 'source-sans-3');
    assert.equal(await page.locator('input[name="site-font-weight"]:checked').inputValue(), '600');
    await page.goto(`${base}/posts/`);
    await ready();
    assert.equal(await page.locator('#site-font').inputValue(), 'source-sans-3');
    const article = await page.locator('.post-card h2 a').first().getAttribute('href');
    await page.goto(new URL(article, base).href);
    await ready();
    assert((await page.locator('.prose').evaluate(el => getComputedStyle(el).fontFamily)).includes('Source Sans 3'));
    assert.equal(await page.locator('.prose').evaluate(el => getComputedStyle(el).fontWeight), '600');
    await page.locator('.font-switcher-reset').click();
    await ready();
    assert.equal(await page.locator('#site-font').inputValue(), 'open-sans');
    assert.equal(await page.locator('input[name="site-font-weight"]:checked').inputValue(), '400');
    await page.goto(base);
    await ready();
    await page.selectOption('#site-font', 'golos-text');
    await ready();
    await page.screenshot({ path: path.join(__dirname, 'desktop.png') });
    await page.setViewportSize({ width: 390, height: 1000 });
    await page.screenshot({ path: path.join(__dirname, 'mobile.png') });
    // A failed download must keep the previous font and restore the controls.
    await page.route('**/preview/geologica/font.css', route => route.abort());
    await page.selectOption('#site-font', 'geologica');
    await page.waitForFunction(() => document.querySelector('.font-switcher-status').textContent.includes('не загрузился'));
    assert.equal(await page.locator('#site-font').inputValue(), 'golos-text');
    report.persistence = report.navigation = report.reset = report.failedDownload = true;
    assert.deepEqual(report.errors, []);
    report.passed = true;
  } finally {
    fs.writeFileSync(path.join(__dirname, 'browser-check.json'), JSON.stringify(report, null, 2) + '\n');
    await browser.close();
  }
  console.log(JSON.stringify({ passed: report.passed, cases: report.cases.length, errors: report.errors }));
})().catch(error => { console.error(error); process.exitCode = 1; });
