const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.PROTOTYPE_URL || 'http://127.0.0.1:4175/';
const report = { checkedAt: new Date().toISOString(), cases: [], errors: [] };
(async () => {
 const browser = await chromium.launch(process.env.PROTOTYPE_CHROMIUM ? { executablePath: process.env.PROTOTYPE_CHROMIUM } : {});
 try {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
  for (const [width, scale] of [[1440, 1], [390, 1], [320, 2]]) for (const query of ['?view=posts&list=cards', '?sample=mini-code', '?sample=long']) {
   const page = await context.newPage();
   await page.setViewportSize({ width, height: 1000 });
   page.on('pageerror', error => report.errors.push(error.message));
   await page.goto(base + query);
   await page.locator('.code-copy').first().waitFor();
   await page.evaluate(scale => document.documentElement.style.fontSize = `${scale * 100}%`, scale);
   await page.evaluate(() => document.fonts.ready);
   assert.equal(await page.locator('.prose pre').count(), await page.locator('.code-copy').count());
   for (const block of await page.locator('.code-block').all()) {
    const pre = block.locator('pre');
    const button = block.locator('.code-copy');
    const original = await pre.textContent();
    await button.focus();
    await button.evaluate(el => { el.scrollIntoView({ block: 'center' }); });
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => [...document.querySelectorAll('.copy-status')].some(el => el.textContent === 'Скопировано'));
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), original);
    assert.equal(await button.getAttribute('aria-label'), 'Скопировано');
    const box = await button.boundingBox();
    assert(box.width >= 44 * scale && box.height >= 44 * scale);
    assert.equal(await pre.textContent(), original);
    // Keep the control in place while a wide code sample scrolls horizontally.
    await pre.evaluate(el => { el.scrollLeft = el.scrollWidth; });
    const scrolledBox = await button.boundingBox();
    assert.equal(scrolledBox.x, box.x);
    assert.equal(scrolledBox.y, box.y);
   }
   assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
   if (query.includes('view=posts')) {
    const link = page.locator('.post-card.is-mini a[data-hash="discussion"]').first();
    assert.equal(await link.locator('.discussion-icon').count(), 1);
    await link.evaluate(el => el.scrollIntoView({ block: 'center' }));
    await link.click();
    await page.waitForURL(url => url.hash === '#discussion');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'discussion');
   }
   report.cases.push({ width, scale, query, result: 'pass' });
   await page.close();
  }
  const page = await context.newPage();
  await page.goto(base + '?sample=mini-code');
  const button = page.locator('.code-copy'); await button.waitFor();
  await button.click();
  await page.waitForFunction(() => document.querySelector('.copy-status').textContent === 'Скопировано');
  await page.waitForFunction(() => document.querySelector('.copy-status').textContent === '');
  assert.equal(await button.getAttribute('aria-label'), 'Скопировать код');
  await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new DOMException('Denied', 'NotAllowedError'); }; });
  await button.click();
  await page.waitForFunction(() => document.querySelector('.copy-status').textContent === 'Не удалось скопировать');
  assert.equal(await button.getAttribute('aria-label'), 'Скопировать код');
  report.cases.push({ name: 'feedback reset and clipboard denial', result: 'pass' });
  await page.close();
 } catch (error) { report.errors.push(error.stack); process.exitCode = 1; }
 finally {
  await browser.close();
  fs.writeFileSync(path.join(__dirname, 'copy-inspection.json'), JSON.stringify(report, null, 2) + '\n');
 }
 console.log(`${report.cases.length} passed; ${report.errors.length} failed`);
 if (report.errors.length) { console.error(report.errors); process.exitCode = 1; }
})();
