import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { parseDocument, DomUtils } from 'htmlparser2';
const require = createRequire(import.meta.url);
const { chromium } = require('/Users/ym/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const dir = '.scratch/redesign/posts-implementation';
const hasClass = (n, c) => (n.attribs?.class || '').split(/\s+/).includes(c);
const find = (doc, test) => DomUtils.findOne(test, doc.children);
const all = (doc, test) => DomUtils.findAll(test, doc.children);
const read = url => parseDocument(fs.readFileSync(`_site${url}index.html`, 'utf8'));
const urls = Array.from({ length: 8 }, (_, i) => i ? `/posts/${i + 1}/` : '/posts/');
const posts = [];
const report = { pages: [], browser: [], errors: [] };
const sitemap = fs.readFileSync('_site/sitemap.xml', 'utf8');
for (const [i, url] of urls.entries()) {
  const doc = read(url);
  assert(!find(doc, n => n.attribs?.['http-equiv'] === 'refresh'));
  assert.equal(find(doc, n => n.attribs?.rel === 'canonical').attribs.href, `https://ymatuhin.ru${url}`);
  assert(sitemap.includes(`https://ymatuhin.ru${url}</loc>`));
  if (i) assert(DomUtils.textContent(find(doc, n => n.name === 'title')).includes(`страница ${i + 1}`));
  const cards = all(doc, n => hasClass(n, 'post-card'));
  assert.equal(cards.length, i === 7 ? 8 : 12);
  posts.push(...cards.map(card => ({ url: find(card, n => hasClass(n, 'card-link')).attribs.href, date: find(card, n => n.name === 'time').attribs.datetime })));
  const nav = find(doc, n => hasClass(n, 'posts-pagination'));
  const current = find(nav, n => n.attribs?.['aria-current'] === 'page');
  assert.equal(current.name, 'span');
  assert.equal(DomUtils.textContent(current), String(i + 1));
  assert.equal(find(nav, n => n.attribs?.rel === 'prev')?.attribs.href, urls[i - 1]);
  assert.equal(find(nav, n => n.attribs?.rel === 'next')?.attribs.href, urls[i + 1]);
  for (const a of all(nav, n => n.name === 'a')) assert(urls.includes(a.attribs.href));
  report.pages.push({ url, cards: cards.length });
}
assert.equal(new Set(posts.map(p => p.url)).size, 92);
for (let i = 1; i < posts.length; i++) assert(posts[i - 1].date >= posts[i].date);
const articleUrls = fs.readdirSync('_site/posts', { withFileTypes: true }).filter(f => f.isDirectory() && !/^\d+$/.test(f.name)).map(f => `/posts/${f.name}/`).filter(url => !find(read(url), n => n.attribs?.['http-equiv'] === 'refresh'));
assert.deepEqual(posts.map(p => p.url).sort(), articleUrls.sort());
const browser = await chromium.launch();
try {
  const context = await browser.newContext();
  await context.route('**/*', r => r.request().url().startsWith('http://127.0.0.1:4177') ? r.continue() : r.abort());
  const page = await context.newPage();
  page.on('pageerror', e => report.errors.push(e.message));
  for (const width of [320, 390, 1440]) for (const scale of [1, 2]) for (const url of [urls[0], urls[1], urls[7]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`http://127.0.0.1:4177${url}`);
    await page.evaluate(scale => { document.documentElement.style.fontSize = `${scale * 100}%`; }, scale);
    const nav = page.locator('.posts-pagination');
    await nav.scrollIntoViewIfNeeded();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.equal(await nav.locator('[aria-current]').count(), 1);
    const link = nav.locator('a').first();
    await page.keyboard.press('Tab'); await link.focus();
    assert.equal(await link.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
    if (scale === 1 && url === urls[1] && width !== 320) await page.screenshot({ path: `${dir}/pagination-${width}.png` });
    report.browser.push({ width, scale, url, passed: true });
  }
  await page.goto('http://127.0.0.1:4177/posts/');
  const next = page.locator('.posts-pagination [rel="next"]');
  await next.focus(); await page.keyboard.press('Enter'); await page.waitForURL('**/posts/2/');
  await page.goBack(); await page.waitForFunction(() => document.activeElement.getAttribute('href') === '/posts/2/');
  const nojs = await browser.newContext({ javaScriptEnabled: false });
  await nojs.route('**/*', r => r.request().url().startsWith('http://127.0.0.1:4177') ? r.continue() : r.abort());
  const p = await nojs.newPage(); await p.goto('http://127.0.0.1:4177/posts/');
  await p.locator('.posts-pagination [rel="next"]').click(); await p.waitForURL('**/posts/2/');
  await p.locator('.posts-pagination [rel="prev"]').click(); await p.waitForURL('**/posts/');
  assert.deepEqual(report.errors, []);
  report.ok = true;
} finally {
  await browser.close();
  fs.writeFileSync(`${dir}/pagination-inspection.json`, JSON.stringify(report, null, 2));
}
console.log(JSON.stringify({ ok: report.ok, posts: posts.length, pages: report.pages.length, browserCases: report.browser.length }));
