// Current book-derived variants: DOM, fonts, contrast and controls; no screenshots.
const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const report = { cases: [], fonts: [], colors: [], interactions: {}, errors: [] };
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.on('pageerror', e => report.errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400) report.errors.push(`${r.status()} ${r.url()}`); });
    const ready = async () => {
      await page.waitForSelector('.prose');
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
      });
    };
    await page.goto('http://127.0.0.1:4175/?type=book-open&palette=warm-terracotta&sample=long');
    await ready();
    const samples = await page.locator('#sample option').evaluateAll(opts => opts.map(o => o.value));
    const types = { 'book-open': 'Open Sans', 'book-inter': 'Inter', 'book-roboto': 'Roboto', 'book-source': 'Source Sans 3' };
    for (const [type, sans] of Object.entries(types)) {
      await page.selectOption('#type', type);
      for (const mode of ['mixed', 'swap', 'sans']) {
        await page.locator('#swap').setChecked(mode === 'swap');
        await page.locator('#sansOnly').setChecked(mode === 'sans');
        for (const width of [390, 1440]) {
          await page.setViewportSize({ width, height: 1000 });
          for (const sample of samples) {
            await page.selectOption('#sample', sample);
            await ready();
            const row = await page.evaluate(() => ({
              overflow: document.documentElement.scrollWidth > innerWidth,
              missingImages: [...document.images].filter(i => !i.naturalWidth).length,
              controlsFit: [...document.querySelectorAll('.visual-controls select')].every(el => {
                const r = el.getBoundingClientRect(); return r.x >= 0 && r.right <= innerWidth;
              }),
            }));
            report.cases.push({ type, mode, width, sample, ...row });
            assert(!row.overflow && !row.missingImages && row.controlsFit, JSON.stringify(report.cases.at(-1)));
          }
        }
        const cdp = await page.context().newCDPSession(page);
        await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
        // Isolated Cyrillic probes use the actual page's font tokens, so fallback is detectable.
        await page.evaluate(() => {
          for (const role of ['body', 'heading']) {
            const el = document.createElement('span'); el.id = `font-probe-${role}`;
            el.textContent = 'Съешь ещё этих мягких французских булок';
            el.style.cssText = `position:fixed;inset-block-start:0;font-family:var(--font-${role});font-size:18px`;
            document.body.append(el);
          }
        });
        await page.evaluate(() => document.fonts.ready);
        const { root } = await cdp.send('DOM.getDocument');
        for (const role of ['body', 'heading']) {
          const expected = mode === 'sans' ? sans : (role === 'heading') !== (mode === 'swap') ? 'Merriweather' : sans;
          const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: `#font-probe-${role}` });
          const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
          report.fonts.push({ type, mode, role, expected, fonts });
          assert(fonts.length && fonts.every(f => f.isCustomFont && (f.familyName === expected || f.familyName.startsWith(expected + ' '))), JSON.stringify(report.fonts.at(-1)));
        }
        await page.evaluate(() => document.querySelectorAll('[id^="font-probe-"]').forEach(el => el.remove()));
        await cdp.detach();
      }
      console.log(`Checked ${type}: ${report.cases.length} layouts`);
    }
    const palettes = await page.locator('#palette option').evaluateAll(opts => opts.map(o => o.value));
    for (const palette of palettes) {
      await page.selectOption('#palette', palette);
      const row = await page.evaluate(palette => {
        const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        const rgb = token => {
          const el = document.createElement('span'); el.style.color = `var(--${token})`; document.body.append(el);
          ctx.fillStyle = getComputedStyle(el).color; ctx.fillRect(0, 0, 1, 1); el.remove();
          return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
        };
        const lum = rgb => rgb.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
        const contrast = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
        const colors = Object.fromEntries(['paper', 'surface', 'ink', 'muted', 'accent', 'accent-soft'].map(k => [k, rgb(k)]));
        const ratios = {};
        for (const fg of ['ink', 'muted', 'accent']) for (const bg of ['paper', 'surface']) ratios[`${fg}/${bg}`] = contrast(colors[fg], colors[bg]);
        ratios['white/accent'] = contrast([255, 255, 255], colors.accent);
        ratios['accent/accent-soft'] = contrast(colors.accent, colors['accent-soft']);
        return { palette, colors, ratios };
      }, palette);
      report.colors.push(row);
      assert(Object.values(row.ratios).every(r => r >= 4.5), JSON.stringify(row));
    }
    await page.goto('http://127.0.0.1:4175/?type=book-inter&palette=warm-copper&sans=1&swap=1&sample=mini-link');
    await ready();
    assert(await page.locator('#sansOnly').isChecked());
    assert(!(await page.locator('#swap').isChecked()));
    await page.locator('#reply').fill('Черновик сохраняется при выборе палитры');
    await page.locator('[data-reaction="like"]:visible').click();
    const before = await page.locator('.reaction-hint:visible').textContent();
    await page.selectOption('#palette', 'warm-bordeaux');
    await page.selectOption('#type', 'book-open');
    assert.equal(await page.locator('#reply').inputValue(), 'Черновик сохраняется при выборе палитры');
    assert.equal(await page.locator('.reaction-hint:visible').textContent(), before);
    await page.locator('#swap').check();
    assert(!(await page.locator('#sansOnly').isChecked()));
    const url = new URL(page.url());
    assert.equal(url.searchParams.get('palette'), 'warm-bordeaux');
    assert.equal(url.searchParams.get('swap'), '1');
    assert.equal(url.searchParams.get('sans'), '0');
    const links = await page.locator('[data-sample]').evaluateAll(els => els.map(el => el.href));
    assert(links.length && links.every(href => {
      const q = new URL(href).searchParams;
      return q.get('type') === 'book-open' && q.get('palette') === 'warm-bordeaux' && q.get('swap') === '1';
    }));
    await page.reload(); await ready();
    assert.equal(await page.locator('#palette').inputValue(), 'warm-bordeaux');
    assert.equal(await page.locator('#type').inputValue(), 'book-open');
    assert(await page.locator('#swap').isChecked());
    report.interactions = { independentControls: true, preservesDraftAndReaction: true, mutuallyExclusiveModes: true, relatedLinks: true, urlRestore: true };
    await page.selectOption('#type', 'system');
    await page.locator('#swap').uncheck();
    await page.selectOption('#sample', 'long');
    await ready();
    report.headingCases = [];
    const headings = await page.locator('#heading option').evaluateAll(opts => opts.filter(o => o.value !== 'auto').map(o => ({ value: o.value, label: o.textContent })));
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const heading of headings) {
        await page.selectOption('#heading', heading.value); await ready();
        const row = await page.evaluate(() => ({
          body: getComputedStyle(document.querySelector('.prose')).fontFamily,
          heading: getComputedStyle(document.querySelector('h1')).fontFamily,
          section: getComputedStyle(document.querySelector('.prose h2')).fontFamily,
          overflow: document.documentElement.scrollWidth > innerWidth,
          controlsFit: [...document.querySelectorAll('.visual-controls select')].every(el => {
            const r = el.getBoundingClientRect(); return r.x >= 0 && r.right <= innerWidth;
          }),
        }));
        report.headingCases.push({ width, selected: heading.value, ...row });
        assert(row.body.startsWith('system-ui') && row.heading === row.section && !row.overflow && row.controlsFit, JSON.stringify(row));
        assert(row.heading.includes(heading.value === 'system' ? 'system-ui' : heading.label), JSON.stringify(row));
      }
    }
    await page.selectOption('#heading', 'lora');
    await page.selectOption('#palette', 'warm-ochre');
    await page.reload(); await ready();
    assert.equal(await page.locator('#heading').inputValue(), 'lora');
    assert.equal(await page.locator('#palette').inputValue(), 'warm-ochre');
    assert.equal(await page.locator('#type').inputValue(), 'system');
    const headingLinks = await page.locator('[data-sample]').evaluateAll(els => els.map(el => el.href));
    assert(headingLinks.length && headingLinks.every(href => new URL(href).searchParams.get('heading') === 'lora'));
    await page.locator('#sansOnly').check();
    assert.equal(await page.locator('#heading').inputValue(), 'auto');
    assert.equal(await page.locator('h1').evaluate(el => getComputedStyle(el).fontFamily), await page.locator('.prose').evaluate(el => getComputedStyle(el).fontFamily));
    await page.selectOption('#heading', 'literata');
    assert(!(await page.locator('#sansOnly').isChecked()));
    await page.locator('#swap').check();
    assert.equal(await page.locator('#heading').inputValue(), 'auto');
    await page.selectOption('#heading', 'inter');
    assert(!(await page.locator('#swap').isChecked()));
    report.interactions.independentHeadingAndSystemFont = true;
    report.interactions.headingPresetExclusivity = true;
    assert.equal(report.errors.length, 0, JSON.stringify(report.errors));
    report.passed = true;
  } finally {
    fs.writeFileSync(path.join(__dirname, 'book-inspection.json'), JSON.stringify(report, null, 2) + '\n');
    await browser.close();
  }
  console.log(JSON.stringify({ passed: report.passed, layouts: report.cases.length, fontChecks: report.fonts.length, palettes: report.colors.length }));
})().catch(e => { console.error(e); process.exitCode = 1; });
