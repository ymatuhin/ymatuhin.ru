const { chromium } = require(process.env.AUDIT_PLAYWRIGHT_MODULE || 'playwright-core');
const fs = require('node:fs');
const path = require('node:path');
const pages = [
  ['posts', '/posts/'], ['topic', '/tag/development/'],
  ['personal', '/posts/experiment_good_habits_21_days/'],
  ['title', '/posts/11grade/'], ['links', '/posts/git_guidelines_in_russian/'],
  ['about', '/about/'],
];
(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ru-RU', deviceScaleFactor: 1 });
  const page = await context.newPage();
  const results = [];
  try {
    for (const [name, route] of pages) {
      const response = await page.goto('https://ymatuhin.ru' + route, { waitUntil: 'load', timeout: 30000 });
      await page.waitForTimeout(1500);
      const result = await page.evaluate(() => ({
        title: document.title, url: location.href, width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
        headings: [...document.querySelectorAll('h1,h2,h3')].map(x => x.textContent.trim()),
        text: document.body.innerText,
        links: [...document.querySelectorAll('a[href]')].map(x => ({ text: x.textContent.trim().slice(0,120), href: x.getAttribute('href'), y: Math.round(x.getBoundingClientRect().top + scrollY) })),
        images: [...document.images].map(x => ({ src: x.currentSrc || x.src, alt: x.alt, loaded: x.complete && x.naturalWidth > 0 })),
      }));
      results.push({ name, status: response.status(), ...result });
      await page.screenshot({ path: path.join(__dirname, name + '-mobile.png'), fullPage: false });
      console.log(name, response.status(), result.width, result.scrollWidth);
    }
    await page.goto('https://ymatuhin.ru/', { waitUntil: 'load' });
    results.push({ name: 'home-position', ...(await page.evaluate(() => ({
      firstPost: [...document.querySelectorAll('h2')].map(x => ({ text: x.textContent, y: Math.round(x.getBoundingClientRect().top) }))[0],
      summary: [...document.querySelectorAll('summary')].map(x => ({ text: x.textContent, open: x.parentElement.open })),
    }))) });
    await page.goto('https://ymatuhin.ru/posts/claude-ai-easier-to-sign-up/', { waitUntil: 'load' });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(4000);
    const radios = await page.locator('input[type="radio"]').evaluateAll(xs => xs.map(x => ({ id: x.id, name: x.name, value: x.value, checked: x.checked })));
    results.push({ name: 'comment-controls', radios });
    const telegram = page.locator('input[type="radio"]').first();
    if (await telegram.count()) {
      await telegram.check();
      await page.waitForTimeout(4000);
      const frames = [];
      for (const frame of page.frames().slice(1)) {
        try { frames.push({ url: frame.url(), text: (await frame.locator('body').innerText({ timeout: 3000 })).slice(0,1200) }); }
        catch (e) { frames.push({ url: frame.url(), error: String(e).slice(0,200) }); }
      }
      results.push({ name: 'comment-frames', frames });
      await page.screenshot({ path: path.join(__dirname, 'short-mobile-telegram.png'), fullPage: false });
    }
    await page.goto('https://ymatuhin.ru/posts/amp/', { waitUntil: 'load' });
    const legacy = page.locator('p').filter({ hasText: "{: rel=" }).first();
    if (await legacy.count()) {
      await legacy.scrollIntoViewIfNeeded();
      results.push({ name: 'legacy-markup', text: await legacy.innerText() });
      await page.screenshot({ path: path.join(__dirname, 'long-mobile-legacy-markup.png'), fullPage: false });
    }
  } finally {
    fs.writeFileSync(path.join(__dirname, 'page-inspections.json'), JSON.stringify(results, null, 2));
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
