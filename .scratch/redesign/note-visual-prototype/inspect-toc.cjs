// Verify the real TOC interaction, including layout changes without scrolling.
const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const report = { checkedAt: new Date().toISOString(), cases: [], errors: [] };
const base = process.env.PROTOTYPE_URL || 'http://127.0.0.1:4175/';
(async () => {
  const browser = await chromium.launch(process.env.PROTOTYPE_CHROMIUM ? { executablePath: process.env.PROTOTYPE_CHROMIUM } : {});
  const settle = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const active = page => page.locator('.toc-side [aria-current]').evaluateAll(links => links.map(link => link.hash));
  const check = async (name, run) => {
    try { await run(); report.cases.push({ name, result: 'pass' }); }
    catch (error) { report.errors.push({ name, message: error.message }); }
  };
  try {
    for (const [width, scale] of [[1440, 1], [390, 1], [1440, 2]]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      page.on('pageerror', error => report.errors.push({ message: error.message }));
      await page.goto(`${base}?sample=long`);
      await page.locator('#section-1').waitFor();
      await page.evaluate(scale => document.documentElement.style.fontSize = `${scale * 100}%`, scale);
      await page.evaluate(() => document.fonts.ready);
      const ids = await page.locator('.prose [id^="section-"]').evaluateAll(nodes => nodes.map(node => node.id));
      const toc = width === 1440 && scale === 1 ? '.toc-side' : '.toc-inline';
      if (toc === '.toc-inline') await page.locator('.toc-inline summary').click();
      const prefix = `${width}px/${scale * 100}%`;
      for (const id of ids) await check(`${prefix}: click ${id}`, async () => {
        await page.locator(`${toc} a[href="#${id}"]`).click();
        await settle(page);
        assert.equal(new URL(page.url()).hash, `#${id}`);
        assert.deepEqual(await active(page), [`#${id}`]);
        assert.deepEqual(await page.locator('.toc-inline [aria-current]').evaluateAll(links => links.map(link => link.hash)), [`#${id}`]);
      });
      for (const [direction, order] of [['down', ids], ['up', [...ids].reverse()]]) {
        for (const id of order) await check(`${prefix}: scroll ${direction} ${id}`, async () => {
          await page.evaluate(id => {
            const heading = document.getElementById(id);
            window.scrollTo(0, scrollY + heading.getBoundingClientRect().top - innerHeight / 4 + 4);
          }, id);
          await settle(page);
          assert.deepEqual(await active(page), [`#${id}`]);
        });
      }
      await check(`${prefix}: page start`, async () => {
        await page.evaluate(() => scrollTo(0, 0)); await settle(page);
        assert.deepEqual(await active(page), []);
      });
      await check(`${prefix}: page end`, async () => {
        await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await settle(page);
        assert.deepEqual(await active(page), [`#${ids.at(-1)}`]);
      });
      await check(`${prefix}: keyboard and Back`, async () => {
        await page.locator(`${toc} a[href="#section-2"]`).focus(); await page.keyboard.press('Enter'); await settle(page);
        assert.deepEqual(await active(page), ['#section-2']);
        await page.locator(`${toc} a[href="#section-4"]`).focus(); await page.keyboard.press('Enter'); await settle(page);
        assert.deepEqual(await active(page), ['#section-4']);
        await page.goBack(); await settle(page);
        assert.deepEqual(await active(page), ['#section-2']);
      });
      await page.close();
    }
    const page = await browser.newPage({ viewport: { width: 1440, height: 700 } });
    await page.goto(`${base}?sample=long#section-3`);
    await page.locator('#section-3').waitFor();
    await page.evaluate(() => document.fonts.ready); await settle(page);
    await check('direct URL with hash', async () => assert.deepEqual(await active(page), ['#section-3']));
    await page.evaluate(() => scrollTo(0, scrollY + document.getElementById('section-2').getBoundingClientRect().top - 220));
    await settle(page);
    await check('resize without scrolling', async () => {
      assert.deepEqual(await active(page), ['#section-1']);
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.waitForTimeout(100); await settle(page);
      assert.deepEqual(await active(page), ['#section-2']);
    });
    await page.close();
  } finally {
    await browser.close();
    fs.writeFileSync(path.join(__dirname, 'toc-inspection.json'), JSON.stringify(report, null, 2) + '\n');
  }
  console.log(`${report.cases.length} passed; ${report.errors.length} failed`);
  if (report.errors.length) { console.error(JSON.stringify(report.errors)); process.exitCode = 1; }
})().catch(error => { console.error(error); process.exitCode = 1; });
