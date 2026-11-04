const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('/Users/ym/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root = path.resolve(process.env.VERIFY_SITE || '_site');
const out = __dirname;
const report = { cases: [], errors: [] };
(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext();
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin !== 'http://widgets.local') return route.abort();
      let file = path.join(root, decodeURIComponent(url.pathname));
      if (url.pathname.startsWith('/assets/img-optimized/')) {
        file = path.resolve('.cache/eleventy-img', path.basename(url.pathname));
      }
      if (url.pathname.endsWith('/')) file = path.join(file, 'index.html');
      if (!fs.existsSync(file)) {
        report.errors.push(`Missing file: ${url.pathname}`);
        return route.fulfill({ status: 404, body: 'Not found' });
      }
      const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
      await route.fulfill({ path: file, contentType: types[path.extname(file)] });
    });
    const page = await context.newPage();
    page.on('pageerror', e => report.errors.push(e.message));
    for (const width of [320, 390, 768, 1100, 1440]) {
      for (const url of ['/', '/posts/', '/tag/css/', '/posts/rem_vs_em/']) {
        await page.setViewportSize({ width, height: 1000 });
        await page.goto('http://widgets.local' + url);
        await page.evaluate(() => document.fonts.ready);
        const state = await page.evaluate(() => {
          const main = document.querySelector('main').getBoundingClientRect();
          const visibleWidgets = [...document.querySelectorAll('.author-widgets')].filter(el => el.getClientRects().length);
          const widgets = visibleWidgets[0].getBoundingClientRect();
          const mainElement = document.querySelector('main');
          return {
            widgetCopies: visibleWidgets.length,
            widgetsFollowMain: Boolean(mainElement.compareDocumentPosition(visibleWidgets[0]) & Node.DOCUMENT_POSITION_FOLLOWING),
            overflow: document.documentElement.scrollWidth > innerWidth,
            headings: [...document.querySelectorAll('.sidebar-widget h2')].map(el => el.textContent.trim()),
            nav: [...document.querySelectorAll('.site-nav a')].map(el => el.textContent.trim()),
            aboutVisible: Boolean(document.querySelector('.author-description a[href="/about/"]')?.getClientRects().length),
            main: { x: main.x, bottom: main.bottom },
            widgets: { x: widgets.x, top: widgets.top },
            links: [...document.querySelectorAll('.sidebar-widget a[href^="/"]')].map(el => el.getAttribute('href')),
          };
        });
        assert(!state.overflow, `Overflow at ${width} ${url}`);
        assert.equal(state.widgetCopies, 1);
        assert.equal(state.nav.length, 0);
        assert(state.aboutVisible, `About link hidden at ${width} ${url}`);
        for (const title of ['Проекты', 'Контакты']) assert(state.headings.includes(title));
        if (url === '/') for (const title of ['Подписаться', 'Сейчас', 'Качественный контент']) assert(state.headings.includes(title));
        if (width < 1024) {
          assert(state.widgetsFollowMain, `Mobile keyboard order at ${width} ${url}`);
          assert(state.widgets.top >= state.main.bottom, `Mobile widgets precede content at ${width} ${url}`);
        }
        else assert(state.widgets.x < state.main.x, `Desktop widgets are not on left at ${width} ${url}`);
        for (const href of state.links) assert(fs.existsSync(path.join(root, href, href.endsWith('/') ? 'index.html' : '')), `Broken link ${href}`);
        report.cases.push({ width, url, ...state });
        if (url === '/' && [390, 1440].includes(width)) await page.screenshot({ path: path.join(out, `home-${width}.png`), fullPage: width === 390 });
        if (url === '/posts/rem_vs_em/' && width === 1440) await page.screenshot({ path: path.join(out, 'post-1440.png') });
      }
    }
    assert.deepEqual(report.errors, []);
    fs.writeFileSync(path.join(out, 'checks.json'), JSON.stringify(report, null, 2));
    console.log(`Passed ${report.cases.length} browser cases; no overflow, page errors or broken widget links.`);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
