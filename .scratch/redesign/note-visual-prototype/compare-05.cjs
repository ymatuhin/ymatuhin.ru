// Stage 06: note geometry must match the accepted 05 snapshot (served separately) in clean mode.
const { chromium } = require(process.env.PROTOTYPE_PLAYWRIGHT_MODULE || 'playwright');
const before = process.env.BEFORE_URL || 'http://127.0.0.1:4185/';
const after = process.env.PROTOTYPE_URL || 'http://127.0.0.1:4175/';
const ids = ['short','long','title','personal','links','mini-link','mini-personal','mini-code'];
const sel = ['.site-author','.avatar','.site-nav','.note-header h1','.metadata','.prose','.prose pre','.prose img','.article-side','.reactions-side','.reactions-inline','.discussion','.submit','.related','.site-footer'];
const grab = async (p, url) => { await p.goto(url); await p.waitForSelector('.prose'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(100);
  return p.evaluate(sel => Object.fromEntries(sel.map(s => { const e = [...document.querySelectorAll(s)].find(e => e.checkVisibility()); if (!e) return [s, null]; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return [s, [Math.round(r.x), Math.round(r.y + scrollY), Math.round(r.width), Math.round(r.height), c.fontSize, c.fontWeight, c.color]]; })), sel); };
(async () => {
  const b = await chromium.launch(process.env.PROTOTYPE_CHROMIUM ? { executablePath: process.env.PROTOTYPE_CHROMIUM } : {});
  let diffs = 0, n = 0;
  for (const w of [390, 1100, 1440]) { const p = await b.newPage({ viewport: { width: w, height: 900 } });
    for (const id of ids) for (const c of ['0','2']) { n++;
      const a = await grab(p, `${before}?clean=1&sample=${id}&comments=${c}`), z = await grab(p, `${after}?clean=1&sample=${id}&comments=${c}`);
      for (const s of sel) if (JSON.stringify(a[s]) !== JSON.stringify(z[s])) { diffs++; console.log(w, id, c, s, JSON.stringify(a[s]), '->', JSON.stringify(z[s])); } }
    await p.close(); }
  console.log('cases', n, 'diffs', diffs); await b.close();
})();
