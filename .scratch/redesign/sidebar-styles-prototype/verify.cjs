const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/private/tmp/pw06/node_modules/playwright');
const origin = 'http://127.0.0.1:4193';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  const report = { cases: [], errors: [], failedRequests: [] };
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) report.failedRequests.push(response.url()); });
  await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const variant of ['rules', 'brackets', 'rubrics', 'corners', 'compare']) {
      await page.goto(origin + (variant === 'compare' ? '/?view=compare' : '/?variant=' + variant));
      await page.evaluate(() => document.fonts.ready);
      const result = await page.evaluate(() => {
        const widgets = [...document.querySelectorAll('.w-widget')].filter(el => el.getClientRects().length);
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          widgets: widgets.length,
          clipped: widgets.flatMap(widget => [...widget.querySelectorAll('a, p, h2, strong')]).filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.textContent.trim()),
          links: widgets.flatMap(widget => [...widget.querySelectorAll('a')]).map(a => a.getAttribute('href')),
        };
      });
      report.cases.push({ width, variant, ...result });
      if (width === 1440 || width === 390) await page.screenshot({ path: path.join(__dirname, `${variant}-${width}.png`), fullPage: true });
    }
  }
  await page.goto(origin + '/?variant=rules');
  await page.keyboard.press('ArrowLeft');
  await page.waitForURL('**/?variant=corners');
  report.keyboardWrap = true;
  await page.locator('[data-cycle="next"]').click();
  await page.waitForURL('**/?variant=rules');
  await page.reload();
  report.reloadStable = await page.locator('body').getAttribute('data-widget-style') === 'rules';
  await page.locator('.w-button').focus();
  report.focus = await page.locator('.w-button').evaluate(el => ({ width: getComputedStyle(el).outlineWidth, style: getComputedStyle(el).outlineStyle }));
  const links = [...new Set(report.cases.flatMap(c => c.links).filter(href => href.startsWith('/')))];
  report.localLinks = [];
  for (const href of links) report.localLinks.push({ href, status: (await page.request.get(origin + href)).status() });
  fs.writeFileSync(path.join(__dirname, 'checks.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ cases: report.cases.length, overflow: report.cases.filter(c => c.overflow), clipped: report.cases.filter(c => c.clipped.length), errors: report.errors, failedRequests: report.failedRequests, keyboardWrap: report.keyboardWrap, reloadStable: report.reloadStable, focus: report.focus, localLinks: report.localLinks }, null, 2));
  await browser.close();
  if (report.cases.some(c => c.overflow || c.clipped.length || c.widgets !== (c.variant === 'compare' ? 20 : 5)) || report.errors.length || report.failedRequests.length || report.localLinks.some(l=>l.status !== 200)) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
