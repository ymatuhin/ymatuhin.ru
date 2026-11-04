import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { parseDocument, DomUtils } from 'htmlparser2';
const require = createRequire(import.meta.url);
const { chromium } = require('/Users/ym/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const report = { pages: 0, externalLinks: 0, cases: [], errors: [] };
const arrow = n => (n.attribs?.class || '').split(/\s+/).includes('external-arrow');
for (const file of fs.readdirSync('_site', { recursive: true }).filter(f => f.endsWith('.html'))) {
  const doc = parseDocument(fs.readFileSync(`_site/${file}`, 'utf8'));
  for (const a of DomUtils.findAll(n => n.name === 'a' && n.attribs.href, doc.children)) {
    let url;
    try { url = new URL(a.attribs.href, 'https://ymatuhin.ru'); } catch { continue; }
    const external = ['http:', 'https:'].includes(url.protocol) && url.hostname.replace(/^www\./, '') !== 'ymatuhin.ru';
    assert.equal(DomUtils.findAll(arrow, a.children).length, external ? 1 : 0, `${file}: ${a.attribs.href}`);
    if (external) report.externalLinks++;
  }
  report.pages++;
}
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  await context.route('**/*', r => r.request().url().startsWith('http://127.0.0.1:4177') ? r.continue() : r.abort());
  const p = await context.newPage();
  p.on('pageerror', e => report.errors.push(e.message));
  for (const width of [320, 1440]) for (const url of ['/', '/projects/', '/tag/javascript/', '/posts/javascript-30/', '/posts/git_guidelines_in_russian/']) {
    await p.setViewportSize({ width, height: 900 });
    await p.goto('http://127.0.0.1:4177' + url);
    await p.evaluate(() => document.fonts.ready);
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${url} ${width}`);
    const arrows = p.locator('a > svg.external-arrow:visible');
    if (width === 320 && url === '/tag/javascript/') {
      assert.equal(await arrows.count(), 0); // Mobile layout hides the author contacts.
    } else {
      await arrows.first().waitFor({ state: 'visible' });
      const size = await arrows.first().boundingBox();
      assert(size.width > 0 && Math.abs(size.width - size.height) < 1);
    }
    if (url === '/posts/javascript-30/') await p.screenshot({ path: `.scratch/redesign/posts-implementation/external-links-${width}.png` });
    report.cases.push({ url, width, passed: true });
  }
  assert.deepEqual(report.errors, []);
  report.ok = true;
} finally {
  await browser.close();
  fs.writeFileSync('.scratch/redesign/posts-implementation/external-links-inspection.json', JSON.stringify(report, null, 2));
}
console.log(JSON.stringify({ ok: report.ok, pages: report.pages, externalLinks: report.externalLinks, cases: report.cases.length }));
