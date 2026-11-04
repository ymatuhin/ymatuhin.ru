// Stage 06: reader flow list → note → back on the check samples, at several widths and text sizes.
const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.PROTOTYPE_URL || 'http://127.0.0.1:4175/';
const widths = [320, 390, 768, 1100, 1440];
const textScales = [1, 2];
const report = { base, widths, textScales, cases: [], flows: [], errors: [] };

// Reader-visible facts only: overflow, broken images, local code scrolling, focus.
const pageFacts = () => {
  const pres = [...document.querySelectorAll('main pre')].map(pre => ({
    scrolls: pre.scrollWidth > pre.clientWidth + 1,
    overflowX: getComputedStyle(pre).overflowX,
    focusable: pre.tabIndex >= 0,
    fitsColumn: pre.getBoundingClientRect().right <= document.documentElement.clientWidth + 1,
  }));
  const broken = [...document.querySelectorAll('main img')].filter(img => !img.complete || img.naturalWidth === 0).map(img => img.src);
  const wide = [...document.querySelectorAll('main *, .site-author *, .site-footer *')]
    .filter(el => el.getBoundingClientRect().right > document.documentElement.clientWidth + 1 && !el.closest('pre'))
    .slice(0, 5).map(el => `${el.tagName.toLowerCase()}.${el.className}`);
  return {
    url: location.search + location.hash,
    title: document.title,
    rootFont: getComputedStyle(document.documentElement).fontSize,
    pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    wide, pres, broken,
    focused: document.activeElement?.id || document.activeElement?.textContent.trim().slice(0, 40),
  };
};

// Equivalent of a larger default font size in browser settings: every size is in rem.
const enlargeText = scale => new MutationObserver((_, observer) => {
  if (!document.documentElement) return;
  document.documentElement.style.fontSize = `${scale * 100}%`;
  observer.disconnect();
}).observe(document, { childList: true });

