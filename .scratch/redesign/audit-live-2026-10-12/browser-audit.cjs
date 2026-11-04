// Read-only audit of the published site. No clicks, form submissions or app changes.
const { chromium } = require(process.env.AUDIT_PLAYWRIGHT_MODULE || 'playwright-core');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const out = __dirname;
const base = 'https://ymatuhin.ru';
const pages = [
  ['home', '/'],
  ['short', '/posts/claude-ai-easier-to-sign-up/'],
  ['long', '/posts/amp/'],
];
const profiles = [
  { name: 'desktop', viewport: { width: 1440, height: 1000 }, cpu: 1 },
  { name: 'mobile', viewport: { width: 390, height: 844 }, cpu: 4,
    network: { offline: false, latency: 150, downloadThroughput: 1600000 / 8, uploadThroughput: 750000 / 8, connectionType: 'cellular3g' } },
];
const report = { started: new Date().toISOString(), base, profiles,
  method: 'Three fresh browser contexts per page/profile, HTTP cache disabled; observe for 5 seconds after load, before scrolling. Mobile is viewport/CPU/network emulation in desktop Chromium, not a real phone. LCP/CLS are lab observations, not field metrics. No optimization target.',
  runs: [], inspections: [] };
const save = () => fs.writeFileSync(path.join(out, 'browser-results.json'), JSON.stringify(report, null, 2));
(async () => {
  const browser = await chromium.launch({ headless: true });
  report.browser = await browser.version();
  report.node = process.version;
  try {
    for (const profile of profiles) for (const [name, route] of pages) for (let run = 1; run <= 3; run++) {
      const context = await browser.newContext({ viewport: profile.viewport, deviceScaleFactor: 1, locale: 'ru-RU' });
      const page = await context.newPage();
      const errors = [], failures = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('requestfailed', r => failures.push({ url: r.url(), failure: r.failure()?.errorText }));
      const cdp = await context.newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu });
      if (profile.network) await cdp.send('Network.emulateNetworkConditions', profile.network);
      await page.addInitScript(() => {
        window.auditMetrics = { lcp: null, cls: 0, longTasks: [] };
        new PerformanceObserver(list => { for (const e of list.getEntries()) window.auditMetrics.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver(list => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.auditMetrics.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver(list => { for (const e of list.getEntries()) window.auditMetrics.longTasks.push(e.duration); }).observe({ type: 'longtask', buffered: true });
      });
      const result = { name, route, profile: profile.name, run, started: new Date().toISOString() };
      try {
        const response = await page.goto(base + route, { waitUntil: 'load', timeout: 45000 });
        result.status = response.status();
        result.finalUrl = page.url();
        result.responseHeaders = Object.fromEntries(Object.entries(response.headers()).filter(([k]) => ['last-modified', 'etag', 'content-type', 'server', 'content-length'].includes(k)));
        const html = await response.body();
        result.htmlSha256 = crypto.createHash('sha256').update(html).digest('hex');
        if (run === 1 && profile.name === 'desktop') fs.writeFileSync(path.join(out, name + '.html'), html);
        await page.waitForTimeout(5000);
        result.metrics = await page.evaluate(() => {
          const nav = performance.getEntriesByType('navigation')[0];
          const resources = performance.getEntriesByType('resource');
          return { ...window.auditMetrics,
            fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
            ttfb: nav.responseStart - nav.requestStart, load: nav.loadEventEnd,
            domContentLoaded: nav.domContentLoadedEventEnd,
            knownTransferBytes: nav.transferSize + resources.reduce((a, r) => a + r.transferSize, 0),
            resourceCount: resources.length,
            resources: resources.map(r => ({ url: r.name, duration: r.duration, transferSize: r.transferSize })),
          };
        });
        if (run === 1) {
          await page.screenshot({ path: path.join(out, `${name}-${profile.name}.png`), fullPage: false });
          const inspection = await page.evaluate(() => {
            const text = document.querySelector('article') || document.querySelector('main') || document.body;
            const paragraph = text.querySelector('p');
            const style = paragraph ? getComputedStyle(paragraph) : null;
            return {
              title: document.title, headings: [...document.querySelectorAll('h1,h2,h3')].map(x => ({ tag: x.tagName, text: x.textContent.trim() })),
              width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
              textStyle: style ? { fontSize: style.fontSize, lineHeight: style.lineHeight, color: style.color, fontFamily: style.fontFamily, width: paragraph.getBoundingClientRect().width } : null,
              images: [...document.images].map(x => ({ src: x.currentSrc || x.src, alt: x.alt, loaded: x.complete && x.naturalWidth > 0 })),
              links: [...text.querySelectorAll('a[href]')].map(x => ({ text: x.textContent.trim().slice(0,100), href: x.getAttribute('href') })),
              bodyText: document.body.innerText,
            };
          });
          report.inspections.push({ name, profile: profile.name, ...inspection });
          if (name !== 'home') {
            await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
            await page.waitForTimeout(4000);
            const commentState = await page.evaluate(() => ({
              frames: [...document.querySelectorAll('iframe')].map(x => ({ src: x.src, title: x.title, width: x.getBoundingClientRect().width, height: x.getBoundingClientRect().height })),
              bottomText: document.body.innerText.slice(-2500),
            }));
            report.inspections.push({ name, profile: profile.name, afterScroll: commentState });
            await page.screenshot({ path: path.join(out, `${name}-${profile.name}-bottom.png`), fullPage: false });
          }
        }
      } catch (e) { result.error = String(e); }
      result.errors = errors;
      result.failures = failures;
      report.runs.push(result);
      save();
      console.log(JSON.stringify({ name, profile: profile.name, run, status: result.status, lcp: result.metrics?.lcp, cls: result.metrics?.cls, error: result.error }));
      await context.close();
    }
  } finally { report.finished = new Date().toISOString(); save(); await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
