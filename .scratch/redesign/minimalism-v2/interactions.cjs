const { chromium } = require('/Users/ym/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');

const executablePath =
  '/Users/ym/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell';

(async () => {
  const browser = await chromium.launch({ executablePath });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('http://localhost:8080/?design=mono', { waitUntil: 'networkidle' });
  const initial = await page.evaluate(() => ({
    design: document.documentElement.dataset.design,
    switcherHidden: document.querySelector('.design-switcher').hidden,
    optionsVisible: getComputedStyle(document.querySelector('.design-options')).display !== 'none',
    active: document.querySelector('.design-options button[aria-pressed="true"]').textContent.trim(),
    url: location.href,
  }));

  await page.click('.design-switcher-toggle');
  await page.click('[data-design-choice="benji"]');
  const afterBenji = await page.evaluate(() => ({
    design: document.documentElement.dataset.design,
    stored: localStorage.getItem('minimalism-design'),
    url: location.href,
    active: document.querySelector('.design-options button[aria-pressed="true"]').textContent.trim(),
    pageLink: document.querySelector('.design-page-links a:last-child').href,
  }));

  await page.click('.design-switcher-toggle');
  const collapsed = await page.evaluate(() => ({
    attr: document.querySelector('.design-switcher').hasAttribute('data-collapsed'),
    optionsVisible: getComputedStyle(document.querySelector('.design-options')).display !== 'none',
    label: document.querySelector('.design-switcher-toggle').textContent,
    stored: localStorage.getItem('minimalism-switcher'),
  }));

  await page.reload({ waitUntil: 'networkidle' });
  const afterReload = await page.evaluate(() => ({
    design: document.documentElement.dataset.design,
    collapsed: document.querySelector('.design-switcher').hasAttribute('data-collapsed'),
    label: document.querySelector('.design-switcher-toggle').textContent,
  }));

  await page.keyboard.press('1');
  const afterKey = await page.evaluate(() => ({
    design: document.documentElement.dataset.design,
    collapsed: document.querySelector('.design-switcher').hasAttribute('data-collapsed'),
  }));

  await page.click('.design-page-links a:last-child');
  await page.waitForLoadState('networkidle');
  const post = await page.evaluate(() => ({
    url: location.href,
    design: document.documentElement.dataset.design,
    title: document.querySelector('.note-header h1')?.textContent.trim(),
    postNav: !!document.querySelector('.post-navigation'),
    footer: !!document.querySelector('.site-footer'),
  }));

  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mobile = await mobileContext.newPage();
  mobile.on('pageerror', (error) => errors.push(error.message));
  await mobile.goto('http://localhost:8080/?design=denis', { waitUntil: 'networkidle' });
  const mobileState = await mobile.evaluate(() => ({
    design: document.documentElement.dataset.design,
    collapsed: document.querySelector('.design-switcher').hasAttribute('data-collapsed'),
    toggle: document.querySelector('.design-switcher-toggle').textContent,
    switcherWidth: document.querySelector('.design-switcher').getBoundingClientRect().width,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  await mobile.click('.design-switcher-toggle');
  const mobileOpen = await mobile.evaluate(() => ({
    collapsed: document.querySelector('.design-switcher').hasAttribute('data-collapsed'),
    optionsColumns: getComputedStyle(document.querySelector('.design-options')).gridTemplateColumns,
  }));

  console.log(JSON.stringify({ initial, afterBenji, collapsed, afterReload, afterKey, post, mobileState, mobileOpen, errors }, null, 2));
  await browser.close();
})();
