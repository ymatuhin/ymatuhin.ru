const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('/Users/ym/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');

const base = process.env.BASE || 'http://localhost:8080';
const out = path.join(__dirname, 'shots');
fs.mkdirSync(out, { recursive: true });
const designs = ['mono', 'benji', 'matt', 'denis'];
const routes = {
  home: '/',
  post: '/posts/list_http_static_servers/',
};

(async () => {
  const browser = await chromium.launch({
    executablePath:
      '/Users/ym/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const report = { errors, cases: [] };

  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
    for (const design of designs) {
      for (const [name, route] of Object.entries(routes)) {
        const url = `${base}${route}?design=${design}`;
        await page.goto(url, { waitUntil: 'networkidle' });
        await page.evaluate(async () => {
          await document.fonts.ready;
          for (const img of document.querySelectorAll('img')) {
            img.loading = 'eager';
            await img.decode().catch(() => {});
          }
        });
        const state = await page.evaluate(() => {
          const doc = document.documentElement;
          const main = document.querySelector('main');
          const footer = document.querySelector('.site-footer');
          const switcher = document.querySelector('.design-switcher');
          const bodyText = document.body.innerText;
          return {
            design: doc.dataset.design,
            page: doc.dataset.designPage,
            scrollWidth: doc.scrollWidth,
            clientWidth: doc.clientWidth,
            hasMain: !!main,
            mainWidth: main?.getBoundingClientRect().width,
            footerVisible: !!footer && footer.getBoundingClientRect().height > 0,
            switcherHidden: switcher?.hidden,
            switcherHeight: switcher?.getBoundingClientRect().height || 0,
            textLength: bodyText.length,
          };
        });
        if (width === 1440) {
          await page.screenshot({ path: path.join(out, `${design}-${name}-${width}.png`), fullPage: true });
        } else {
          await page.screenshot({ path: path.join(out, `${design}-${name}-${width}.png`), fullPage: true });
        }
        report.cases.push({ width, design, route: name, ...state });
      }
    }
  }
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
})();
