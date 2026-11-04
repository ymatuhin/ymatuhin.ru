import fs from 'node:fs';
import assert from 'node:assert/strict';
import { parseDocument, DomUtils } from 'htmlparser2';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/Users/ym/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const hasClass = (node, name) => (node.attribs?.class || '').split(/\s+/).includes(name);
const doc = parseDocument(fs.readFileSync('_site/posts/index.html', 'utf8'));
const side = DomUtils.findOne(n => hasClass(n, 'list-side'), doc.children);
const tags = DomUtils.findAll(n => n.name === 'a' && n.attribs.href.startsWith('/tag/'), side.children);
const report = { tags: [], browser: [] };
let archivedStarted = false;
for (const tag of tags) {
  const url = tag.attribs.href;
  const page = parseDocument(fs.readFileSync(`_site${url}index.html`, 'utf8'));
  const cards = DomUtils.findAll(n => hasClass(n, 'post-card'), page.children);
  const archived = cards.length > 0 && cards.every(n => hasClass(n, 'is-outdated'));
  assert.equal(hasClass(tag, 'is-outdated'), archived, url);
  if (archived) archivedStarted = true;
  else assert(!archivedStarted, `${url} comes after archived tags`);
  report.tags.push({ url, archived });
}
assert.equal(tags.length, 36);
const archivedUrl = report.tags.find(t => t.archived).url;
const browser = await chromium.launch();
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    for (const url of ['/posts/', '/tag/javascript/', archivedUrl]) {
      await page.goto(`http://127.0.0.1:4177${url}`);
      if (width === 390) await page.locator('.list-topics-inline summary').click();
      const picker = page.locator(width === 390 ? '.list-topics-inline .list-topics-picker' : '.list-side .list-topics-picker');
      const button = picker.locator('button');
      if (await button.getAttribute('aria-expanded') === 'false') {
        assert.equal(await picker.locator('a[href^="/tag/"]:visible').count(), 15);
        await button.click();
      }
      const link = picker.locator('a.is-outdated').last();
      await page.mouse.move(0, 0);
      await page.evaluate(() => document.activeElement.blur());
      assert.equal(await link.evaluate(el => getComputedStyle(el).opacity), '0.6');
      await link.hover();
      assert.equal(await link.evaluate(el => getComputedStyle(el).opacity), '1');
      await page.mouse.move(0, 0);
      await page.keyboard.press('Tab');
      await link.focus();
      assert.equal(await link.evaluate(el => getComputedStyle(el).opacity), '1');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      if (url !== '/posts/') assert(await picker.locator('[aria-current]').isVisible());
      report.browser.push({ url, width, passed: true });
    }
    await page.close();
  }
  report.ok = true;
} finally {
  await browser.close();
  fs.writeFileSync('.scratch/redesign/tag-implementation/archived-inspection.json', JSON.stringify(report, null, 2));
}
console.log(JSON.stringify({ ok: report.ok, tags: tags.length, archived: report.tags.filter(t => t.archived).length, browserCases: report.browser.length }));