(async () => {
  const browser = await chromium.launch(process.env.PROTOTYPE_CHROMIUM ? { executablePath: process.env.PROTOTYPE_CHROMIUM } : {});
  try {
    for (const scale of textScales) for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      if (scale !== 1) await context.addInitScript(enlargeText, scale);
      const page = await context.newPage();
      page.on('pageerror', e => report.errors.push(`${width}/${scale}: ${e.message}`));
      page.on('response', r => { if (r.status() >= 400) report.errors.push(`${width}/${scale}: ${r.status()} ${r.url()}`); });
      await page.goto(base + '?view=posts');
      await page.waitForSelector('.post-list');
      await page.evaluate(() => document.fonts.ready);
      const list = await page.evaluate(pageFacts);
      report.cases.push({ width, scale, view: 'list', ...list });
      assert.equal(list.rootFont, `${16 * scale}px`);
      assert(!list.pageOverflow, JSON.stringify(report.cases.at(-1)));
      const ids = await page.locator('.post-list a[data-sample]:not([data-hash])').evaluateAll(links => links.map(a => a.dataset.sample));
      for (const id of ids) {
        // Read part of the list, open the note, read, then return with the browser Back button.
        const link = page.locator(`.post-list a[data-sample="${id}"]:not([data-hash])`);
        // Playwright may scroll the link out from under the preview panel, so record the position at click time.
        await page.evaluate(() => document.addEventListener('click', () => { window.clickScroll = scrollY; }, { capture: true, once: true }));
        await link.click();
        const listScroll = await page.evaluate(() => window.clickScroll);
        await page.waitForURL(url => url.search.includes(`sample=${id}`));
        await page.waitForFunction(() => [...document.images].every(img => img.complete));
        const note = await page.evaluate(pageFacts);
        report.cases.push({ width, scale, view: id, ...note });
        assert(!note.pageOverflow && !note.wide.length && !note.broken.length, JSON.stringify(report.cases.at(-1)));
        for (const pre of note.pres) assert(!pre.scrolls || (pre.overflowX === 'auto' && pre.focusable && pre.fitsColumn), JSON.stringify(report.cases.at(-1)));
        assert.equal(note.focused, 'note');
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2));
        await page.goBack();
        await page.waitForSelector('.post-list');
        const back = await page.evaluate(() => ({ scroll: scrollY, focused: document.activeElement?.dataset.sample, view: location.search }));
        assert.equal(back.view, '?view=posts');
        assert(Math.abs(back.scroll - listScroll) <= 2, `${width}/${scale} ${id}: scroll ${back.scroll} != ${listScroll}`);
        assert.equal(back.focused, id);
      }
      await context.close();
    }

    // Keyboard-only path at a narrow and a wide window, with larger text on the narrow one.
    for (const [width, scale] of [[390, 2], [1440, 1]]) {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      if (scale !== 1) await context.addInitScript(enlargeText, scale);
      const page = await context.newPage();
      const flow = { width, scale, steps: [] };
      const step = async name => {
        const facts = await page.evaluate(() => {
          const el = document.activeElement;
          const style = getComputedStyle(el);
          const box = el.getBoundingClientRect();
          return { url: location.search + location.hash, focused: el.id || el.textContent.trim().slice(0, 40), outline: `${style.outlineStyle} ${style.outlineWidth}`, inView: box.bottom > 0 && box.top < innerHeight };
        });
        flow.steps.push({ name, ...facts });
        return facts;
      };
      await page.goto(base + '?view=posts');
      await page.waitForSelector('.post-list');
      await page.keyboard.press('Tab');
      const skip = await step('Первый Tab — ссылка пропуска');
      assert.equal(skip.focused, 'К списку заметок');
      assert(skip.inView && skip.outline.startsWith('solid'), JSON.stringify(skip));
      // Tab to the first full note title, open it with Enter.
      for (let i = 0; i < 60; i++) {
        await page.keyboard.press('Tab');
        if (await page.evaluate(() => document.activeElement.closest('.post-item:not(.is-mini) h2'))) break;
      }
      const title = await step('Tab до первого заголовка в списке');
      assert(title.outline.startsWith('solid') && title.inView, JSON.stringify(title));
      const opened = await page.evaluate(() => document.activeElement.dataset.sample);
      await page.keyboard.press('Enter');
      await page.waitForURL(url => url.search.includes(`sample=${opened}`));
      assert.equal((await step('Enter открывает заметку')).focused, 'note');
      // A topic link opens the filtered list; Back returns to the note.
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press('Tab');
        if (await page.evaluate(() => document.activeElement.closest('main .topics'))) break;
      }
      const topic = await step('Tab до темы заметки');
      await page.keyboard.press('Enter');
      await page.waitForURL(url => url.search.includes('tag='));
      const filtered = await page.locator('.post-list > li').count();
      flow.steps.push({ name: `Список темы «${topic.focused}»`, items: filtered });
      assert(filtered >= 1);
      await page.goBack();
      await page.waitForURL(url => url.search.includes(`sample=${opened}`));
      await step('Назад возвращает к заметке');
      await page.goBack();
      await page.waitForSelector('.post-list');
      const returned = await step('Назад возвращает к списку');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.sample), opened, JSON.stringify(returned));
      // A mini note: «Обсудить» opens its page at the discussion.
      await page.locator('.post-item.is-mini a[data-hash="discussion"]').first().focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(url => url.hash === '#discussion');
      const discussion = await step('«Обсудить» у мини-заметки');
      assert(discussion.focused === 'discussion' && discussion.inView, JSON.stringify(discussion));
      // Demo reply stays local and is labelled as a sample.
      await page.locator('#reply').fill('Проверка с клавиатуры');
      await page.locator('#reply').press('Tab');
      await page.keyboard.press('Enter');
      const reply = await page.locator('#comments-list .comment').last().textContent();
      flow.steps.push({ name: 'Пробный ответ', text: reply.trim() });
      assert(reply.includes('Пример ответа'));
      // Footer «Наверх» moves focus to the start of the note.
      await page.locator('.footer-links a[href="#note"]').focus();
      await page.keyboard.press('Enter');
      assert.equal((await step('«Наверх» в футере')).focused, 'note');
      report.flows.push(flow);
      await context.close();
    }
    assert.deepEqual(report.errors, []);
    report.result = 'pass';
  } catch (error) {
    report.result = 'fail';
    report.failure = error.message;
    process.exitCode = 1;
  } finally {
    await browser.close();
    report.casesCount = report.cases.length;
    fs.writeFileSync(path.join(__dirname, 'reading-inspection.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(report.result, report.casesCount, report.failure || '');
  }
})();
