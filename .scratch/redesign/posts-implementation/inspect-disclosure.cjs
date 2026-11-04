const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch();
  const report = { cases: [], errors: [] };
  try {
    for (const width of [320, 390, 1440]) {
      for (const scale of [1, 2]) {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.route('**/*', r => r.request().url().startsWith('http://127.0.0.1:4177') ? r.continue() : r.abort());
        const page = await context.newPage();
        page.on('pageerror', e => report.errors.push(e.message));
        await page.goto('http://127.0.0.1:4177/posts/');
        await page.evaluate(scale => { document.documentElement.style.fontSize = `${scale * 100}%`; }, scale);
        await page.evaluate(() => document.fonts.ready);
        const side = page.locator('.list-side');
        const desktop = await side.isVisible();
        if (!desktop) await page.locator('.list-topics-inline > summary').click();
        const picker = page.locator(desktop ? '.list-side .list-topics-picker' : '.list-topics-inline .list-topics-picker');
        const button = picker.locator('button');
        const tags = picker.locator('a[href^="/tag/"]');
        const all = await tags.count();
        assert(all > 15);
        assert.equal(await tags.locator('visible=true').count(), 15);
        assert.equal(await button.getAttribute('aria-expanded'), 'false');
        assert.equal(await button.evaluate(e => getComputedStyle(e).textDecorationStyle), 'dotted');
        await button.focus();
        await page.keyboard.press('Enter');
        await page.waitForFunction(() => document.activeElement.closest('[data-extra-topic]'));
        assert.equal(await tags.locator('visible=true').count(), all);
        assert.equal(await button.textContent(), 'Свернуть');
        assert.equal(await button.getAttribute('aria-expanded'), 'true');
        const lastBox = await tags.last().boundingBox();
        const buttonBox = await button.boundingBox();
        assert(buttonBox.y >= lastBox.y + lastBox.height);
        await button.click();
        assert.equal(await tags.locator('visible=true').count(), 15);
        assert.equal(await button.textContent(), 'Все теги');
        assert.equal(await button.evaluate(e => e === document.activeElement), true);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        if (width === 1440 && scale === 1) {
          const card = page.locator('.post-card.is-outdated').first();
          await card.scrollIntoViewIfNeeded();
          await page.mouse.move(0, 0);
          assert.equal(await card.evaluate(e => getComputedStyle(e).opacity), '0.6');
          await card.hover();
          assert.equal(await card.evaluate(e => getComputedStyle(e).opacity), '1');
          await page.mouse.move(0, 0);
          await card.locator('.card-link').focus();
          assert.equal(await card.evaluate(e => getComputedStyle(e).opacity), '1');
          await page.screenshot({ path: path.join(__dirname, 'outdated-focus.png') });
        }
        report.cases.push({ width, scale, tags: all, collapsedTags: 15, passed: true });
        await context.close();
      }
    }
    const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await nojs.newPage();
    await page.goto('http://127.0.0.1:4177/posts/');
    assert.equal(await page.locator('.list-side [data-extra-topic][hidden]').count(), 0);
    assert(await page.locator('.list-side [data-extra-topic] a').first().isVisible());
    assert(!(await page.locator('.list-side button').isVisible()));
    report.noJavaScript = 'all topics accessible';
    assert.deepEqual(report.errors, []);
    report.ok = true;
  } finally {
    fs.writeFileSync(path.join(__dirname, 'disclosure.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
  console.log(JSON.stringify(report));
})().catch(e => { console.error(e); process.exitCode = 1; });
