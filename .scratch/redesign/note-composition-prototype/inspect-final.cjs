// DOM-only inspection of the accepted prototype; never captures screenshots.
const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch();
  const report = { cases: [], interactions: {}, errors: [] };
  try {
    const page = await browser.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) report.errors.push(`${response.status()} ${response.url()}`);
    });
    await page.goto('http://127.0.0.1:4174/');
    await page.waitForSelector('.prose');
    const samples = await page.locator('#sample option').evaluateAll(options => options.map(o => o.value));
    for (const width of [390, 1200, 1440, 1920]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const sample of samples) {
        await page.goto(`http://127.0.0.1:4174/?sample=${sample}`);
        await page.waitForSelector('.prose');
        await page.evaluate(() => Promise.all([...document.images].map(img => img.decode().catch(() => {}))));
        report.cases.push(await page.evaluate(({ width, sample }) => {
          const q = selector => document.querySelector(selector);
          const text = q('.prose > p').getBoundingClientRect();
          const reactions = [...document.querySelectorAll('.reactions')].filter(el => el.checkVisibility());
          const side = q('.article-side');
          return {
            width, sample, textX: text.x, textWidth: text.width,
            overflow: document.documentElement.scrollWidth > innerWidth,
            missingImages: [...document.images].filter(img => !img.naturalWidth).length,
            reactionBlocks: reactions.length,
            reactionButtons: reactions[0]?.querySelectorAll('button').length,
            reactionsInSidebar: Boolean(reactions[0]?.closest('.article-side')),
            sidebarSticky: !side.checkVisibility() || getComputedStyle(side).position === 'sticky',
            blockOrder: [...side.children].map(el => el.className),
            hasFooter: Boolean(q('.site-footer')),
            comparisonControls: Boolean(q('#variant, #reactions, #separation')),
          };
        }, { width, sample }));
      }
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('http://127.0.0.1:4174/?sample=mini-link');
    await page.waitForSelector('.prose');
    for (let i = 0; i < 10; i++) {
      await page.locator(`[data-reaction="${i % 2 ? 'dislike' : 'like'}"]:visible`).click();
    }
    report.interactions.reactionLimit = await page.locator('.reactions-side').evaluate(el =>
      el.querySelector('.reaction-hint').textContent === '10 из 10 реакций'
      && [...el.querySelectorAll('button')].every(button => button.disabled));
    await page.locator('#reply').fill('Проверка принятого макета');
    await page.locator('.submit').click();
    report.interactions.localReply = (await page.locator('#comments-list').textContent()).includes('Проверка принятого макета');
    for (const [sample, button, key] of [[samples[0], 'previous', 'ArrowLeft'], [samples.at(-1), 'next', 'ArrowRight']]) {
      await page.selectOption('#sample', sample);
      await page.locator('#note').focus();
      await page.keyboard.press(key);
      report.interactions[button + 'Boundary'] = await page.locator('#' + button).isDisabled()
        && await page.locator('#sample').inputValue() === sample;
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('.author-details summary').click();
    report.interactions.mobileContacts = await page.locator('.author-details .author-links a:visible').count() === 4;
    const failures = report.cases.filter(row => {
      const baseline = report.cases.find(other => other.width === row.width);
      const order = row.blockOrder;
      const reactionIndex = order.indexOf('reactions reactions-side');
      return row.overflow || row.missingImages || row.reactionBlocks !== 1 || row.reactionButtons !== 6
        || row.reactionsInSidebar !== (row.width >= 1344) || !row.sidebarSticky
        || row.hasFooter || row.comparisonControls || Math.abs(row.textX - baseline.textX) > .5
        || Math.abs(row.textWidth - baseline.textWidth) > .5
        || (order.includes('resources') && order.indexOf('resources') > reactionIndex)
        || (order.includes('related') && order.indexOf('related') < reactionIndex);
    });
    report.failures = failures;
    report.ok = !failures.length && !report.errors.length && Object.values(report.interactions).every(Boolean);
    fs.writeFileSync(path.join(__dirname, 'final-inspection.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ cases: report.cases.length, failures, errors: report.errors, interactions: report.interactions, ok: report.ok }));
    process.exitCode = report.ok ? 0 : 1;
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
