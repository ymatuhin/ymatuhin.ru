// Inspect actual pointer targets, including clicks outside visible link text.
const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.PROTOTYPE_URL || 'http://127.0.0.1:4175/';
const report = { checkedAt: new Date().toISOString(), cases: [], errors: [] };
(async () => {
  const browser = await chromium.launch(process.env.PROTOTYPE_CHROMIUM ? { executablePath: process.env.PROTOTYPE_CHROMIUM } : {});
  try {
    for (const layout of ['cards', 'contrast', 'grid']) for (const [width, scale] of [[390, 1], [320, 2], [1440, 1]]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      page.on('pageerror', error => report.errors.push(error.message));
      await page.goto(`${base}?view=posts&list=${layout}`);
      await page.waitForSelector('.post-card');
      await page.evaluate(scale => document.documentElement.style.fontSize = `${scale * 100}%`, scale);
      await page.evaluate(() => document.fonts.ready);
      const card = page.locator('.post-card:not(.is-mini)').first();
      const target = await card.locator('.card-link').getAttribute('data-sample');
      const background = () => card.evaluate(el => getComputedStyle(el).backgroundColor);
      await page.mouse.move(0, 0);
      const before = await background();
      const titleColor = await card.locator('.card-link').evaluate(el => getComputedStyle(el).color);
      await card.scrollIntoViewIfNeeded();
      const paddingPoint = async locator => {
        await locator.scrollIntoViewIfNeeded();
        const box = await locator.boundingBox();
        return { x: box.x + 5, y: Math.max(24, box.y + 5) };
      };
      const point = await paddingPoint(card);
      await page.mouse.move(point.x, point.y);
      const hovered = await background();
      assert.notEqual(before, hovered);
      assert.equal(await card.locator('.card-link').evaluate(el => getComputedStyle(el).color), titleColor);
      assert.equal(await card.locator('.card-link').evaluate(el => getComputedStyle(el).textDecorationLine), 'none');
      await page.mouse.click(point.x, point.y);
      await page.waitForURL(url => url.searchParams.get('sample') === target);
      assert.equal(new URL(page.url()).hash, '');
      await page.goBack();
      await page.waitForSelector('.post-card');
      // This point is outside the text box, inside the enlarged link target.
      const outsideText = async locator => {
        // Keep the target clear of the fixed prototype controls at 200% text.
        await locator.evaluate(el => { el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -80); });
        const box = await locator.boundingBox();
        const point = { x: box.x - 3, y: box.y + Math.min(15, box.height / 2) };
        const targetHeight = await locator.evaluate(el => {
          const style = getComputedStyle(el, '::before');
          return el.getBoundingClientRect().height - parseFloat(style.top) - parseFloat(style.bottom);
        });
        assert(targetHeight >= 44 * scale - 1);
        const hits = await locator.evaluate((el, p) => el === document.elementFromPoint(p.x, p.y)?.closest('a, button'), point);
        assert(hits, `Expanded target misses: ${layout}/${width}/${scale} ${JSON.stringify({ text: await locator.textContent(), box, point, hit: await page.evaluate(p => document.elementFromPoint(p.x, p.y)?.outerHTML.slice(0, 240), point) })}`);
        return point;
      };
      const discuss = await outsideText(card.locator('a[data-hash]'));
      await page.mouse.click(discuss.x, discuss.y);
      await page.waitForURL(url => url.hash === '#discussion');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'discussion');
      await page.goBack();
      await page.waitForSelector('.post-card');
      const mini = page.locator('.post-card.is-mini').first();
      const miniPoint = await paddingPoint(mini);
      const listUrl = page.url();
      await page.mouse.click(miniPoint.x, miniPoint.y);
      assert.equal(page.url(), listUrl);
      assert.equal(await mini.locator('.card-link').count(), 0);
      const external = await outsideText(mini.locator('[data-external-demo]'));
      await page.mouse.click(external.x, external.y);
      assert(await mini.locator('.card-demo-note').isVisible());
      assert.equal(page.url(), listUrl);
      await mini.locator('[data-external-demo]').click();
      assert.equal(await mini.locator('.entry-date a').count(), 0);
      // Votes belong to one mini note and survive entering its discussion and Back.
      const like = mini.locator('[data-reaction="like"]');
      const miniId = await like.getAttribute('data-reaction-note');
      await like.focus();
      await page.keyboard.press('Space');
      await page.keyboard.press('Space');
      assert.equal(page.url(), listUrl);
      assert.equal(await like.getAttribute('aria-label'), 'Нравится: 2');
      assert.equal(await page.locator('.post-card.is-mini').nth(1).locator('[data-reaction="like"]').getAttribute('aria-label'), 'Нравится: 0');
      await mini.locator('a[data-hash]').focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(url => url.hash === '#discussion');
      const noteLikes = page.locator(`[data-reaction-note="${miniId}"][data-reaction="like"]`);
      assert((await noteLikes.evaluateAll(buttons => buttons.map(b => b.getAttribute('aria-label')))).every(label => label === 'Нравится: 2'));
      await page.locator(`[data-reaction-note="${miniId}"][data-reaction="like"]:visible`).focus();
      await page.keyboard.press('Space');
      await page.goBack();
      await page.waitForSelector('.post-card');
      assert.equal(await like.getAttribute('aria-label'), 'Нравится: 3');
      for (let i = 0; i < 7; i++) await like.press('Space');
      assert.equal(await like.getAttribute('aria-label'), 'Нравится: 10');
      assert.equal(await mini.locator('[data-reaction]:disabled').count(), 4);
      assert.equal(await page.locator('.post-card.is-mini').nth(1).locator('[data-reaction]:disabled').count(), 0);
      assert.equal(await page.locator('.post-card:not(.is-mini) [data-reaction]').count(), 0);
      const title = card.locator('.card-link');
      await page.keyboard.press('Tab');
      await title.focus();
      assert.equal(await card.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
      await page.keyboard.press('Enter');
      await page.waitForURL(url => url.searchParams.get('sample') === target);
      report.cases.push({ layout, width, scale, before, hovered, reactions: 'pass: isolated counters, list/note sync, limit 10, keyboard', result: 'pass' });
      await page.close();
    }
    assert.deepEqual(report.errors, []);
    report.result = 'pass';
  } catch (error) {
    report.result = 'fail'; report.failure = error.message; process.exitCode = 1;
  } finally {
    await browser.close();
    fs.writeFileSync(path.join(__dirname, 'card-interactions-inspection.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(report.result, report.cases.length, report.failure || '');
  }
})();
