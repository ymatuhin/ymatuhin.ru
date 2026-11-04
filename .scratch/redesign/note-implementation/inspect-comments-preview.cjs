const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const url = 'http://127.0.0.1:4177/posts/claude-ai-easier-to-sign-up/#comments';
(async () => {
  const browser = await chromium.launch();
  const report = { cases: [], errors: [], socialRequests: [] };
  try {
    for (const width of [320, 390, 1440]) for (const scale of [1, 2]) {
      const context = await browser.newContext({ viewport: { width, height: 950 } });
      await context.route('**/*', r => {
        if (/telegram.org|vk.ru|api\/comments/.test(r.request().url())) report.socialRequests.push(r.request().url());
        return r.request().url().startsWith('http://127.0.0.1:4177') ? r.continue() : r.abort();
      });
      const p = await context.newPage();
      p.on('pageerror', e => report.errors.push(e.message));
      await p.goto(url);
      await p.evaluate(scale => { document.documentElement.style.fontSize = `${scale * 100}%`; }, scale);
      await p.evaluate(() => document.fonts.ready);
      const nick = p.locator('#comment-nickname');
      const body = p.locator('#comment-body');
      const submit = p.locator('.comment-submit');
      await nick.fill('   '); await body.fill('   '); await submit.click();
      assert.equal(await p.locator('.comment').count(), 0);
      for (const [index, name, text] of [
        [1, 'Анна', 'Спасибо! А можно пользоваться без VPN?'],
        [2, 'Юрий', 'Доступность может меняться. Лучше проверить сейчас.'],
        [3, 'Анна', 'Понятно, спасибо за ответ!'],
      ]) {
        if (index > 1) await p.locator(`.comment[data-depth="${index - 1}"] > article > [data-reply]`).click();
        await nick.fill(name); await body.fill(text); await submit.click();
        assert.equal(await p.locator(`.comment[data-depth="${index}"]`).count(), 1);
        assert.equal(await p.locator(':focus').getAttribute('tabindex'), '-1');
      }
      assert.equal(await p.locator('.comment[data-depth="3"] [data-reply]').count(), 0);
      assert.equal(await p.locator('.comment-replies .comment-replies').count(), 1);
      await p.locator('.comment[data-depth="1"] > article > [data-reply]').click();
      await body.fill('Черновик');
      await p.locator('[data-cancel-reply]').click();
      assert.equal(await body.inputValue(), 'Черновик');
      assert(await p.locator('.comment-reply-context').isHidden());
      assert.equal(await p.locator(':focus').getAttribute('data-reply'), '');
      assert.equal(await p.locator('#comments img, #comments iframe').count(), 0);
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      if (scale === 1 && width !== 320) {
        await p.locator('#comments').screenshot({ path: path.join(__dirname, `comments-preview-${width}.png`) });
      }
      const attack = '<img src=x onerror="window.injected=true">';
      await nick.fill(attack.slice(0, 40)); await body.fill(attack + '\n' + 'Слово'.repeat(100)); await submit.click();
      assert.equal(await p.locator('#comments-list > .comment').count(), 2);
      assert.equal(await p.locator('#comments img').count(), 0);
      assert.equal(await p.evaluate(() => window.injected), undefined);
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await p.reload();
      assert.equal(await p.locator('.comment').count(), 0);
      report.cases.push({ width, scale, depth: 3, overflow: false, passed: true });
      await context.close();
    }
    const nojs = await browser.newContext({ javaScriptEnabled: false });
    const p = await nojs.newPage(); await p.goto(url);
    assert(await p.locator('#comment-nickname').isDisabled());
    assert(await p.locator('.comment-submit').isDisabled());
    report.noJavaScript = 'form disabled; explanation visible';
    assert.deepEqual(report.errors, []); assert.deepEqual(report.socialRequests, []);
    report.ok = true;
  } finally {
    await browser.close();
    fs.writeFileSync(path.join(__dirname, 'comments-preview.json'), JSON.stringify(report, null, 2));
  }
  console.log(JSON.stringify(report));
})().catch(e => { console.error(e); process.exitCode = 1; });
