import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { parseDocument, DomUtils } from 'htmlparser2';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const dir = '.scratch/redesign/tag-implementation';
const base = 'http://127.0.0.1:4177';
const report = { tags: [], cases: [], flows: [], errors: [] };
const hasClass = (n, c) => (n.attribs?.class || '').split(/\s+/).includes(c);
const find = (doc, c) => DomUtils.findOne(n => hasClass(n, c), doc.children);
const links = doc => DomUtils.findAll(n => n.name === 'a', doc.children);
const home = parseDocument(fs.readFileSync('_site/posts/index.html', 'utf8'));
const tagLinks = links(find(home, 'list-side')).filter(a => a.attribs.href.startsWith('/tag/'));
assert.equal(tagLinks.length, 36);
for (const a of tagLinks) {
  const url = a.attribs.href;
  const doc = parseDocument(fs.readFileSync(`_site${url}index.html`, 'utf8'));
  const cards = DomUtils.findAll(n => hasClass(n, 'card-link'), doc.children);
  const feed = parseDocument(fs.readFileSync(`_site${url}feed.xml`, 'utf8'), { xmlMode: true });
  const items = DomUtils.findAll(n => n.name === 'item', feed.children);
  const expected = items.map(item => new URL(DomUtils.textContent(DomUtils.findOne(n => n.name === 'link', item.children))).pathname);
  assert.deepEqual(cards.map(c => c.attribs.href), expected, url);
  assert.equal(Number(DomUtils.textContent(find(doc, 'tag-post-count'))), cards.length);
  for (const picker of DomUtils.findAll(n => hasClass(n, 'list-topics-picker'), doc.children)) {
    assert.deepEqual(links(picker).filter(n => n.attribs['aria-current']).map(n => n.attribs.href), [url]);
  }
  assert(DomUtils.findOne(n => n.name === 'link' && n.attribs.type === 'application/rss+xml' && n.attribs.href === `${url}feed.xml`, doc.children));
  assert(links(find(doc, 'author-links')).some(n => n.attribs.href === `${url}feed.xml`));
  assert.equal(new Set(DomUtils.findAll(n => n.attribs?.id?.startsWith('post-'), doc.children).map(n => n.attribs.id)).size, cards.length);
  report.tags.push({ url, count: cards.length });
}
const baseline = JSON.parse(fs.readFileSync(`${dir}/baseline.json`));
const files = fs.readdirSync('_site', { recursive: true }).filter(f => f.endsWith('.html') || f.endsWith('feed.xml'));
assert.deepEqual(files.sort(), Object.keys(baseline).sort());
report.changedPages = files.filter(f => crypto.createHash('sha256').update(fs.readFileSync(`_site/${f}`)).digest('hex') !== baseline[f]);
const browser = await chromium.launch();
try {
  const context = await browser.newContext();
  await context.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
  const p = await context.newPage();
  p.on('pageerror', e => report.errors.push(e.message));
  const samples = ['/tag/javascript/', '/tag/archive/', report.tags.at(-1).url];
  for (const url of samples) for (const width of [320, 390, 768, 1100, 1440]) for (const scale of [1, 2]) {
    await p.setViewportSize({ width, height: 900 }); await p.goto(base + url);
    await p.evaluate(scale => { document.documentElement.style.fontSize = `${scale * 100}%`; }, scale);
    await p.evaluate(() => document.fonts.ready);
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${url} ${width}/${scale}`);
    assert.equal(await p.locator('.post-card').count(), report.tags.find(t => t.url === url).count);
    const side = await p.locator('.list-side').isVisible();
    if (!side) await p.locator('.list-topics-inline > summary').click();
    const picker = p.locator(side ? '.list-side .list-topics-picker' : '.list-topics-inline .list-topics-picker');
    assert(await picker.locator('[aria-current="page"]').isVisible());
    assert.equal(await picker.locator('[aria-current="page"]').getAttribute('href'), url);
    const button = picker.locator('button');
    const expanded = await button.getAttribute('aria-expanded') === 'true';
    assert.equal(expanded, url === samples[2]);
    await button.click(); assert.equal(await button.getAttribute('aria-expanded'), String(!expanded));
    await button.click(); assert.equal(await button.getAttribute('aria-expanded'), String(expanded));
    if (scale === 1 && [390, 1440].includes(width)) {
      if (!side) await p.locator('.list-topics-inline > summary').click();
      await p.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); });
      await p.screenshot({ path: `${dir}/${url.split('/')[2]}-${width}.png` });
    }
    report.cases.push({ url, width, scale, passed: true });
  }
  await p.setViewportSize({ width: 1440, height: 900 }); await p.goto(base + '/tag/javascript/');
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter');
  assert.equal(await p.locator(':focus').getAttribute('id'), 'note');
  const card = p.locator('.card-link').nth(2); const href = await card.getAttribute('href');
  await card.focus(); const y = await p.evaluate(() => scrollY); await p.keyboard.press('Enter');
  await p.waitForURL(base + href); await p.goBack();
  await p.waitForFunction(href => document.activeElement.getAttribute('href') === href, href);
  await p.waitForFunction(y => Math.abs(scrollY - y) < 3, y);
  report.flows.push('keyboard skip → card → article → Back restores focus and scroll');
  await p.locator('.list-side a[href="/tag/css/"]').click(); await p.waitForURL(base + '/tag/css/');
  await p.locator('.list-side a[href="/posts/"]').click(); await p.waitForURL(base + '/posts/');
  assert.equal(await p.locator('.list-side [aria-current]').getAttribute('href'), '/posts/');
  report.flows.push('switch topic → all posts');
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } });
  const q = await nojs.newPage(); await q.goto(base + samples[2]);
  await q.locator('.list-topics-inline > summary').click();
  assert(await q.locator('.list-topics-inline [aria-current]').isVisible());
  assert.equal(await q.locator('.list-topics-inline a[href^="/tag/"]').count(), 36);
  await q.locator('.card-link').first().click(); assert(q.url().includes('/posts/'));
  report.flows.push('mobile topics and article navigation without JavaScript');
  assert.deepEqual(report.errors, []); report.ok = true;
} finally {
  await browser.close(); fs.writeFileSync(`${dir}/inspection.json`, JSON.stringify(report, null, 2));
}
console.log(JSON.stringify({ ok: report.ok, tags: report.tags.length, cases: report.cases.length, flows: report.flows, changedPages: report.changedPages.length }));
