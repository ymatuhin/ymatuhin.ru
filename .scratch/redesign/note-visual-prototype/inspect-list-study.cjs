// Browser inspection of the disposable list compositions; no screenshots.
const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.PROTOTYPE_URL || 'http://127.0.0.1:4175/';
const report = { checkedAt: new Date().toISOString(), cases: [], errors: [] };
(async () => {
  const browser = await chromium.launch(process.env.PROTOTYPE_CHROMIUM ? { executablePath: process.env.PROTOTYPE_CHROMIUM } : {});
  report.browser = browser.version();
  try {
    for (const layout of ['cards', 'contrast', 'grid', 'rail', 'original']) {
      for (const discussion of layout === 'cards' ? ['pair', 'group', 'split'] : ['pair']) {
      for (const width of [320, 390, 768, 1100, 1440]) for (const scale of [1, 2]) {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript(scale => new MutationObserver((_, observer) => {
          if (!document.documentElement) return;
          document.documentElement.style.fontSize = `${scale * 100}%`;
          observer.disconnect();
        }).observe(document, { childList: true }), scale);
        const page = await context.newPage();
        page.on('pageerror', e => report.errors.push(e.message));
        page.on('response', r => { if (r.status() >= 400) report.errors.push(`${r.status()} ${r.url()}`); });
        await page.goto(`${base}?view=posts&list=${layout}&discussion=${discussion}`);
        await page.waitForSelector('.post-list');
        await page.evaluate(() => document.fonts.ready);
        await page.waitForFunction(() => [...document.images].every(img => img.complete));
        const facts = await page.evaluate(() => ({
          layout: document.querySelector('[data-list]').dataset.list,
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          count: document.querySelectorAll('.post-item').length,
          dates: [...document.querySelectorAll('.post-item time:not(.updated-mark time)')].map(t => t.dateTime),
          sideVisible: !!document.querySelector('.list-side')?.checkVisibility(),
          inlineVisible: !!document.querySelector('.list-topics-inline')?.checkVisibility(),
          toolbarOverflow: document.querySelector('.tool-list').scrollWidth > document.querySelector('.prototype-tools').clientWidth,
          miniTexts: [...document.querySelectorAll('.is-mini .prose')].map(e => e.textContent),
          brokenImages: [...document.images].filter(img => !img.naturalWidth).length,
          discussionStyles: [...document.querySelectorAll('.card-footer')].map(el => el.dataset.discussion),
          sources: [...document.querySelectorAll('.source-mark')].map(el => ({ source: el.dataset.source, color: getComputedStyle(el).backgroundColor })),
          cardDetails: [...document.querySelectorAll('.post-card')].map(card => {
            const bounds = card.getBoundingClientRect();
            const title = document.querySelector('.note-header h1').getBoundingClientRect();
            const body = card.querySelector('.card-content').getBoundingClientRect();
            const footer = card.querySelector('.card-footer').getBoundingClientRect();
            const metadata = card.querySelector('.metadata');
            const actionBox = card.querySelector('.card-actions').getBoundingClientRect();
            const tags = card.querySelector('.topics')?.getBoundingClientRect();
            const reactions = card.querySelector('.reactions-feed')?.getBoundingClientRect();
            return {
              alignedWithTitle: Math.abs(bounds.left - title.left) <= 1 && Math.abs(bounds.right - title.right) <= 1,
              sampleId: card.querySelector('a[data-hash="discussion"]').dataset.sample,
              discusses: !!card.querySelector('a[data-hash="discussion"]'),
              telegram: !!card.querySelector('[data-external-demo]'),
              mini: card.classList.contains('is-mini'),
              footerBelow: footer.top >= body.bottom,
              tagsPlaced: !tags || (card.classList.contains('is-mini') ? tags.bottom <= body.top : tags.top >= footer.top && tags.bottom <= footer.bottom),
              reactionsInFooter: !reactions || !!card.querySelector('.card-footer .reactions-feed'),
              reactionsAndLinksSameRow: !reactions || (reactions.top < actionBox.bottom && actionBox.top < reactions.bottom),
              dateAbove: card.querySelector('.entry-date').getBoundingClientRect().bottom <= body.top,
              metadataAtStart: Math.abs(metadata.getBoundingClientRect().left - footer.left) <= 1,
              actionsAtEnd: Math.abs(actionBox.right - footer.right) <= 1,
              outdatedWithDate: !card.classList.contains('is-outdated') || !!card.querySelector('.card-meta .outdated-mark'),
              source: card.querySelector('.source-mark')?.getAttribute('aria-label') || null,
              background: getComputedStyle(card).backgroundColor,
              border: getComputedStyle(card).border,
              actions: [...card.querySelectorAll('.card-action')].map(action => ({
                external: action.hasAttribute('data-external-demo'),
                arrow: !!action.querySelector('svg.external-arrow'),
                textArrow: action.textContent.includes('↗'),
                underline: getComputedStyle(action.querySelector('.card-action-text')).textDecorationLine,
                surroundingDecoration: getComputedStyle(action).textDecorationLine,
                borderWidth: getComputedStyle(action).borderWidth,
              })),
              outerGap: parseFloat(getComputedStyle(card.querySelector('article')).gap),
              paragraphGaps: [...card.querySelectorAll('.prose > p + p')].map(p => parseFloat(getComputedStyle(p).marginBlockStart)),
            };
          }),
        }));
        assert.equal(facts.layout, layout);
        assert(!facts.overflow && !facts.toolbarOverflow, JSON.stringify({ width, scale, ...facts }));
        assert.equal(facts.count, 8);
        assert.equal(facts.brokenImages, 0);
        assert.equal(facts.miniTexts.length, 3);
        assert.deepEqual(facts.dates, facts.dates.toSorted((a, b) => b.localeCompare(a)));
        assert.equal(facts.sideVisible, layout !== 'original' && width >= 84 * 16 * scale);
        assert.equal(facts.inlineVisible, layout !== 'original' && !facts.sideVisible);
        for (const style of facts.discussionStyles) assert.equal(style, discussion);
        if (facts.cardDetails.length) {
          assert.equal(facts.sources.filter(s => s.source === 'x').length, 1);
          assert.equal(facts.sources.find(s => s.source === 'x').color, 'oklch(0 0 none)');
        }
        for (const card of facts.cardDetails) {
          if (layout === 'cards' || layout === 'contrast') assert(card.alignedWithTitle, `Card edges differ from heading: ${layout}/${width}/${scale}`);
          assert(card.discusses && card.footerBelow && card.tagsPlaced && card.dateAbove && card.metadataAtStart && card.actionsAtEnd && card.outdatedWithDate, JSON.stringify(card));
          assert(card.reactionsInFooter);
          if (layout === 'cards' && width === 1440 && scale === 1) assert(card.reactionsAndLinksSameRow, JSON.stringify(card));
          assert.equal(card.telegram, card.mini && card.sampleId !== 'mini-code');
          assert.equal(!!card.source, card.mini);
          assert.equal(card.background, facts.cardDetails[0].background);
          assert.equal(card.border, facts.cardDetails[0].border);
          assert.equal(card.actions[0].external, false);
          for (const action of card.actions) {
            assert.equal(action.surroundingDecoration, 'none');
            assert.equal(action.arrow, action.external);
            assert(!action.textArrow);
            assert(action.underline.includes('underline'));
            assert.equal(action.borderWidth, '0px');
          }
          assert.equal(card.outerGap, 24 * scale);
          for (const gap of card.paragraphGaps) assert.equal(gap, 12 * scale);
        }
        if (facts.cardDetails.length) {
          const telegram = page.locator('[data-external-demo]').first();
          const before = page.url();
          await telegram.focus();
          await page.keyboard.press('Enter');
          assert.equal(page.url(), before);
          assert.equal(await telegram.getAttribute('aria-expanded'), 'true');
          assert(await page.locator('.card-demo-note').first().isVisible());
          await page.keyboard.press('Enter');
          assert(!(await page.locator('.card-demo-note').first().isVisible()));
        }
        // Open a full note and a mini note; Back must preserve layout, focus and position.
        const links = ['.post-item:not(.is-mini) h2 a'];
        if (!facts.cardDetails.length) links.push('.post-item.is-mini a[data-sample]:not([data-hash])');
        if (facts.cardDetails.length) links.push('.post-card:not(.is-mini) a[data-hash]', '.post-card.is-mini a[data-hash]');
        for (const selector of links) {
          const link = page.locator(selector).first();
          const sample = await link.getAttribute('data-sample');
          const hash = await link.getAttribute('data-hash');
          await page.evaluate(() => document.addEventListener('click', () => window.listScroll = scrollY, { once: true, capture: true }));
          await link.click();
          await page.waitForURL(url => url.searchParams.get('sample') === sample);
          if (hash) {
            assert.equal(new URL(page.url()).hash, '#discussion');
            assert.equal(await page.evaluate(() => document.activeElement.id), 'discussion');
          }
          const scroll = await page.evaluate(() => window.listScroll);
          await page.goBack();
          await page.waitForSelector('.post-list');
          const back = await page.evaluate(() => ({ layout: document.querySelector('[data-list]').dataset.list, sample: document.activeElement.dataset.sample, scroll: scrollY }));
          assert.equal(back.layout, layout);
          assert.equal(new URL(page.url()).searchParams.get('discussion') || 'pair', discussion);
          assert.equal(back.sample, sample);
          assert(Math.abs(back.scroll - scroll) <= 2, JSON.stringify(back));
        }
        if (layout !== 'original') {
          const topic = facts.sideVisible ? '.list-side a[data-tag]' : '.list-topics-inline a[data-tag]';
          if (!facts.sideVisible) await page.locator('.list-topics-inline summary').click();
          await page.locator(topic).first().click();
          await page.waitForURL(url => url.searchParams.has('tag'));
          assert.equal(await page.locator('[data-list]').getAttribute('data-list'), layout);
          assert(await page.locator('.post-item').count() > 0);
        }
        report.cases.push({ width, scale, discussion, ...facts, miniTexts: undefined });
        await context.close();
      }
      }
    }
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`${base}?view=posts&list=cards`);
    await page.waitForSelector('.post-list');
    await page.locator('#discussion-style').selectOption('group');
    assert.equal(new URL(page.url()).searchParams.get('discussion'), 'group');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('[data-list]').getAttribute('data-list'), 'contrast');
    await page.reload();
    await page.waitForSelector('.post-list');
    assert.equal(await page.locator('[data-list]').getAttribute('data-list'), 'contrast');
    assert.equal(await page.locator('#discussion-style').inputValue(), 'group');
    assert.equal(await page.locator('.card-footer').first().getAttribute('data-discussion'), 'group');
    await page.locator('#list-next').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('[data-list]').getAttribute('data-list'), 'grid');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'list-next');
    assert.equal(await page.locator('#list-next').evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
    await page.locator('#list-layout').selectOption('original');
    assert.equal(await page.locator('[data-list]').getAttribute('data-list'), 'original');
    report.switcher = 'pass: arrows, keyboard button, list and discussion selects, reload';
    assert.deepEqual(report.errors, []);
    report.result = 'pass';
  } catch (error) {
    report.result = 'fail'; report.failure = error.message; process.exitCode = 1;
  } finally {
    await browser.close();
    fs.writeFileSync(path.join(__dirname, 'list-study-inspection.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(report.result, report.cases.length, report.failure || '');
  }
})();
