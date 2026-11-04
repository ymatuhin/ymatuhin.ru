// Одноразовая проверка прототипов в браузере, не production-тесты.
const { chromium } = require('/private/tmp/pw06/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const base = 'http://127.0.0.1:4178';
(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const page = await browser.newPage();
  const issues = [], states = [], routes = new Set();
  page.on('pageerror', e => issues.push(e.message));
  page.on('response', r => { if (r.status() >= 400) issues.push(`${r.status()} ${r.url()}`); });
  const out = path.join(__dirname, 'screenshots');
  fs.mkdirSync(out, { recursive: true });
  await page.goto(`${base}/posts/`);
  const siteStyle = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    return {
      font: getComputedStyle(document.querySelector('main')).fontFamily,
      palette: ['--paper', '--ink', '--accent', '--surface', '--line'].map(name => root.getPropertyValue(name)),
    };
  });
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const variant of ['cover', 'spread', 'paths', 'board', 'letter']) {
      await page.goto(`${base}/?variant=${variant}`);
      await page.evaluate(() => document.fonts.ready);
      const state = await page.evaluate(() => ({
        variant: document.querySelector('main').dataset.variant,
        newSet: document.body.classList.contains('new-home'),
        h1: document.querySelectorAll('main h1').length,
        switchers: document.querySelectorAll('.proto-switcher').length,
        overflow: document.documentElement.scrollWidth > innerWidth,
        brokenImages: [...document.querySelectorAll('main img')].filter(i => !i.complete || !i.naturalWidth).length,
        authorVisible: document.querySelector('.site-author').getBoundingClientRect().height > 0,
        footerVisible: document.querySelector('.site-footer').getBoundingClientRect().height > 0,
        fonts: [...document.querySelectorAll('main, main h1, main h2, main h3, main p')].map(e => getComputedStyle(e).fontFamily).filter((f,i,a) => a.indexOf(f) === i),
        palette: ['--paper', '--ink', '--accent', '--surface', '--line'].map(name => getComputedStyle(document.documentElement).getPropertyValue(name)),
      }));
      if (!state.newSet || state.variant !== variant || state.h1 !== 1 || state.switchers !== 1 || state.overflow || state.brokenImages) issues.push({ width, ...state });
      if (!state.authorVisible || !state.footerVisible || state.fonts.some(font => font !== siteStyle.font) || JSON.stringify(state.palette) !== JSON.stringify(siteStyle.palette)) issues.push({ width, variant, styleMismatch: true });
      states.push({ width, ...state });
      for (const href of await page.locator('main a[href^="/"]').evaluateAll(links => links.map(a => a.getAttribute('href')))) if (!href.startsWith('/?')) routes.add(href);
      if (width === 1440) await page.screenshot({ path: path.join(out, `new-${variant}-first-screen.png`) });
      await page.screenshot({ path: path.join(out, `new-${variant}-${width}.png`), fullPage: true });
    }
  }
  await page.goto(`${base}/?variant=spread`);
  await page.locator('[data-pick="2"]').click();
  const previewWorks = await page.locator('[data-preview="2"]').isVisible() && !(await page.locator('[data-preview="0"]').isVisible());
  if (!previewWorks) issues.push('Не переключается предпросмотр');
  await page.keyboard.press('ArrowRight');
  await page.waitForURL('**/?variant=paths');
  await page.reload();
  const disclosure = page.locator('.paths-routes details').nth(1);
  await disclosure.locator('summary').click();
  if (!(await disclosure.evaluate(e => e.open))) issues.push('Не раскрывается подборка');
  await page.locator('[data-cycle="prev"]').click();
  await page.waitForURL('**/?variant=spread');
  for (const route of routes) {
    const response = await page.request.get(base + route);
    if (response.status() !== 200) issues.push(`Ссылка: ${route}: ${response.status()}`);
  }
  const report = { siteStyle, states, previewWorks, localLinksChecked: routes.size, issues };
  fs.writeFileSync(path.join(__dirname, 'verification-new.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ variantsChecked: states.length, previewWorks, localLinksChecked: routes.size, issues }));
  await browser.close();
  if (issues.length) process.exitCode = 1;
})();
