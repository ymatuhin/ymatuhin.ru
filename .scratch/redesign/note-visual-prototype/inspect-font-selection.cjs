// DOM-only inspection of editorial type/size variants and palettes; no screenshots.
const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch();
  const report = { cases: [], interactions: {}, colors: [], fonts: [], errors: [] };
  try {
    const page = await browser.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) report.errors.push(`${response.status()} ${response.url()}`);
    });
    await page.goto('http://127.0.0.1:4175/');
    await page.waitForSelector('.prose');
    await page.evaluate(() => document.fonts.ready);
    const samples = await page.locator('#sample option').evaluateAll(options => options.map(o => o.value));
    for (const type of ['lora', 'literata', 'pt']) {
    for (const scale of ['compact']) {
    for (const width of [390, 1200, 1440, 1920]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const sample of samples) {
        await page.goto(`http://127.0.0.1:4175/?look=editorial&type=${type}&scale=${scale}&sample=${sample}`);
        await page.waitForSelector('.prose');
    await page.evaluate(() => document.fonts.ready);
        await page.evaluate(() => Promise.all([...document.images].map(img => img.decode().catch(() => {}))));
        report.cases.push(await page.evaluate(({ width, sample, type, scale }) => {
          const q = selector => document.querySelector(selector);
          const text = q('.prose > p').getBoundingClientRect();
          const reactions = [...document.querySelectorAll('.reactions')].filter(el => el.checkVisibility());
          const side = q('.article-side');
          return {
            width, sample, type, scale, textX: text.x, textWidth: text.width,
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
        }, { width, sample, type, scale }));
      }
    }
    }
    }
    for (const type of ['lora', 'literata', 'pt']) {
      const palette = 'wine';
      await page.goto(`http://127.0.0.1:4175/?look=editorial&palette=${palette}&type=${type}&sample=long`);
      await page.waitForSelector('.prose');
    await page.evaluate(() => document.fonts.ready);
      if (type === 'lora') report.colors.push(await page.evaluate(palette => {
        const css = getComputedStyle(document.documentElement);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext('2d', {willReadFrequently:true});
        function rgb(token) {
          const probe = document.createElement('span');
          probe.style.color = `var(--${token})`;
          document.body.append(probe);
          ctx.fillStyle = getComputedStyle(probe).color;
          ctx.fillRect(0, 0, 1, 1); probe.remove();
          return [...ctx.getImageData(0,0,1,1).data].slice(0,3);
        }
        function luminance(rgb) { return rgb.map(v => {v /= 255; return v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4;}).reduce((a,v,i) => a+v*[.2126,.7152,.0722][i],0); }
        function contrast(a,b) { const x=luminance(a),y=luminance(b); return +((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(2); }
        const colors = Object.fromEntries(['paper','ink','muted','surface','accent','control-line','accent-soft'].map(k=>[k,rgb(k)]));
        const ratios = {};
        for (const fg of ['ink','muted','accent']) for (const bg of ['paper','surface']) ratios[`${fg}/${bg}`] = contrast(colors[fg],colors[bg]);
        ratios['white/accent'] = contrast([255,255,255],colors.accent);
        ratios['accent/accent-soft'] = contrast(colors.accent, colors['accent-soft']);
        return {palette, colors, ratios, controlContrast:contrast(colors['control-line'],colors.paper), imagesUnfiltered:[...document.images].every(img=>getComputedStyle(img).filter==='none')};
      }, palette));
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
      const {root} = await cdp.send('DOM.getDocument');
      const used = {};
      for (const selector of ['.prose > p','h1']) {
        const {nodeId} = await cdp.send('DOM.querySelector',{nodeId:root.nodeId, selector});
        used[selector] = (await cdp.send('CSS.getPlatformFontsForNode',{nodeId})).fonts;
      }
      report.fonts.push({type,used}); await cdp.detach();
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('http://127.0.0.1:4175/?sample=mini-link');
    await page.waitForSelector('.prose');
    await page.evaluate(() => document.fonts.ready);
    for (let i = 0; i < 10; i++) {
      await page.locator(`[data-reaction="${i % 2 ? 'dislike' : 'like'}"]:visible`).click();
    }
    report.interactions.reactionLimit = await page.locator('.reactions-side').evaluate(el =>
      el.querySelector('.reaction-hint').textContent === '10 из 10 реакций'
      && [...el.querySelectorAll('button')].every(button => button.disabled));
    await page.locator('#reply').fill('Проверка принятого макета');
    const sampleBefore = await page.locator('#sample').inputValue();
    const scrollBefore = await page.evaluate(() => scrollY);
    await page.selectOption('#type', 'literata');
    report.interactions.switchPreservesDraft = await page.locator('#reply').inputValue() === 'Проверка принятого макета';
    report.interactions.switchPreservesReactions = (await page.locator('.reactions-side .reaction-hint').textContent()).includes('10 из 10');
    report.interactions.switchPreservesSample = await page.locator('#sample').inputValue() === sampleBefore;
    report.interactions.switchPreservesScroll = Math.abs(await page.evaluate(() => scrollY) - scrollBefore) < 2;
    report.interactions.switchUpdatesUrl = new URL(page.url()).searchParams.get('type') === 'literata';
    report.interactions.switchUpdatesStyle = await page.locator('html').getAttribute('data-type') === 'literata';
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
    report.interactions.acceptedSettings = await page.locator('html').getAttribute('data-palette') === 'wine'
      && await page.locator('html').getAttribute('data-scale') === 'compact';
    await page.reload(); await page.waitForSelector('.prose');
    await page.evaluate(() => document.fonts.ready);
    report.interactions.reloadRestores = await page.locator('#type').inputValue() === 'literata'
      && await page.locator('html').getAttribute('data-palette') === 'wine'
      && await page.locator('html').getAttribute('data-scale') === 'compact';
    await page.selectOption('#sample','short');
    report.interactions.outlines = await page.locator('.avatar, .prose img, .discussion').evaluateAll(els =>
      els.length >= 3 && els.every(el => { const style = getComputedStyle(el); return style.outlineStyle === 'solid' && style.outlineWidth === '1px'; }));
    const failures = report.cases.filter(row => {
      const baseline = report.cases.find(other => other.width === row.width && other.type === row.type && other.scale === row.scale);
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
    report.colorOk = report.colors.every(row => row.imagesUnfiltered && row.controlContrast >= 3 && Object.values(row.ratios).every(v => v >= 4.5));
    report.webFontsOk = report.fonts.every(row => Object.values(row.used).every(fonts => fonts.length && fonts.every(font => font.isCustomFont)));
    report.ok = report.webFontsOk && report.colorOk && !failures.length && !report.errors.length && Object.values(report.interactions).every(Boolean);
    fs.writeFileSync(path.join(__dirname, 'font-selection-inspection.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ cases: report.cases.length, failures, errors: report.errors, interactions: report.interactions, webFontsOk: report.webFontsOk, colors: report.colors, fonts: report.fonts, ok: report.ok }));
    process.exitCode = report.ok ? 0 : 1;
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
