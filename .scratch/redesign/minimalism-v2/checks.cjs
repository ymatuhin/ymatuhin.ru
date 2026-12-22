const { chromium } = require('/Users/ym/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const executablePath =
  '/Users/ym/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const routes = [
  '/',
  '/posts/session-storage-use-cases/',
  '/posts/mini-git-guidelines/',
  '/posts/amp/',
];
const designs = ['mono', 'benji', 'matt', 'denis'];
(async () => {
  const browser = await chromium.launch({ executablePath });
  const results = [];
  for (const width of [1440, 1024, 768, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    for (const design of designs) {
      for (const route of routes) {
        await page.goto(`http://localhost:8080${route}?design=${design}`, { waitUntil: 'networkidle' });
        const state = await page.evaluate(() => {
          const doc = document.documentElement;
          const overflow = doc.scrollWidth - doc.clientWidth;
          const main = document.querySelector('main');
          const h1 = document.querySelector('main h1');
          const footer = document.querySelector('.site-footer');
          return {
            overflow,
            h1: h1?.textContent.trim() || null,
            h1Visible: h1 ? h1.getBoundingClientRect().height > 1 : false,
            mainWidth: Math.round(main?.getBoundingClientRect().width || 0),
            footerVisible: !!footer && footer.getBoundingClientRect().height > 0,
            postNav: !!document.querySelector('.post-navigation'),
          };
        });
        results.push({ width, design, route, ...state });
      }
    }
    if (errors.length) results.push({ width, errors });
    await context.close();
  }
  const issues = results.filter((r) => r.overflow > 0 || r.errors);
  console.log(JSON.stringify({ count: results.length, issues, sample: results.slice(0, 8) }, null, 2));
  await browser.close();
})();
