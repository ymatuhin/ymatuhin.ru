const { chromium } = require(process.env.AUDIT_PLAYWRIGHT_MODULE || 'playwright-core');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto('https://ymatuhin.ru/posts/amp/', { waitUntil: 'load' });
    const result = await page.evaluate(() => ({
      viewport: innerWidth, documentWidth: document.documentElement.scrollWidth,
      clippedInlineCode: [...document.querySelectorAll('p code')].filter(x => x.getBoundingClientRect().right > innerWidth).map(x => ({
        text: x.textContent, left: x.getBoundingClientRect().left, right: x.getBoundingClientRect().right,
        whiteSpace: getComputedStyle(x).whiteSpace, display: getComputedStyle(x).display,
        ancestors: [x, x.parentElement, x.parentElement.parentElement, document.body, document.documentElement].map(el => ({
          tag: el.tagName, class: el.className, overflowX: getComputedStyle(el).overflowX,
          clientWidth: el.clientWidth, scrollWidth: el.scrollWidth,
        })),
      })),
    }));
    fs.writeFileSync(path.join(__dirname, 'code-overflow.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
