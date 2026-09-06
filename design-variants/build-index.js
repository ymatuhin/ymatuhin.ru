// Три варианта «индекс-дизайна»: главная + страница заметки из реального контента.
// home-8-index  — крупный заголовок-счётчик и таблица заметок (Бизиков × Observer)
// home-9-poster — швейцарский постер во всю ширину, поля с подписями (andmade)
// home-10-quiet — тихий моноширинный, узкая смещённая колонка (Shhh × minwookshin)
import fs from 'node:fs';
import path from 'node:path';
import MarkdownIt from 'markdown-it';

const dir = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(dir, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const labels = JSON.parse(read('src/data/english-tag-label-map.json'));
const projects = JSON.parse(read('src/data/featuredProjects.json'));
const label = (t) => labels[t.toLowerCase()] || t;

const posts = fs
  .readdirSync(path.join(root, 'src/posts'))
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const src = read(`src/posts/${f}`);
    const fm = src.split('---')[1];
    let title = (fm.match(/^title:\s*(.+)$/m) || [])[1] || f;
    title = title.trim().replace(/^['"]|['"]$/g, '').replace(/''/g, "'");
    const tags = [];
    const m = fm.match(/^tags:\n((?:\s+-\s+.+\n?)+)/m);
    if (m) for (const l of m[1].split('\n')) { const t = l.replace(/^\s+-\s+/, '').trim(); if (t) tags.push(t); }
    let description = (fm.match(/^description:\s*>-\n([\s\S]*?)\n(?=\S)/m) || [, ''])[1].split('\n').map((s) => s.trim()).join(' ').trim();
    if (!description) description = ((fm.match(/^description:\s*(.+)$/m) || [, ''])[1]).trim().replace(/^['"]|['"]$/g, '');
    const [, y, mo, d] = f.match(/^(\d{4})-(\d{2})-(\d{2})/);
    const slug = f.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
    return { title, tags, description, y: +y, m: +mo, d: +d, url: `/posts/${slug}/`, slug, file: f };
  })
  .sort((a, b) => b.file.localeCompare(a.file));

const monthsGen = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const pad = (n) => String(n).padStart(2, '0');
const iso = (p) => `${p.y}-${pad(p.m)}-${pad(p.d)}`;
const dateRu = (p, withYear = false) => `${p.d} ${monthsGen[p.m - 1]}${withYear ? ` ${p.y}` : ''}`;
const plural = (n, one, few, many) => { const m10 = n % 10, m100 = n % 100; if (m10 === 1 && m100 !== 11) return one; if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few; return many; };
const nWord = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
const domain = (l) => l.replace(/^https?:\/\//, '').replace(/\/$/, '');
const year = new Date().getFullYear();

// актуальные заметки — как в home-7-ledger; остальное — архив
const actual = new Set([
  'session-storage-use-cases', 'claude-ai-easier-to-sign-up', 'pingometr-swiftbar',
  'contenteditable-placeholder', 'how-to-name-variables', 'smooth-native-scroll', 'text-decoration-skip', 'git-default-editor',
  'detect-page-lang-in-css', 'remove-duplicates-from-array', 'logs-in-javascript', 'lifehack-phone-number',
  'styling-broken-images-user-care-or-not', 'detect-adblock', 'scalable-pixel-art', 'fira-code-font',
  'font-display', 'html5-link-prefetch', 'favicons', 'partisan-refactoring', '11grade', 'margin-align-right',
  'restful_api_for_frontender', 'good_dev_habits', 'height_transition_css', 'font_smoothing_for_the_developer_and_user_on_mac_os',
  'rem_vs_em', 'better_box_sizing', 'typograf', 'auto_generate_gitignore',
]);
const fresh = posts.filter((p) => actual.has(p.slug));
const old = posts.filter((p) => !actual.has(p.slug));
const oldYears = [...new Set(old.map((p) => p.y))].sort();
const oldSpan = `${oldYears[0]}–${oldYears[oldYears.length - 1]}`;
const yearsOf = (list) => [...new Set(list.map((p) => p.y))];
const byYear = (list, y) => list.filter((p) => p.y === y);
const tagCounts = {};
for (const p of posts) for (const t of p.tags) tagCounts[label(t)] = (tagCounts[label(t)] || 0) + 1;
const topTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 24);
const tagLinks = (p, n = 2, sep = ', ') => p.tags.slice(0, n).map((t) => `<a href="/tag/${t.toLowerCase()}/">${esc(label(t))}</a>`).join(sep);
const gothic = projects.findIndex((p) => /Gothic/i.test(p.name));
const projectList = gothic < 0 ? projects : [...projects.slice(0, gothic), ...projects.slice(gothic + 1), projects[gothic]];

const lh = '<a href="https://lifehacker.ru/">lifehacker.ru</a>', bh = '<a href="https://burninghut.ru">burninghut.ru</a>';
const contacts = [
  ['github.com/ymatuhin', 'https://github.com/ymatuhin'],
  ['t.me/ymatuhin', 'https://t.me/ymatuhin'],
  ['ym@ymatuhin.ru', 'mailto:ym@ymatuhin.ru'],
  ['rss', '/feed.xml'],
];

/* ---- статья-образец ---- */
const samplePost = () => {
  const meta = posts.find((p) => p.slug === 'session-storage-use-cases');
  const raw = read(`src/posts/${meta.file}`);
  const [, fm, ...rest] = raw.split('---');
  const body = rest.join('---').trim();
  const imgPath = (fm.match(/path:\s*(.+)/) || [, ''])[1].trim();
  const md = new MarkdownIt({ html: true, typographer: false });
  let bodyHtml = md.render(body.replace('{{ description }}', meta.description).replace(/\{% mediaImage[^%]*%\}/g, `<img src="../home-7-ledger/img/${imgPath}" alt="" width="1200">`));
  const heads = [];
  bodyHtml = bodyHtml.replace(/<(h[23])>([\s\S]*?)<\/\1>/g, (m, tag, txt) => { const id = `s${heads.length + 1}`; heads.push({ tag, id, txt: txt.replace(/<[^>]+>/g, '') }); return `<${tag} id="${id}">${txt}</${tag}>`; });
  const cur = new Set(meta.tags);
  const related = posts
    .filter((p) => p.file !== meta.file)
    .map((p) => ({ p, s: p.tags.filter((t) => cur.has(t)).length }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || b.p.file.localeCompare(a.p.file))
    .slice(0, 4)
    .map((x) => x.p);
  const idx = posts.findIndex((p) => p.file === meta.file);
  return { meta, bodyHtml, heads, related, prev: posts[idx + 1], next: posts[idx - 1], minutes: Math.max(1, Math.round(body.split(/\s+/).length / 180)) };
};
const sp = samplePost();

const page = (title, fonts, css, body) => `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · ymatuhin.ru</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts}&display=swap">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
img{display:block;max-width:100%;height:auto}
ul,ol{list-style:none}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
${css}
</style>
</head>
<body>
${body}
</body>
</html>`;

const write = (out, file, html) => { fs.mkdirSync(path.join(dir, out), { recursive: true }); fs.writeFileSync(path.join(dir, out, file), html); };

/* ---- общий контент статьи ---- */
// после font-shorthand браузер сбрасывает font-feature-settings — возвращаем фичи Monaspace явно
const featFix = (css, map) => {
  const out = {};
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const f = m[2].match(/(?:^|;)\s*font\s*:([^;]*)/);
    if (!f) continue;
    for (const [needle, v] of map) if (f[1].includes(needle)) (out[v] ||= []).push(m[1].trim());
  }
  return css + Object.entries(out).map(([v, s]) => `\n${[...new Set(s)].join(',')}{font-feature-settings:var(${v})}`).join('');
};

const postBodyCss = `
.body>*+*{margin-top:1.15em}
.body h2,.body h3{margin-top:2em;line-height:1.25;text-wrap:balance}
.body h2+*,.body h3+*{margin-top:.8em}
.body pre{overflow:auto;padding:20px 24px;line-height:1.55;font-size:.86em;-webkit-text-size-adjust:none}
.body code{font-family:var(--mono);font-size:.92em}
.body pre code{font-size:inherit}
.body :not(pre)>code{padding:.1em .35em;background:var(--code)}
.body ul,.body ol{padding-left:1.4em}
.body ul{list-style:disc}
.body ol{list-style:decimal}
.body li+li{margin-top:.35em}
.body blockquote{padding-left:1.2em;border-left:2px solid var(--rule);color:var(--muted)}
.body img{margin:2em 0}
.body p a{text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:1px;text-decoration-color:var(--faint)}
.body p a:hover{color:var(--accent);text-decoration-color:currentColor}
`;

/* =====================================================================
   1. home-8-index — «Написал 93 заметки»: счётчик и таблица (Бизиков × Observer)
   ===================================================================== */
{
  const out = 'home-8-index';
  const fonts = 'family=Golos+Text:wght@400;500;600&family=JetBrains+Mono:wght@400';
  const css = `
:root{--bg:#F7F6F2;--text:#141414;--muted:#767268;--faint:#B8B4AA;--accent:#D24E1F;--rule:#141414;--rule-soft:#D9D6CE;--code:#EDEBE5;--sans:"Golos Text",system-ui,sans-serif;--mono:"JetBrains Mono",ui-monospace,monospace}
@media (prefers-color-scheme:dark){:root{--bg:#161615;--text:#ECEAE4;--muted:#8F8B82;--faint:#4E4B45;--accent:#F27A4D;--rule:#ECEAE4;--rule-soft:#2C2B28;--code:#222120}}
html{background:var(--bg);color:var(--text);font:400 17px/1.5 var(--sans);-webkit-font-smoothing:antialiased}
.wrap{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:24px;padding:0 clamp(20px,3vw,48px)}
.wrap>*{grid-column:1/-1}
@media (min-width:1100px){.wrap>.c{grid-column:4/12}.wrap>.c.w{grid-column:4/13}.wrap>.l{grid-column:1/4}}
@media (min-width:1500px){.wrap>.c{grid-column:4/11}.wrap>.c.w{grid-column:4/13}}
header.top{padding:22px 0;display:flex;justify-content:space-between;align-items:baseline;gap:24px;flex-wrap:wrap;font-size:15px}
header.top .name{font-weight:600}
header.top nav{display:flex;gap:22px;flex-wrap:wrap}
header.top nav a:hover,footer a:hover{color:var(--accent)}
.hero{padding:clamp(48px,12vh,140px) 0 clamp(40px,7vh,72px)}
.hero .k{font-size:14px;color:var(--muted);margin-bottom:14px}
h1{font-size:clamp(40px,5.2vw,76px);line-height:1.02;font-weight:600;letter-spacing:-.035em;text-wrap:balance}
h1 em{font-style:normal;color:var(--muted)}
.hero p{margin-top:28px;max-width:38em;font-size:19px;line-height:1.5;color:var(--text)}
.hero p a{text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:1px;text-decoration-color:var(--faint)}
.hero p a:hover{color:var(--accent);text-decoration-color:currentColor}
.sec{padding:clamp(28px,5vh,56px) 0}
.sec>h2{font-size:14px;font-weight:500;color:var(--muted);padding-bottom:12px;border-bottom:1px solid var(--rule);display:flex;justify-content:space-between;gap:16px}
.sec>h2 span{color:var(--faint);font-weight:400}
.rows li{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:32px;align-items:baseline;padding:14px 0;border-bottom:1px dashed var(--rule-soft)}
.rows li:last-child{border-bottom:1px solid var(--rule)}
.rows .t{font-size:19px;font-weight:500;letter-spacing:-.01em;line-height:1.3}
.rows .t:hover{color:var(--accent)}
.rows .s{display:block;font-size:14px;color:var(--muted);margin-top:4px;line-height:1.45}
.rows .s a:hover{color:var(--accent)}
.rows time{font-size:14px;color:var(--muted);white-space:nowrap;font-variant-numeric:tabular-nums}
.rows time b{font-weight:400;color:var(--faint)}
.rows .arr{color:var(--faint);margin-left:10px}
.rows li:hover .arr{color:var(--accent)}
.rows.compact li{padding:9px 0}
.rows.compact .t{font-size:16px;font-weight:400}
.years{display:grid;grid-template-columns:1fr;gap:0}
.year{display:grid;grid-template-columns:minmax(0,1fr);}
@media (min-width:1100px){.year{grid-template-columns:96px minmax(0,1fr);column-gap:24px;margin-left:-120px}}
.year h3{font-size:14px;font-weight:500;color:var(--muted);padding-top:16px;font-variant-numeric:tabular-nums}
details.arch summary{list-style:none;cursor:pointer;padding:16px 0;font-size:15px;color:var(--muted);display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid var(--rule)}
details.arch summary::-webkit-details-marker{display:none}
details.arch summary:hover{color:var(--accent)}
details.arch summary b{font-weight:400;color:var(--faint)}
details.arch[open] summary b::after{content:'свернуть ↑'}
details.arch:not([open]) summary b::after{content:'показать ↓'}
.projects li{display:grid;grid-template-columns:minmax(0,1fr);gap:4px 32px;padding:14px 0;border-bottom:1px dashed var(--rule-soft)}
@media (min-width:800px){.projects li{grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) auto}}
.projects li:last-child{border-bottom:1px solid var(--rule)}
.projects .t{font-size:19px;font-weight:500;letter-spacing:-.01em;line-height:1.3}
.projects .t:hover{color:var(--accent)}
.projects p{font-size:14px;color:var(--muted);line-height:1.45}
.projects .d{font-size:14px;color:var(--muted);white-space:nowrap}
.projects .d:hover{color:var(--accent)}
.tags{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:15px;padding-top:14px}
.tags a{color:var(--muted)}
.tags a:hover{color:var(--accent)}
.tags b{font-weight:400;color:var(--faint);margin-left:4px;font-size:13px}
footer{padding:clamp(56px,10vh,120px) 0 40px;display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap;font-size:14px;color:var(--muted)}
footer nav{display:flex;gap:22px;flex-wrap:wrap}
/* статья */
.post .k{font-size:14px;color:var(--muted);display:flex;gap:18px;flex-wrap:wrap}
.post .k a:hover{color:var(--accent)}
.post h1{margin-top:18px;font-size:clamp(34px,4.4vw,62px)}
.post .lede{margin-top:24px;font-size:20px;line-height:1.5;color:var(--muted);max-width:40em}
.post .body{margin-top:clamp(32px,5vh,56px);font-size:19px;line-height:1.6;max-width:42em}
.body h2{font-size:28px;letter-spacing:-.02em;font-weight:600}
.body h3{font-size:22px;letter-spacing:-.01em;font-weight:600}
.body pre{background:var(--code);font-family:var(--mono)}
.post .foot{margin-top:clamp(48px,8vh,96px)}
.nb{display:grid;grid-template-columns:1fr 1fr;gap:24px;padding:20px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)}
.nb a{display:grid;gap:4px}
.nb a small{font-size:13px;color:var(--muted)}
.nb a b{font-weight:500;font-size:16px;line-height:1.35}
.nb a:hover b{color:var(--accent)}
.nb a.n{text-align:right}
@media (max-width:600px){.nb{grid-template-columns:1fr}.nb a.n{text-align:left}}
.comments{padding:32px;border:1px dashed var(--rule-soft);color:var(--faint);text-align:center;font-size:14px}
`;
  const top = `<header class="top c w"><a class="name" href="./">Юрий Матюхин</a><nav>${contacts.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav></header>`;
  const foot = `<footer class="c w"><span>2013–${year}, Брянская область</span><nav>${contacts.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav></footer>`;
  const row = (p, withYear = false) => `<li><span><a class="t" href="post.html">${esc(p.title)}</a><span class="s">${tagLinks(p)}</span></span><time datetime="${iso(p)}">${dateRu(p)}${withYear ? ` <b>${p.y}</b>` : ''}</time></li>`;
  const yearBlock = (list, y) => `<div class="year"><h3>${y}</h3><ul class="rows">${byYear(list, y).map((p) => row(p)).join('')}</ul></div>`;

  const index = page('Юрий Матюхин', fonts, css, `
<div class="wrap">
${top}
<section class="hero c">
<p class="k">Заметки о фронтенде и не только</p>
<h1>Написал ${nWord(posts.length, 'заметку', 'заметки', 'заметок')} <em>с 2013 года</em></h1>
<p>Веду фронтенд в ${lh} и ${bh}. Здесь складываю то, что не хочется забыть: приёмы, которые пригодились в работе, и грабли, на которые уже наступил. Живу в Брянской области.</p>
</section>
<section class="sec c">
<h2>Заметки <span>${fresh.length}, те, что не устарели</span></h2>
<div class="years">${yearsOf(fresh).map((y) => yearBlock(fresh, y)).join('')}</div>
<details class="arch">
<summary><span>Архив: ${nWord(old.length, 'заметка', 'заметки', 'заметок')} ${oldSpan}</span><b></b></summary>
<div class="years">${yearsOf(old).map((y) => `<div class="year"><h3>${y}</h3><ul class="rows compact">${byYear(old, y).map((p) => row(p)).join('')}</ul></div>`).join('')}</div>
</details>
</section>
<section class="sec c">
<h2>Проекты <span>${projectList.length}</span></h2>
<ul class="projects">${projectList.map((p) => `<li><a class="t" href="${p.link}">${esc(p.name)}</a><p>${esc(p.summary)}</p><a class="d" href="${p.link}">${domain(p.link)}↗</a></li>`).join('')}</ul>
</section>
<section class="sec c">
<h2>Теги</h2>
<p class="tags">${topTags.map(([t, n]) => `<a href="/tag/${esc(t)}/">${esc(t)}<b>${n}</b></a>`).join('')}</p>
</section>
${foot}
</div>`);
  write(out, 'index.html', index);

  const post = page(sp.meta.title, fonts, css + postBodyCss, `
<div class="wrap">
${top}
<article class="post c" style="padding-top:clamp(32px,7vh,80px)">
<p class="k"><a href="./">← Заметки</a><time datetime="${iso(sp.meta)}">${dateRu(sp.meta, true)}</time><span>${sp.minutes} мин</span><span>${tagLinks(sp.meta, 3)}</span></p>
<h1>${esc(sp.meta.title)}</h1>
<div class="body">${sp.bodyHtml}</div>
<div class="foot">
<nav class="nb">
${sp.prev ? `<a class="p" href="#"><small>← Раньше, ${dateRu(sp.prev, true)}</small><b>${esc(sp.prev.title)}</b></a>` : '<span></span>'}
${sp.next ? `<a class="n" href="#"><small>Позже →</small><b>${esc(sp.next.title)}</b></a>` : ''}
</nav>
<section class="sec">
<h2>Похожие <span>${sp.related.length}</span></h2>
<ul class="rows compact">${sp.related.map((p) => row(p, true)).join('')}</ul>
</section>
<section class="sec">
<h2>Комментарии</h2>
<div class="comments" style="margin-top:14px">здесь будет виджет комментариев</div>
</section>
</div>
</article>
${foot}
</div>`);
  write(out, 'post.html', post);
}

/* =====================================================================
   2. home-9-poster — швейцарский постер во всю ширину, подписи в полях (andmade)
   ===================================================================== */
{
  const out = 'home-9-poster';
  const fonts = 'family=Inter+Tight:wght@400;500;600;700&family=JetBrains+Mono:wght@400';
  const css = `
:root{--bg:#EBEBEA;--text:#0B0B0B;--muted:#6B6B69;--faint:#B0B0AD;--accent:#E8461B;--rule:#0B0B0B;--rule-soft:#CFCFCC;--code:#DFDFDC;--sans:"Inter Tight",system-ui,sans-serif;--mono:"JetBrains Mono",ui-monospace,monospace;--px:clamp(16px,2.2vw,40px)}
@media (prefers-color-scheme:dark){:root{--bg:#121212;--text:#F0F0EE;--muted:#8F8F8B;--faint:#4A4A47;--accent:#FF6A3D;--rule:#F0F0EE;--rule-soft:#2B2B29;--code:#1E1E1C}}
html{background:var(--bg);color:var(--text);font:400 16px/1.45 var(--sans);-webkit-font-smoothing:antialiased}
.g{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:20px;padding:0 var(--px)}
.lab{font:400 12px/1.6 var(--mono);color:var(--muted);letter-spacing:.01em}
header.top{height:60px;align-items:center;font-size:14px;font-weight:500}
header.top .name{grid-column:1/3}
header.top .tag{grid-column:3/9;color:var(--muted);font-weight:400}
header.top nav{grid-column:9/13;display:flex;justify-content:flex-end;gap:24px}
header.top a:hover{color:var(--accent)}
@media (max-width:800px){header.top .tag{display:none}header.top .name{grid-column:1/5}header.top nav{grid-column:5/13;gap:14px;font-size:13px}}
.hero{padding-top:clamp(56px,14vh,180px);padding-bottom:clamp(32px,6vh,72px);row-gap:40px;align-items:end}
.hero h1{grid-column:1/13;font-size:clamp(56px,11.5vw,196px);line-height:.9;font-weight:700;letter-spacing:-.05em;text-wrap:balance}
.hero .lab{grid-column:1/3;align-self:start}
.hero .lede{grid-column:3/8;font-size:clamp(18px,1.6vw,24px);line-height:1.35;letter-spacing:-.01em;max-width:30em}
.hero .lede a{text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:1px;text-decoration-color:var(--faint)}
.hero .lede a:hover{color:var(--accent);text-decoration-color:currentColor}
.hero .facts{grid-column:9/13;font-size:14px;display:grid;grid-template-columns:auto 1fr;gap:6px 20px;align-self:start;color:var(--muted)}
.hero .facts b{font-weight:400;color:var(--text)}
@media (max-width:900px){.hero .lede{grid-column:1/13}.hero .facts{grid-column:1/13}.hero .lab{grid-column:1/13}}
.sec{border-top:1px solid var(--rule);padding-top:12px;padding-bottom:clamp(32px,7vh,96px);row-gap:16px}
.sec>.lab{grid-column:1/3}
.sec>.lab i{font-style:normal;color:var(--faint);margin-left:8px}
.sec>.cnt{grid-column:3/13}
@media (max-width:900px){.sec>.cnt{grid-column:1/13}}
.year{display:grid;grid-template-columns:96px minmax(0,1fr);column-gap:20px}
.year+.year{margin-top:24px}
.year h3{font-size:clamp(28px,3vw,44px);font-weight:600;letter-spacing:-.04em;line-height:1;color:var(--faint);padding-top:16px;font-variant-numeric:tabular-nums}
@media (max-width:700px){.year{grid-template-columns:1fr}.year h3{padding:0 0 6px}}
.rows li{display:grid;grid-template-columns:96px minmax(0,1fr) minmax(0,.55fr) 20px;column-gap:20px;align-items:baseline;padding:14px 0;border-top:1px solid var(--rule-soft)}
.rows li:last-child{border-bottom:1px solid var(--rule-soft)}
.rows time{font:400 13px/1.6 var(--mono);color:var(--muted);white-space:nowrap}
.rows .t{font-size:clamp(20px,1.9vw,28px);font-weight:500;letter-spacing:-.025em;line-height:1.15}
.rows li:hover .t,.rows li:hover .arr{color:var(--accent)}
.rows .s{font-size:14px;color:var(--muted);text-align:right}
.rows .s a:hover{color:var(--accent)}
.rows .arr{color:var(--faint);text-align:right}
@media (max-width:700px){.rows li{grid-template-columns:minmax(0,1fr) 20px;row-gap:4px}.rows .s{text-align:left}.rows time{order:3;grid-column:1/-1}}
.rows.compact .t{font-size:18px;font-weight:400}
.rows.compact li{padding:9px 0}
.rows.compact.wide li{grid-template-columns:auto minmax(0,1fr) minmax(0,.55fr) 20px}
details.arch{margin-top:24px}
details.arch summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:96px minmax(0,1fr) 20px;column-gap:20px;align-items:baseline;padding:14px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)}
details.arch summary::-webkit-details-marker{display:none}
details.arch summary .lab{grid-column:1}
details.arch summary .t{font-size:clamp(20px,1.9vw,28px);font-weight:500;letter-spacing:-.025em}
details.arch summary:hover .t,details.arch summary:hover .arr{color:var(--accent)}
details.arch summary .arr{text-align:right;color:var(--faint);transition:transform .2s}
details.arch[open] summary .arr{transform:rotate(180deg)}
details.arch .year:first-of-type{margin-top:24px}
@media (max-width:700px){details.arch summary{grid-template-columns:minmax(0,1fr) 20px}details.arch summary .lab{display:none}}
.projects{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));border-top:1px solid var(--rule-soft);border-left:1px solid var(--rule-soft)}
.projects li{padding:20px 20px 24px;border-right:1px solid var(--rule-soft);border-bottom:1px solid var(--rule-soft);display:grid;grid-template-rows:auto auto 1fr auto;gap:12px;min-height:220px}
.projects .i{font:400 12px/1 var(--mono);color:var(--faint)}
.projects .t{font-size:22px;font-weight:500;letter-spacing:-.025em;line-height:1.15}
.projects li:hover .t{color:var(--accent)}
.projects p{font-size:14px;color:var(--muted);line-height:1.45}
.projects .d{font:400 12px/1.6 var(--mono);color:var(--muted)}
.tags{display:flex;flex-wrap:wrap;gap:10px 22px;font-size:15px}
.tags a{color:var(--text)}
.tags a:hover{color:var(--accent)}
.tags b{font:400 12px/1 var(--mono);color:var(--faint);margin-left:6px}
footer{border-top:1px solid var(--rule);padding-top:16px;padding-bottom:32px;row-gap:12px;font-size:14px;color:var(--muted)}
footer .l{grid-column:1/3}
footer .m{grid-column:3/8}
footer nav{grid-column:8/13;display:flex;justify-content:flex-end;gap:24px;flex-wrap:wrap}
footer a:hover{color:var(--accent)}
@media (max-width:900px){footer .l,footer .m,footer nav{grid-column:1/13;justify-content:flex-start}}
/* статья */
.post-head{padding-top:clamp(40px,9vh,120px);padding-bottom:clamp(24px,4vh,48px);row-gap:28px;align-items:end}
.post-head .lab{grid-column:1/3}
.post-head h1{grid-column:1/12;font-size:clamp(40px,6.4vw,112px);line-height:.95;font-weight:700;letter-spacing:-.045em;text-wrap:balance}
.post-meta{border-top:1px solid var(--rule);padding-top:12px;padding-bottom:12px;font-size:14px;color:var(--muted)}
.post-meta>*{grid-column:span 2}
.post-meta .tg{grid-column:span 4}
.post-meta b{display:block;font:400 12px/1.6 var(--mono);color:var(--faint)}
.post-meta a:hover{color:var(--accent)}
@media (max-width:900px){.post-meta>*{grid-column:span 6}.post-meta .tg{grid-column:span 12}}
.post-body{padding-top:clamp(32px,6vh,72px);padding-bottom:clamp(40px,7vh,96px)}
.post-body .body{grid-column:3/10;font-size:clamp(18px,1.35vw,21px);line-height:1.55;max-width:38em}
.post-body .side{grid-column:1/3;position:sticky;top:24px;align-self:start;display:grid;gap:14px}
.post-body .side a{display:block;color:var(--muted);font-size:14px;line-height:1.35}
.post-body .side a:hover{color:var(--accent)}
.post-body .side .h3{padding-left:12px}
@media (max-width:900px){.post-body .body{grid-column:1/13}.post-body .side{grid-column:1/13;position:static}}
.body h2{font-size:clamp(28px,2.6vw,40px);letter-spacing:-.035em;font-weight:600;line-height:1.05}
.body h3{font-size:24px;letter-spacing:-.02em;font-weight:600}
.body pre{background:var(--code);font-family:var(--mono)}
.body img{margin:2em calc(-1 * var(--px)) 2em -20px;max-width:none;width:calc(100% + 20px + var(--px))}
@media (max-width:900px){.body img{margin:2em 0;width:100%}}
.post-foot{border-top:1px solid var(--rule);padding-top:12px;padding-bottom:clamp(32px,6vh,72px);row-gap:16px}
.post-foot>.lab{grid-column:1/3}
.post-foot>.cnt{grid-column:3/13}
@media (max-width:900px){.post-foot>.cnt{grid-column:1/13}}
.nb{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.nb a{display:grid;gap:6px;padding:16px 0;border-top:1px solid var(--rule-soft)}
.nb a small{font:400 12px/1.6 var(--mono);color:var(--muted)}
.nb a b{font-weight:500;font-size:20px;letter-spacing:-.02em;line-height:1.2}
.nb a:hover b{color:var(--accent)}
.nb a.n{text-align:right}
@media (max-width:700px){.nb{grid-template-columns:1fr}.nb a.n{text-align:left}}
.comments{padding:40px;border:1px solid var(--rule-soft);color:var(--faint);text-align:center;font:400 12px/1.6 var(--mono)}
`;
  const top = `<header class="top g"><a class="name" href="./">Юрий Матюхин</a><span class="tag">Фронтенд, заметки с 2013 года</span><nav>${contacts.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav></header>`;
  const foot = `<footer class="g"><span class="l">© 2013–${year}</span><span class="m">Юрий Матюхин, Брянская область. Заметки о фронтенде и всём, что рядом.</span><nav>${contacts.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav></footer>`;
  const row = (p, withYear = false) => `<li><time datetime="${iso(p)}">${dateRu(p)}${withYear ? ` ${p.y}` : ''}</time><a class="t" href="post.html">${esc(p.title)}</a><span class="s">${tagLinks(p)}</span><span class="arr">↗</span></li>`;
  const yearBlock = (list, y, cls = '') => `<div class="year"><h3>${y}</h3><ul class="rows ${cls}">${byYear(list, y).map((p) => row(p)).join('')}</ul></div>`;
  const sec = (lab, n, body) => `<section class="sec g"><p class="lab">(${lab})${n ? `<i>${n}</i>` : ''}</p><div class="cnt">${body}</div></section>`;

  const index = page('Юрий Матюхин', fonts, css, `
${top}
<section class="hero g">
<h1>Юрий Матюхин</h1>
<p class="lab">(Обо мне)</p>
<p class="lede">Веду фронтенд в ${lh} и ${bh}. Здесь складываю заметки: приёмы, которые пригодились в работе, и грабли, на которые уже наступил.</p>
<dl class="facts"><dt>Пишу</dt><dd><b>с 2013 года</b></dd><dt>Заметок</dt><dd><b>${posts.length}</b></dd><dt>Живу</dt><dd><b>Брянская область</b></dd><dt>Сейчас</dt><dd><b>ЛоЛ, аниме, дом и участок</b></dd></dl>
</section>
${sec('Заметки', fresh.length, yearsOf(fresh).map((y) => yearBlock(fresh, y)).join('') + `
<details class="arch"><summary><span class="lab">${oldSpan}</span><span class="t">Архив: ${nWord(old.length, 'заметка', 'заметки', 'заметок')}</span><span class="arr">↓</span></summary>${yearsOf(old).map((y) => yearBlock(old, y, 'compact')).join('')}</details>`)}
${sec('Проекты', projectList.length, `<ul class="projects">${projectList.map((p, i) => `<li><span class="i">${pad(i + 1)}</span><a class="t" href="${p.link}">${esc(p.name)}</a><p>${esc(p.summary)}</p><a class="d" href="${p.link}">${domain(p.link)} ↗</a></li>`).join('')}</ul>`)}
${sec('Теги', 0, `<p class="tags">${topTags.map(([t, n]) => `<a href="/tag/${esc(t)}/">${esc(t)}<b>${n}</b></a>`).join('')}</p>`)}
${foot}`);
  write(out, 'index.html', index);

  const post = page(sp.meta.title, fonts, css + postBodyCss, `
${top}
<article>
<header class="post-head g">
<p class="lab"><a href="./">← Заметки</a></p>
<h1>${esc(sp.meta.title)}</h1>
</header>
<div class="post-meta g">
<div><b>Дата</b><time datetime="${iso(sp.meta)}">${dateRu(sp.meta, true)}</time></div>
<div><b>Чтение</b>${sp.minutes} мин</div>
<div class="tg"><b>Теги</b>${tagLinks(sp.meta, 3)}</div>
<div><b>Исходник</b><a href="https://github.com/ymatuhin/ymatuhin.ru/edit/master/src/posts/${sp.meta.file}">поправить на GitHub</a></div>
<div><b>Поделиться</b><a href="https://t.me/share/url?url=https://ymatuhin.ru${sp.meta.url}">в телеграм</a></div>
</div>
<div class="post-body g">
<aside class="side"><p class="lab">(На странице)</p>${sp.heads.map((h) => `<a class="${h.tag}" href="#${h.id}">${esc(h.txt)}</a>`).join('')}<a href="#related">Похожие</a><a href="#comments">Комментарии</a></aside>
<div class="body">${sp.bodyHtml}</div>
</div>
<section class="post-foot g" id="related"><p class="lab">(Рядом)</p><div class="cnt"><nav class="nb">
${sp.prev ? `<a class="p" href="#"><small>← раньше, ${dateRu(sp.prev, true)}</small><b>${esc(sp.prev.title)}</b></a>` : '<span></span>'}
${sp.next ? `<a class="n" href="#"><small>позже →</small><b>${esc(sp.next.title)}</b></a>` : ''}
</nav></div></section>
<section class="post-foot g"><p class="lab">(Похожие)<i>${sp.related.length}</i></p><div class="cnt"><ul class="rows compact wide">${sp.related.map((p) => row(p, true)).join('')}</ul></div></section>
<section class="post-foot g" id="comments"><p class="lab">(Комментарии)</p><div class="cnt"><div class="comments">здесь будет виджет комментариев</div></div></section>
</article>
${foot}`);
  write(out, 'post.html', post);
}

/* =====================================================================
   3. home-10-quiet — тихий моноширинный, узкая смещённая колонка (Shhh × minwookshin)
   ===================================================================== */
{
  const out = 'home-10-quiet';
  const fonts = 'family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500&family=PT+Mono&family=JetBrains+Mono:wght@400;500';
  const css = `
@font-face{font-family:"Monaspace Neon";src:url(../fonts/MonaspaceNeon.woff2) format("woff2");font-weight:200 800;font-stretch:100% 125%;font-display:swap}
@font-face{font-family:"Monaspace Argon";src:url(../fonts/MonaspaceArgon.woff2) format("woff2");font-weight:200 800;font-stretch:100% 125%;font-display:swap}
@font-face{font-family:"Monaspace Xenon";src:url(../fonts/MonaspaceXenon.woff2) format("woff2");font-weight:200 800;font-stretch:100% 125%;font-display:swap}
@font-face{font-family:"Monaspace Radon";src:url(../fonts/MonaspaceRadon.woff2) format("woff2");font-weight:200 800;font-stretch:100% 125%;font-display:swap}
@font-face{font-family:"Monaspace Krypton";src:url(../fonts/MonaspaceKrypton.woff2) format("woff2");font-weight:200 800;font-stretch:100% 125%;font-display:swap}
:root{--bg:#FFFFFF;--text:#1A1A1A;--muted:#7A7A7A;--faint:#C4C4C4;--accent:#E0431C;--mark:#FFEDE6;--rule:#E6E6E6;--code:#F4F4F4;--gut:4ch;--mff:"calt","liga","ss01","ss02","ss03","ss04","ss05","ss06","ss07","ss08","ss09";--mono:"Monaspace Neon",ui-monospace,monospace;--sans:"IBM Plex Sans",system-ui,sans-serif}
@media (prefers-color-scheme:dark){:root{--bg:#0F0F10;--text:#E4E4E2;--muted:#8A8A88;--faint:#3E3E3D;--accent:#FF7A50;--mark:#3A1D14;--rule:#242425;--code:#1A1A1B}}
[data-mono=neon]{--mono:"Monaspace Neon",ui-monospace,monospace}
[data-mono=argon]{--mono:"Monaspace Argon",ui-monospace,monospace}
[data-mono=xenon]{--mono:"Monaspace Xenon",ui-monospace,monospace}
[data-mono=radon]{--mono:"Monaspace Radon",ui-monospace,monospace}
[data-mono=krypton]{--mono:"Monaspace Krypton",ui-monospace,monospace}
@font-face{font-family:"iA Writer Duo";src:url(../fonts/iAWriterDuoV.ttf) format("truetype");font-weight:400 700;font-display:swap}
@font-face{font-family:"iA Writer Quattro";src:url(../fonts/iAWriterQuattroV.ttf) format("truetype");font-weight:400 700;font-display:swap}
[data-mono=plex]{--mono:"IBM Plex Mono",ui-monospace,monospace;--mff:normal}
[data-mono=duo]{--mono:"iA Writer Duo",ui-monospace,monospace;--mff:normal}
[data-mono=quattro]{--mono:"iA Writer Quattro",ui-monospace,monospace;--mff:normal}
[data-mono=ptmono]{--mono:"PT Mono",ui-monospace,monospace;--mff:normal}
[data-mono=jetbrains]{--mono:"JetBrains Mono",ui-monospace,monospace;--mff:normal}
html{background:var(--bg);color:var(--text);font:400 17px/1.65 var(--mono);font-feature-settings:var(--mff);-webkit-font-smoothing:antialiased}
.sw{position:fixed;right:12px;bottom:12px;font-size:12px;color:var(--muted);display:flex;gap:6px;align-items:center;background:var(--bg);padding:6px 8px;border:1px solid var(--rule)}
.sw select{font:inherit;color:inherit;background:var(--bg);border:0}
@media (max-width:600px){html{font-size:15px}}
.col{box-sizing:content-box;max-width:56em;margin:0 auto;padding-right:6vw;padding-left:calc(6vw + var(--gut))}
@media (max-width:600px){.col{padding-right:5vw;padding-left:calc(5vw + var(--gut))}}
.txt{max-width:44em}
::selection{background:var(--mark)}
.crumbs{padding-top:clamp(28px,6vh,72px);display:flex;gap:24px;flex-wrap:wrap;color:var(--muted)}
.crumbs a{color:var(--text)}
.crumbs a:first-child{color:var(--accent);font-weight:500}
.crumbs a:hover,.hero a:hover,footer a:hover,.rows a:hover,.kv a:hover{color:var(--accent);background:var(--mark)}
.crumbs .dot::before{content:'·';color:var(--faint)}
.hero{padding-top:clamp(56px,12vh,140px);padding-bottom:clamp(40px,8vh,96px)}
.hero h1{font:500 17px/1.65 var(--mono);color:var(--accent)}
.hero .sub{color:var(--muted)}
.hero p.lede{margin-top:28px;max-width:44em}
.hero p.lede a,.kv a{color:var(--accent);text-decoration:underline;text-underline-offset:.25em;text-decoration-thickness:1px;text-decoration-color:var(--accent)}
.kv{margin-top:32px;display:grid;grid-template-columns:max-content minmax(0,1fr);gap:2px 28px}
.kv dt{color:var(--muted)}
.kv dd b{font-weight:400}
.sec{padding-top:clamp(28px,6vh,72px);padding-bottom:clamp(28px,6vh,72px)}
.sec h2{font:500 17px/1.65 var(--mono);color:var(--muted);margin-bottom:28px}
.sec h2 b{font-weight:400;color:var(--faint);margin-left:10px}
.rows li{position:relative;padding:0 0 clamp(28px,4vh,48px)}
.rows li::before{content:'#';position:absolute;left:calc(-1 * var(--gut));top:0;color:var(--accent)}
.rows .t{font-weight:500;display:inline}
.rows p{color:var(--text);margin-top:6px;max-width:44em}
.rows p a{color:var(--accent)}
.rows .m{display:block;margin-top:8px;color:var(--muted);font-size:13px}
.rows .m a{color:var(--muted)}
.rows.compact li{padding:0 0 6px;display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:24px;align-items:baseline}
.rows.compact li::before{content:none}
.rows.compact .t{font-weight:400}
.rows.compact time{color:var(--muted);font-size:13px;white-space:nowrap}
.year{margin-top:20px;color:var(--muted)}
.year:first-child{margin-top:0}
details.arch summary{list-style:none;cursor:pointer;color:var(--muted);padding:12px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)}
details.arch summary::-webkit-details-marker{display:none}
details.arch summary:hover{color:var(--accent)}
details.arch summary::after{content:' — показать ↓'}
details.arch[open] summary::after{content:' — свернуть ↑'}
details.arch>div{padding-top:24px}
.projects li{padding:0 0 clamp(20px,3vh,32px);position:relative}
.projects li::before{content:'#';position:absolute;left:calc(-1 * var(--gut));top:0;color:var(--accent)}
.projects .t{font-weight:500}
.projects .t:hover{color:var(--accent);background:var(--mark)}
.projects p{margin-top:4px;max-width:44em}
.projects .d{display:block;color:var(--muted);font-size:13px;margin-top:6px}
.tags{display:flex;flex-wrap:wrap;gap:6px 20px}
.tags a{color:var(--muted)}
.tags a:hover{color:var(--accent);background:var(--mark)}
.tags b{font-weight:400;color:var(--faint);margin-left:6px;font-size:13px}
footer{padding-top:clamp(48px,8vh,96px);padding-bottom:48px;color:var(--muted);display:flex;gap:24px;flex-wrap:wrap}
footer a{color:var(--text)}
footer a:hover{color:var(--accent)}
/* статья */
.post{padding-top:clamp(40px,8vh,96px)}
.post .k{color:var(--muted);font-size:13px;display:flex;gap:20px;flex-wrap:wrap}
.post .k a{color:var(--muted)}
.post .k a:hover{color:var(--accent);background:var(--mark)}
.post h1{font:500 17px/1.65 var(--mono);margin-top:36px;position:relative}
.post h1::before{content:'#';position:absolute;left:calc(-1 * var(--gut));color:var(--accent)}
.post .body{margin-top:28px}
.body p,.body ul,.body ol,.body blockquote{max-width:44em}
.post .body{font-family:var(--mono)}
.body h2,.body h3{font-size:17px;font-weight:500;position:relative}
.body h2::before{content:'##';position:absolute;left:calc(-1 * var(--gut));color:var(--accent)}
.body h3::before{content:'###';position:absolute;left:calc(-1 * var(--gut));color:var(--accent)}
.body pre{font-family:var(--mono);background:var(--code);border-left:2px solid var(--accent);font-size:15px;padding:16px 20px}
.body :not(pre)>code{background:var(--mark);color:var(--text)}
.body img{border:1px solid var(--rule)}
.body p a{color:var(--accent);text-decoration-color:var(--accent)}
.body p a:hover{background:var(--mark)}
.post .foot{margin-top:clamp(48px,8vh,96px)}
.nb{display:grid;gap:14px;padding:20px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);color:var(--muted);font-size:13px}
.nb a{display:block;color:var(--muted)}
.nb a b{display:block;font-weight:400;color:var(--text);font-size:17px}
.nb a:hover b{color:var(--accent);background:var(--mark)}
.comments{padding:28px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);color:var(--faint);font-size:13px}
`;
  const crumbs = (...extra) => `<nav class="crumbs col"><a href="./">ymatuhin</a>${extra.map((e) => `<span class="dot"></span>${e}`).join('')}${extra.length ? '' : [['github', 'https://github.com/ymatuhin'], ['telegram', 'https://t.me/ymatuhin'], ['почта', 'mailto:ym@ymatuhin.ru'], ['rss', '/feed.xml']].map(([t, h]) => `<span class="dot"></span><a href="${h}">${t}</a>`).join('')}</nav>`;
  const foot = `<footer class="col"><span>2013–${year}</span>${contacts.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</footer>`;
  const entry = (p) => `<li><a class="t" href="post.html">${esc(p.title)}</a>${p.description ? `<p>${esc(p.description).replace(/\s+—\s+/g, ' — ')} <a href="post.html">→</a></p>` : ''}<span class="m"><time datetime="${iso(p)}">${dateRu(p, true)}</time> · ${tagLinks(p, 3)}</span></li>`;
  const compact = (p) => `<li><a class="t" href="post.html">${esc(p.title)}</a><time datetime="${iso(p)}">${dateRu(p, true)}</time></li>`;

  const fx = (c) => featFix(c, [['var(--mono)', '--mff']]);
  const index = page('Юрий Матюхин', fonts, fx(css), `
${crumbs()}
<section class="hero col">
<h1>Юрий Матюхин</h1>
<p class="sub">фронтендер обыкновенный</p>
<p class="lede">Веду фронтенд в ${lh} и ${bh}. Здесь складываю то, что не хочется забыть: приёмы, которые пригодились в работе, и грабли, на которые уже наступил.</p>
<dl class="kv"><dt>работа</dt><dd>фронтенд-лид, lifehacker.ru и burninghut.ru</dd><dt>город</dt><dd>Брянская область</dd><dt>пишу</dt><dd>с 2013 года, ${nWord(posts.length, 'заметка', 'заметки', 'заметок')}</dd><dt>сейчас</dt><dd>ЛоЛ, аниме и ютуб, что-то руками дома</dd><dt>связь</dt><dd><a href="https://t.me/ymatuhin">t.me/ymatuhin</a> · <a href="mailto:ym@ymatuhin.ru">ym@ymatuhin.ru</a></dd></dl>
</section>
<section class="sec col">
<h2>заметки<b>${fresh.length}</b></h2>
<ul class="rows">${fresh.map(entry).join('')}</ul>
<details class="arch"><summary>архив: ${nWord(old.length, 'заметка', 'заметки', 'заметок')} ${oldSpan}</summary><div>${yearsOf(old).map((y) => `<p class="year">${y}</p><ul class="rows compact">${byYear(old, y).map(compact).join('')}</ul>`).join('')}</div></details>
</section>
<section class="sec col">
<h2>проекты<b>${projectList.length}</b></h2>
<ul class="projects">${projectList.map((p) => `<li><a class="t" href="${p.link}">${esc(p.name)}</a><p>${esc(p.summary)}</p><a class="d" href="${p.link}">${domain(p.link)}</a></li>`).join('')}</ul>
</section>
<section class="sec col">
<h2>теги</h2>
<p class="tags">${topTags.map(([t, n]) => `<a href="/tag/${esc(t)}/">${esc(t)}<b>${n}</b></a>`).join('')}</p>
</section>
${foot}
<div class="sw">моно <select id="sw-mono"><option value="neon">Monaspace Neon</option><option value="argon">Monaspace Argon</option><option value="xenon">Monaspace Xenon</option><option value="radon">Monaspace Radon</option><option value="krypton">Monaspace Krypton</option><option value="plex">IBM Plex Mono</option><option value="ptmono">PT Mono</option><option value="jetbrains">JetBrains Mono</option><option value="duo">iA Writer Duo (duospace)</option><option value="quattro">iA Writer Quattro (duospace)</option></select></div>
<script>(()=>{const r=document.documentElement,k='ym-quiet-mono',s=document.getElementById('sw-mono');const q=new URLSearchParams(location.search).get('mono');s.value=q||localStorage.getItem(k)||'neon';const a=()=>{r.dataset.mono=s.value;localStorage.setItem(k,s.value)};s.onchange=a;a()})();</script>`);
  write(out, 'index.html', index);

  const post = page(sp.meta.title, fonts, fx(css + postBodyCss), `
${crumbs('<a href="./">заметки</a>')}
<article class="post col">
<p class="k"><time datetime="${iso(sp.meta)}">${dateRu(sp.meta, true)}</time><span>${sp.minutes} мин чтения</span><span>${tagLinks(sp.meta, 3)}</span></p>
<h1>${esc(sp.meta.title)}</h1>
<div class="body">${sp.bodyHtml}</div>
<div class="foot">
<nav class="nb">
${sp.prev ? `<a href="#">← раньше, ${dateRu(sp.prev, true)}<b>${esc(sp.prev.title)}</b></a>` : ''}
${sp.next ? `<a href="#">позже →<b>${esc(sp.next.title)}</b></a>` : ''}
</nav>
<section class="sec" id="related">
<h2>похожие<b>${sp.related.length}</b></h2>
<ul class="rows compact">${sp.related.map(compact).join('')}</ul>
</section>
<section class="sec" id="comments" style="padding-top:0">
<h2>комментарии</h2>
<div class="comments">здесь будет виджет комментариев</div>
</section>
</div>
</article>
${foot}
<div class="sw">моно <select id="sw-mono"><option value="neon">Monaspace Neon</option><option value="argon">Monaspace Argon</option><option value="xenon">Monaspace Xenon</option><option value="radon">Monaspace Radon</option><option value="krypton">Monaspace Krypton</option><option value="plex">IBM Plex Mono</option><option value="ptmono">PT Mono</option><option value="jetbrains">JetBrains Mono</option><option value="duo">iA Writer Duo (duospace)</option><option value="quattro">iA Writer Quattro (duospace)</option></select></div>
<script>(()=>{const r=document.documentElement,k='ym-quiet-mono',s=document.getElementById('sw-mono');const q=new URLSearchParams(location.search).get('mono');s.value=q||localStorage.getItem(k)||'neon';const a=()=>{r.dataset.mono=s.value;localStorage.setItem(k,s.value)};s.onchange=a;a()})();</script>`);
  write(out, 'post.html', post);
}

console.log('ok: home-8-index, home-9-poster, home-10-quiet');
