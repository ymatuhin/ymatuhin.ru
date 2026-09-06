// Генерирует главные страницы трёх вариантов из реального контента src/posts и featuredProjects.json
import fs from 'node:fs';
import path from 'node:path';
import MarkdownIt from 'markdown-it';

const dir = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(dir, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

const labels = JSON.parse(read('src/data/english-tag-label-map.json'));
const projects = JSON.parse(read('src/data/featuredProjects.json'));
const logo = read('src/includes/svg/logo.svg').replace(/fill="#000"/g, 'fill="currentColor"').replace(/width="128" height="16"/, 'width="226" height="28"').replace(/\n\s*/g, ' ');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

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
    const image = (fm.match(/^image:\s*\n\s+path:\s*(.+)$/m) || [, ''])[1].trim().replace(/^['"]|['"]$/g, '');
    const [, y, mo, d] = f.match(/^(\d{4})-(\d{2})-(\d{2})/);
    const slug = f.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
    return { title, tags, image, y: +y, m: +mo, d: +d, url: `/posts/${slug}/`, file: f };
  })
  .sort((a, b) => b.file.localeCompare(a.file));

const label = (t) => labels[t.toLowerCase()] || t;
const tagsOf = (p, sep = ", ", n = 3) => p.tags.slice(0, n).map((t) => `<a href="/tag/${t.toLowerCase()}/">${esc(label(t))}</a>`).join(sep);
const months = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const monthsGen = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const pad = (n) => String(n).padStart(2, '0');
const years = [...new Set(posts.map((p) => p.y))];
const byYear = (y) => posts.filter((p) => p.y === y);
// считаем без учёта регистра (macos/macOS — один тег), показываем первое встреченное написание
const tagCounts = {}, tagNames = {};
for (const p of posts) for (const t of p.tags) { const k = label(t).toLowerCase(); tagNames[k] ||= label(t); tagCounts[k] = (tagCounts[k] || 0) + 1; }
const topTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).map(([k, n]) => [tagNames[k], n]);

const intro1 = 'Я фронтенд лид в <a href="https://lifehacker.ru/">lifehacker.ru</a> и <a href="https://burninghut.ru">burninghut.ru</a>.';
const intro2 = 'Иногда я нахожу что-то интересное, и мне хочется этим поделиться. Этот сайт создан как раз для таких случаев. Поскольку работа занимает большу́ю часть моей жизни, заметок об этом будет больше, но я также планирую писать обо всем подряд.';
const intro3 = 'Живу в Брянской области. Увлекаюсь всем понемногу: сейчас активно в ЛоЛ, смотрю аниме и ютуб, нравится что-то делать руками дома или на участке.';
const domain = (l) => l.replace(/^https?:\/\//, '').replace(/\/$/, '');
const year = new Date().getFullYear();

const head = (title, fonts, css) => `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · ymatuhin.ru</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts}&display=swap">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
img{display:block;max-width:100%}
ul{list-style:none}
${css}
</style>
</head>`;

/* варианты лого (общие для 4, 5 и галереи) */
const logoCss = `
.logo{color:var(--text);display:inline-block;font:400 16px/1 var(--mono);letter-spacing:0;white-space:nowrap}
.logo:hover{color:var(--accent)}
.logo .a{color:var(--accent)}
.logo .f{color:var(--faint)}
.logo .m{color:var(--muted)}
.logo .h{font-weight:700}
.logo.l-bold{font-weight:700}
.logo.l-caps{text-transform:uppercase;letter-spacing:.2em;font-size:14px}
.logo.l-big{font-size:18px}
.logo.l-cursor .c{display:inline-block;width:.6em;height:1em;background:var(--accent);vertical-align:-.15em;margin-left:.15em;animation:blink 1.1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.logo.l-box{border:1px solid var(--rule);padding:6px 9px 5px;font-size:14px}
.logo.l-box:hover{border-color:var(--accent)}
.logo.l-fill{background:var(--text);color:var(--bg);padding:6px 9px 5px;font-size:14px}
.logo.l-fill:hover{background:var(--accent);color:#fff}
.logo.l-under{text-decoration:underline;text-underline-offset:4px;text-decoration-color:var(--accent);text-decoration-thickness:2px}
.logo.l-unb{font:200 22px/1 var(--head)}
`;
const logos = {
  home:    { name: '~/ymatuhin (текущий)',              html: '<span class="m">~/</span>ymatuhin' },
  homea:   { name: '~/ymatuhin, путь акцентом',         html: '<span class="a">~/</span>ymatuhin' },
  plain:   { name: 'ymatuhin без всего',                html: 'ymatuhin' },
  bold:    { name: 'ymatuhin жирный',                   html: 'ymatuhin', cls: 'l-bold' },
  prompt:  { name: '$ ymatuhin, промпт',                html: '<span class="a">$</span> ymatuhin' },
  chevron: { name: '> ymatuhin',                        html: '<span class="a">&gt;</span> ymatuhin' },
  cursor:  { name: 'ymatuhin с мигающим курсором',      html: 'ymatuhin<span class="c"></span>', cls: 'l-cursor' },
  chevcur: { name: '> ymatuhin с курсором',             html: '<span class="a">&gt;</span> ymatuhin<span class="c"></span>', cls: 'l-cursor' },
  domain:  { name: 'ymatuhin.ru, домен бледный',        html: 'ymatuhin<span class="f">.ru</span>' },
  slash:   { name: '/ymatuhin, корень',                 html: '<span class="f">/</span>ymatuhin' },
  at:      { name: '@ymatuhin, как ник',                html: '<span class="a">@</span>ymatuhin' },
  hash:    { name: '# ymatuhin, как заголовок',         html: '<span class="a">#</span> ymatuhin' },
  comment: { name: '// ymatuhin, как комментарий',      html: '<span class="f">//</span> ymatuhin' },
  tag:     { name: '&lt;ymatuhin&gt;, тег, закрывается в футере', html: '<span class="f">&lt;</span>ymatuhin<span class="f">&gt;</span>' },
  tagself: { name: '&lt;ymatuhin /&gt;, самозакрывающийся',  html: '<span class="f">&lt;</span>ymatuhin<span class="f"> /&gt;</span>' },
  braces:  { name: '{ ymatuhin }',                      html: '<span class="f">{</span> ymatuhin <span class="f">}</span>' },
  ym:      { name: 'ym жирно + atuhin',                 html: '<span class="h">ym</span>atuhin' },
  caps:    { name: 'YMATUHIN с разрядкой',              html: 'ymatuhin', cls: 'l-caps' },
  under:   { name: 'подчёркнутый акцентом',             html: 'ymatuhin', cls: 'l-under' },
  box:     { name: 'в рамке',                           html: 'ymatuhin', cls: 'l-box' },
  fill:    { name: 'плашкой, инверсия',                 html: 'ymatuhin', cls: 'l-fill' },
  unb:     { name: 'Unbounded 200, для сравнения',      html: 'ymatuhin', cls: 'l-unb' },
};
const logoTag = (key) => `<a class="logo ${logos[key].cls || ''}" data-logo-key="${key}" href="/">${logos[key].html}</a>`;

/* ---------------- 1. Книжная колонка ---------------- */
{
  const css = `
:root{--bg:#FBF8F2;--text:#1C1A17;--muted:#6E675D;--accent:#B5442B;--code:#F1ECE3;--rule:#E4DED2}
@media (prefers-color-scheme:dark){:root{--bg:#131313;--text:#E6E3DD;--muted:#8C8880;--accent:#E8B44A;--code:#1D1D1D;--rule:#2A2A2A}}
html{background:var(--bg);color:var(--text);font:400 19px/1.6 "Source Serif 4",Georgia,serif;font-optical-sizing:auto}
@media (max-width:600px){html{font-size:17px}}
a{color:inherit;text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px;text-decoration-color:var(--rule)}
a:hover{color:var(--accent);text-decoration-color:var(--accent)}
.wrap{max-width:calc(660px + 48px);margin:0 auto;padding:0 24px}
header{display:flex;justify-content:space-between;align-items:baseline;padding:32px 0 0;font-size:17px}
header nav{display:flex;gap:20px}
header a{text-decoration:none}
header .name{font-weight:600}
.intro{margin-top:72px}
h1{font-size:36px;line-height:1.2;font-weight:600;letter-spacing:-.01em;margin-bottom:20px}
.intro p+p{margin-top:1em}
.intro p{max-width:34em}
section{margin-top:72px}
h2{font-size:24px;font-weight:600;line-height:1.3;margin-bottom:20px}
.year{margin-top:40px;display:grid;grid-template-columns:1fr;gap:8px}
.year h3{font-size:17px;font-weight:600;color:var(--muted);font-variant-numeric:tabular-nums}
@media (min-width:900px){.year{grid-template-columns:100px 1fr;margin-left:-100px}.year h3{padding-top:2px}}
.list li{display:flex;justify-content:space-between;gap:24px;align-items:baseline;padding:6px 0}
.list li a{flex:1}
.list time{font-size:15px;color:var(--muted);white-space:nowrap;font-variant-numeric:tabular-nums}
.archive-note{color:var(--muted);font-size:17px;max-width:34em}
.projects li{padding:10px 0}
.projects .d{color:var(--muted);font-size:15px;display:block}
footer{margin:96px 0 48px;font-size:15px;color:var(--muted);display:flex;flex-wrap:wrap;gap:8px 20px;border-top:1px solid var(--rule);padding-top:20px}
footer a{text-decoration:none}
`;
  const yearBlock = (y) => `<div class="year"><h3>${y}</h3><ul class="list">${byYear(y)
    .map((p) => `<li><a href="${p.url}">${esc(p.title)}</a><time>${p.d} ${months[p.m - 1]}</time></li>`)
    .join('')}</ul></div>`;
  const fresh = years.filter((y) => y >= 2026);
  const old = years.filter((y) => y < 2026);
  const html = `${head('Книжная колонка', 'family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&family=JetBrains+Mono', css)}
<body>
<div class="wrap">
<header><a class="name" href="/">Юрий Матюхин</a><nav><a href="/">заметки</a><a href="/projects/">проекты</a><a href="/tags/">теги</a></nav></header>
<main>
<div class="intro">
<h1>Юрий Матюхин</h1>
<p>${intro1} ${intro2}</p>
<p>${intro3}</p>
</div>
<section>
<h2>Заметки</h2>
${fresh.map(yearBlock).join('')}
</section>
<section>
<h2>Архив</h2>
<p class="archive-note">Заметки 2015–2017 годов. Многое устарело, но кое-что до сих пор работает.</p>
${old.map(yearBlock).join('')}
</section>
<section>
<h2>Проекты</h2>
<ul class="projects">${projects.map((p) => `<li><a href="${p.link}">${esc(p.name)}</a> · ${esc(p.summary)}<span class="d">${domain(p.link)}</span></li>`).join('')}</ul>
</section>
</main>
<footer><a href="https://github.com/ymatuhin">гитхаб</a><a href="https://t.me/ymatuhin">телеграм</a><a href="mailto:ym@ymatuhin.ru">почта</a><a href="/feed.xml">RSS</a><span>2013–${year}</span></footer>
</div>
</body></html>`;
  fs.writeFileSync(path.join(dir, 'home-1-column/index.html'), html);
}

/* ---------------- 2. Швейцарская сетка ---------------- */
{
  const css = `
:root{--bg:#FFFFFF;--text:#111111;--muted:#6B6B6B;--accent:#0044EE;--rule:#111111;--rule-soft:#D9D9D9}
@media (prefers-color-scheme:dark){:root{--bg:#131313;--text:#E6E3DD;--muted:#8C8880;--accent:#E8B44A;--rule:#E6E3DD;--rule-soft:#2E2E2E}}
html{background:var(--bg);color:var(--text);font:400 18px/1.55 Inter,system-ui,sans-serif;font-feature-settings:"ss01","cv11"}
a{color:inherit;text-decoration:none}
a:hover{color:var(--accent)}
.g{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:24px;padding:0 40px}
@media (max-width:700px){.g{padding:0 16px;column-gap:12px}}
header.g{height:64px;align-items:center;border-bottom:1px solid var(--rule)}
header .name{grid-column:1/4;font-weight:700;letter-spacing:-.01em}
header nav{grid-column:9/13;display:flex;justify-content:flex-end;gap:32px}
@media (max-width:700px){header .name{grid-column:1/7}header nav{grid-column:7/13;gap:16px;font-size:15px}}
.hero{padding-top:96px;padding-bottom:64px;row-gap:32px;border-bottom:1px solid var(--rule)}
h1{grid-column:1/9;font-size:clamp(40px,6vw,64px);line-height:1.02;font-weight:700;letter-spacing:-.03em;text-wrap:balance}
.lede{grid-column:5/13;font-size:20px;line-height:1.5;max-width:40em}
.lede p+p{margin-top:1em}
.lede a{text-decoration:underline;text-underline-offset:4px}
@media (max-width:900px){h1,.lede{grid-column:1/13}}
.k{font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.row{border-bottom:1px solid var(--rule-soft);padding:14px 0;align-items:baseline}
.row.year{border-bottom:1px solid var(--rule);padding:48px 0 12px}
.row.year .k{grid-column:1/3;color:var(--text);font-weight:700}
.row.year .ka{grid-column:3/13;font-size:14px;color:var(--muted);letter-spacing:0}
.row time{grid-column:1/3;font-variant-numeric:tabular-nums;color:var(--muted);font-size:15px}
.row .t{grid-column:3/10;font-weight:500}
.row .tags{grid-column:10/13;font-size:14px;color:var(--muted)}
.row .tags a:hover{color:var(--accent)}
@media (max-width:900px){.row .t{grid-column:3/13}.row .tags{grid-column:3/13;margin-top:4px}}
@media (max-width:700px){.row time{grid-column:1/13;font-size:13px}.row .t,.row .tags{grid-column:1/13}}
.projects{padding-top:96px}
.projects .k{grid-column:1/13;border-bottom:1px solid var(--rule);padding-bottom:12px;color:var(--text);font-weight:700}
.p{grid-column:span 6;display:grid;grid-template-columns:48px 1fr;padding:28px 0;border-bottom:1px solid var(--rule-soft)}
.p .n{font-size:14px;color:var(--muted);font-variant-numeric:tabular-nums}
.p h3{font-size:24px;font-weight:700;letter-spacing:-.02em;line-height:1.2;margin-bottom:8px}
.p p{color:var(--text);max-width:34em}
.p .d{font-size:14px;color:var(--muted);margin-top:8px}
@media (max-width:900px){.p{grid-column:1/13}}
footer.g{padding-top:48px;padding-bottom:40px;margin-top:96px;border-top:1px solid var(--rule);font-size:15px;color:var(--muted)}
footer .l{grid-column:1/9;display:flex;gap:24px}
footer .r{grid-column:9/13;text-align:right}
`;
  const rows = years
    .map((y) => `<div class="g row year"><span class="k">${y}</span><span class="ka">${y < 2026 ? 'архив' : 'свежее'}</span></div>` + byYear(y)
      .map((p) => `<div class="g row"><time>${p.y}-${pad(p.m)}-${pad(p.d)}</time><a class="t" href="${p.url}">${esc(p.title)}</a><span class="tags">${tagsOf(p)}</span></div>`)
      .join(''))
    .join('');
  const html = `${head('Швейцарская сетка', 'family=Inter:wght@400;500;700&family=IBM+Plex+Mono', css)}
<body>
<header class="g"><a class="name" href="/">Юрий Матюхин</a><nav><a href="/">Заметки</a><a href="/projects/">Проекты</a><a href="/tags/">Теги</a></nav></header>
<main>
<section class="g hero">
<h1>Юрий Матюхин, фронтенд лид</h1>
<div class="lede"><p>${intro1} ${intro2}</p><p>${intro3}</p></div>
</section>
${rows}
<section class="g projects">
<span class="k">Проекты</span>
${projects.map((p, i) => `<article class="p"><span class="n">${pad(i + 1)}</span><div><h3><a href="${p.link}">${esc(p.name)}</a></h3><p>${esc(p.summary)}</p><div class="d">${domain(p.link)}</div></div></article>`).join('')}
</section>
</main>
<footer class="g"><div class="l"><a href="https://github.com/ymatuhin">GitHub</a><a href="https://t.me/ymatuhin">Telegram</a><a href="mailto:ym@ymatuhin.ru">ym@ymatuhin.ru</a><a href="/feed.xml">RSS</a></div><div class="r">2013–${year}</div></footer>
</body></html>`;
  fs.writeFileSync(path.join(dir, 'home-2-swiss/index.html'), html);
}

/* ---------------- 3. Индекс ---------------- */
{
  const css = `

/* палитры */
:root,[data-theme=cool]{--bg:#F4F5F7;--text:#14171C;--muted:#6A7280;--faint:#A3A9B4;--accent:#0F7A63;--rule:#D9DCE2}
[data-theme=paper]{--bg:#FBF8F2;--text:#1C1A17;--muted:#6E675D;--faint:#B3ACA0;--accent:#B5442B;--rule:#E4DED2}
[data-theme=neutral]{--bg:#FFFFFF;--text:#111111;--muted:#6B6B6B;--faint:#A8A8A8;--accent:#0044EE;--rule:#E2E2E2}
[data-theme=sand]{--bg:#F3EFE6;--text:#26221C;--muted:#7A7264;--faint:#B5AD9E;--accent:#8A5A00;--rule:#DED7C8}
[data-theme=ink]{--bg:#EEF1F5;--text:#0B1220;--muted:#5B6B85;--faint:#9AA7BB;--accent:#C2410C;--rule:#D4DBE6}
[data-theme=dark]{--bg:#131313;--text:#E6E3DD;--muted:#8C8880;--faint:#5C5952;--accent:#E8B44A;--rule:#2A2A2A}
[data-theme=dark-cool]{--bg:#0F1419;--text:#E3E8EE;--muted:#8A97A8;--faint:#4E5968;--accent:#4FD1A5;--rule:#242C36}
@media (prefers-color-scheme:dark){:root:not([data-theme]){--bg:#131313;--text:#E6E3DD;--muted:#8C8880;--faint:#5C5952;--accent:#E8B44A;--rule:#2A2A2A}}
/* шрифтовые пары: --serif текст, --sans заголовки, --mono даты */
:root,[data-font=pt]{--serif:"PT Serif",Georgia,serif;--sans:"PT Sans",system-ui,sans-serif;--mono:"PT Mono",ui-monospace,monospace}
[data-font=source]{--serif:"Source Serif 4",Georgia,serif;--sans:Inter,system-ui,sans-serif;--mono:"JetBrains Mono",ui-monospace,monospace}
[data-font=literata]{--serif:Literata,Georgia,serif;--sans:"Golos Text",system-ui,sans-serif;--mono:"IBM Plex Mono",ui-monospace,monospace}
[data-font=lora]{--serif:Lora,Georgia,serif;--sans:Manrope,system-ui,sans-serif;--mono:"Fira Code",ui-monospace,monospace}
[data-font=plex]{--serif:"IBM Plex Serif",Georgia,serif;--sans:"IBM Plex Sans",system-ui,sans-serif;--mono:"IBM Plex Mono",ui-monospace,monospace}
[data-font=sans-only]{--serif:Inter,system-ui,sans-serif;--sans:Inter,system-ui,sans-serif;--mono:"JetBrains Mono",ui-monospace,monospace}
[data-font=system]{--serif:ui-serif,Georgia,serif;--sans:system-ui,sans-serif;--mono:ui-monospace,Menlo,monospace}
[data-font=sans-only] html,[data-font=sans-only] body{font-size:17px}
/* переключатель */
.sw{position:fixed;right:16px;bottom:16px;z-index:9;background:var(--bg);color:var(--text);border:1px solid var(--text);padding:12px 14px;font:400 13px/1.5 system-ui,sans-serif;display:grid;gap:8px;max-width:300px;box-shadow:0 8px 30px rgba(0,0,0,.12)}
.sw label{display:grid;grid-template-columns:60px 1fr;align-items:center;gap:8px}
.sw select{font:inherit;color:inherit;background:var(--bg);border:1px solid var(--rule);padding:4px 6px}
.sw .cur{color:var(--muted);font-family:ui-monospace,monospace;font-size:11px}
.sw button{font:inherit;background:none;border:0;color:var(--muted);cursor:pointer;text-align:right;padding:0}
.sw.min label,.sw.min .cur{display:none}
html{background:var(--bg);color:var(--text);font:400 18px/1.6 var(--serif)}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline;text-underline-offset:3px}
.wrap{padding:40px clamp(16px,4vw,64px) 64px}
header{display:grid;grid-template-columns:1fr auto;align-items:end;gap:24px;padding-bottom:24px;border-bottom:1px solid var(--text)}
header .name{color:var(--text);display:block}
header .name svg{display:block;height:clamp(20px,2.4vw,30px);width:auto}
header .name.txt{font:700 clamp(32px,4vw,48px)/1.05 var(--sans);letter-spacing:-.02em}
header .name.txt.serif{font:400 clamp(34px,4.2vw,50px)/1.05 var(--serif);letter-spacing:-.01em}
header .name.txt.serif b{font-weight:700}
header .name.txt.mono{font:400 clamp(22px,2.4vw,28px)/1.2 var(--mono);letter-spacing:.02em;text-transform:lowercase}
header .name{display:none}
[data-logo=svg] header .name.svg,[data-logo=sans] header .name.sans,[data-logo=serif] header .name.serif,[data-logo=mono] header .name.mono{display:block}
[data-logo=svg] header .role{margin-top:12px}
header .role{font:italic 400 20px/1.4 var(--serif);color:var(--muted);margin-top:8px}
header .role a{color:var(--text);border-bottom:1px solid var(--rule)}
header .links{font:400 15px/1.6 var(--mono);color:var(--muted);text-align:right}
header .links a{color:var(--text)}
header .links a:hover{color:var(--accent)}
header .logo:hover{color:var(--accent)}
@media (max-width:700px){header{grid-template-columns:1fr}header .links{text-align:left}}
.intro{margin:40px 0 0;font-size:22px;line-height:1.5;max-width:44em;column-count:1}
.sec{display:grid;grid-template-columns:220px 1fr;gap:24px 48px;margin-top:64px;padding-top:24px;border-top:1px solid var(--rule)}
@media (max-width:900px){.sec{grid-template-columns:1fr;gap:16px}}
.sec > h2{font:700 13px/1.4 var(--sans);text-transform:uppercase;letter-spacing:.12em;color:var(--text)}
.sec > h2 .n{font:400 13px/1 var(--mono);color:var(--faint);margin-left:8px;letter-spacing:0}
.sec > h2 small{display:block;margin-top:8px;font:italic 400 16px/1.5 var(--serif);color:var(--muted);text-transform:none;letter-spacing:0}
.projects{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:24px 40px}
.projects li{padding-top:12px;border-top:1px solid var(--rule)}
.projects .t{font:700 19px/1.3 var(--sans);display:block;margin-bottom:6px}
.projects p{font-size:16px;line-height:1.5;color:var(--text)}
.projects .d{font:400 13px/1 var(--mono);color:var(--faint);margin-top:10px;display:block}
.year{display:grid;grid-template-columns:120px 1fr;gap:24px;padding:20px 0;border-top:1px solid var(--rule)}
.year:first-child{border-top:0;padding-top:0}
.year h3{font:400 40px/1 var(--sans);letter-spacing:-.03em;color:var(--faint);font-variant-numeric:tabular-nums}
.year h3.hot{color:var(--accent)}
@media (max-width:700px){.year{grid-template-columns:1fr;gap:8px}.year h3{font-size:28px}}
.list{columns:2;column-gap:48px}
@media (max-width:1100px){.list{columns:1}}
.list li{break-inside:avoid;display:grid;grid-template-columns:56px 1fr;column-gap:12px;padding:5px 0;align-items:baseline}
.list time{font:400 14px/1.6 var(--mono);color:var(--muted)}
.list .t{color:var(--text)}
.list .t:hover{color:var(--accent)}
.list .tags{font:400 14px/1.4 var(--sans);color:var(--faint);margin-left:8px;white-space:nowrap}
.list .tags a{color:var(--faint)}
.list .tags a:hover{color:var(--accent)}
.tags-all{display:flex;flex-wrap:wrap;gap:6px 18px;font:400 17px/1.6 var(--sans)}
.tags-all a{color:var(--text)}
.tags-all a b{font-weight:400;color:var(--faint);font-family:var(--mono);font-size:13px;margin-left:4px}
.tags-all a.big{font-weight:700;font-size:20px}
footer{margin-top:80px;padding-top:20px;border-top:1px solid var(--text);display:flex;justify-content:space-between;font:400 14px/1.6 var(--mono);color:var(--muted)}
footer a{color:var(--muted)}
`;
  const nums = (n) => `<span class="n">${n}</span>`;
  const html = `${head('Индекс', 'family=PT+Serif:ital,wght@0,400;0,700;1,400&family=PT+Sans:wght@400;700&family=PT+Mono&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,700;1,8..60,400&family=Inter:wght@400;700&family=JetBrains+Mono&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,700;1,7..72,400&family=Golos+Text:wght@400;700&family=IBM+Plex+Mono&family=IBM+Plex+Serif:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans:wght@400;700&family=Lora:ital,wght@0,400;0,700;1,400&family=Manrope:wght@400;700&family=Fira+Code', css)}
<body>
<div class="wrap">
<header>
<div>
<a class="name svg" href="/" aria-label="Юрий Матюхин, главная">${logo}</a>
<a class="name txt sans" href="/">Юрий Матюхин</a>
<a class="name txt serif" href="/">Юрий <b>Матюхин</b></a>
<a class="name txt mono" href="/">ymatuhin.ru</a>
<div class="role">фронтенд лид в <a href="https://lifehacker.ru/">lifehacker.ru</a> и <a href="https://burninghut.ru">burninghut.ru</a></div></div>
<div class="links"><a href="https://github.com/ymatuhin">github</a> · <a href="https://t.me/ymatuhin">telegram</a> · <a href="mailto:ym@ymatuhin.ru">ym@ymatuhin.ru</a> · <a href="/feed.xml">rss</a><br>Брянская область · 2013–${year}</div>
</header>
<main>
<p class="intro">Иногда я нахожу что-то интересное, и мне хочется этим поделиться. Заметок о работе будет больше, но пишу и обо всём подряд. Увлекаюсь всем понемногу: ЛоЛ, аниме, ютуб и что-то сделать руками дома или на участке.</p>

<section class="sec">
<h2>Проекты${nums(projects.length)}<small>Небольшие сервисы и игры, которые живут сами по себе.</small></h2>
<ul class="projects">${projects.map((p) => `<li><a class="t" href="${p.link}">${esc(p.name)}</a><p>${esc(p.summary)}</p><span class="d">${domain(p.link)}</span></li>`).join('')}</ul>
</section>

<section class="sec">
<h2>Заметки${nums(posts.length)}<small>Свежее сверху. Всё, что старше 2017 года, считайте архивом.</small></h2>
<div>${years.map((y) => `<div class="year"><h3 class="${y >= 2026 ? 'hot' : ''}">${y}</h3><ul class="list">${byYear(y).map((p) => `<li><time>${pad(p.d)}.${pad(p.m)}</time><span><a class="t" href="${p.url}">${esc(p.title)}</a><span class="tags">${tagsOf(p, ' ', 2)}</span></span></li>`).join('')}</ul></div>`).join('')}</div>
</section>

<section class="sec">
<h2>Теги${nums(topTags.length)}</h2>
<p class="tags-all">${topTags.map(([t, n]) => `<a class="${n >= 13 ? 'big' : ''}" href="/tag/${esc(t)}/">${esc(t)}<b>${n}</b></a>`).join('')}</p>
</section>
</main>
<footer><span>Юрий Матюхин, 2013–${year}</span><a href="https://github.com/ymatuhin/ymatuhin.ru">под капотом</a></footer>
</div>
<div class="sw" id="sw">
<button id="sw-min" title="свернуть">свернуть</button>
<label>Палитра <select id="sw-theme">
<option value="">auto (cool / dark)</option>
<option value="cool">cool: зелёный акцент</option>
<option value="paper">paper: терракота</option>
<option value="neutral">neutral: синий</option>
<option value="sand">sand: охра</option>
<option value="ink">ink: оранжевый на синем</option>
<option value="dark">dark: жёлтый</option>
<option value="dark-cool">dark-cool: мятный</option>
</select></label>
<label>Шрифты <select id="sw-font">
<option value="pt">PT Serif + PT Sans + PT Mono</option>
<option value="source">Source Serif 4 + Inter + JetBrains Mono</option>
<option value="literata">Literata + Golos Text + Plex Mono</option>
<option value="lora">Lora + Manrope + Fira Code</option>
<option value="plex">IBM Plex Serif + Sans + Mono</option>
<option value="sans-only">только Inter + JetBrains Mono</option>
<option value="system">системные</option>
</select></label>
<label>Шапка <select id="sw-logo">
<option value="sans">имя гротеском</option>
<option value="serif">имя серифом</option>
<option value="mono">домен моноширинным</option>
<option value="svg">SVG-логотип</option>
</select></label>
<div class="cur" id="sw-cur"></div>
</div>
<script>
(() => {
  const root = document.documentElement, KEY = 'ym-index-variant';
  const t = document.getElementById('sw-theme'), f = document.getElementById('sw-font'), l = document.getElementById('sw-logo'), cur = document.getElementById('sw-cur'), sw = document.getElementById('sw');
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  const apply = () => {
    if (t.value) root.dataset.theme = t.value; else delete root.dataset.theme;
    root.dataset.font = f.value; root.dataset.logo = l.value;
    cur.textContent = 'theme=' + (t.value || 'auto') + ' font=' + f.value + ' logo=' + l.value;
    localStorage.setItem(KEY, JSON.stringify({ theme: t.value, font: f.value, logo: l.value, min: sw.classList.contains('min') }));
  };
  t.value = saved.theme || ''; f.value = saved.font || 'pt'; l.value = saved.logo || 'sans'; if (saved.min) sw.classList.add('min');
  t.onchange = f.onchange = l.onchange = apply; apply();
  document.getElementById('sw-min').onclick = () => { sw.classList.toggle('min'); document.getElementById('sw-min').textContent = sw.classList.contains('min') ? 'настройки' : 'свернуть'; apply(); };
  if (saved.min) document.getElementById('sw-min').textContent = 'настройки';
  // URL: ?theme=paper&font=lora
  const q = new URLSearchParams(location.search);
  if (q.has('theme') || q.has('font') || q.has('logo')) { if (q.has('logo')) l.value = q.get('logo'); if (q.has('theme')) t.value = q.get('theme'); if (q.has('font')) f.value = q.get('font'); apply(); }
})();
</script>
</body></html>`;
  fs.writeFileSync(path.join(dir, 'home-3-index/index.html'), html);
}

/* ---------------- 4. Под логотип (и 5 с картинками) ---------------- */
const buildLogoVariant = ({ out, images, theme = '' }) => {
  const css = `
:root,[data-theme=mono]{--bg:#F7F7F5;--text:#141414;--muted:#6B6B6B;--faint:#B0B0AC;--accent:#141414;--rule:#DCDCD8;--soft:rgba(20,20,20,.25)}
[data-theme=blue]{--bg:#F5F7FA;--text:#0E1626;--muted:#5D6A80;--faint:#A7B0C0;--accent:#1F4BFF;--rule:#D8DEE8;--soft:rgba(31,75,255,.25)}
[data-theme=paper]{--bg:#FAF7F1;--text:#1C1A17;--muted:#6E675D;--faint:#B3ACA0;--accent:#B5442B;--rule:#E4DED2;--soft:rgba(181,68,43,.25)}
[data-theme=orange]{--bg:#FAF8F4;--text:#1A1714;--muted:#6F675E;--faint:#B3ABA0;--accent:#E0541F;--rule:#E6E0D6;--soft:rgba(224,84,31,.3)}
[data-theme=lime]{--bg:#F4F6F0;--text:#171A14;--muted:#6B7060;--faint:#A9AF9E;--accent:#3E7A00;--rule:#DCE0D3;--soft:rgba(62,122,0,.25)}
[data-theme=dark]{--bg:#111111;--text:#EDEDEA;--muted:#8E8E8A;--faint:#4E4E4B;--accent:#EDEDEA;--rule:#2A2A2A;--soft:rgba(237,237,234,.25)}
[data-theme=dark-blue]{--bg:#0D1117;--text:#E6EDF3;--muted:#8B98A8;--faint:#3F4A58;--accent:#6D8CFF;--rule:#222B36;--soft:rgba(109,140,255,.3)}
@media (prefers-color-scheme:dark){:root:not([data-theme]){--bg:#111111;--text:#EDEDEA;--muted:#8E8E8A;--faint:#4E4E4B;--accent:#EDEDEA;--rule:#2A2A2A;--soft:rgba(237,237,234,.25)}}
:root{--head:Unbounded,system-ui,sans-serif;--mono:"JetBrains Mono",ui-monospace,monospace;--hw:400;--body:Onest,system-ui,sans-serif;--bs:17px}
[data-font=onest]{--body:Onest,system-ui,sans-serif}
[data-font=inter]{--body:Inter,system-ui,sans-serif;--mono:"JetBrains Mono",ui-monospace,monospace}
[data-font=manrope]{--body:Manrope,system-ui,sans-serif}
[data-font=golos]{--body:"Golos Text",system-ui,sans-serif;--mono:"IBM Plex Mono",ui-monospace,monospace}
[data-font=plex]{--body:"IBM Plex Sans",system-ui,sans-serif;--mono:"IBM Plex Mono",ui-monospace,monospace}
[data-font=commissioner]{--body:Commissioner,system-ui,sans-serif;--mono:"Fira Code",ui-monospace,monospace}
[data-font=source-serif]{--body:"Source Serif 4",Georgia,serif;--bs:18px}
[data-font=literata]{--body:Literata,Georgia,serif;--bs:18px}
[data-font=pt-serif]{--body:"PT Serif",Georgia,serif;--mono:"PT Mono",ui-monospace,monospace;--bs:18px}
[data-font=jost]{--head:Jost,system-ui,sans-serif;--body:Manrope,system-ui,sans-serif;--hw:500}
html{background:var(--bg);color:var(--text);font:400 var(--bs)/1.6 var(--body)}
a{color:inherit;text-decoration:none}
a:hover{color:var(--accent)}
.wrap{padding:32px clamp(16px,4vw,64px) 64px}
.lab{font:var(--hw) 12px/1.4 var(--head);text-transform:uppercase;letter-spacing:.18em}
.num{font:400 12px/1 var(--mono);color:var(--faint);letter-spacing:0}
/* шапка */
header{display:grid;grid-template-columns:1fr auto;align-items:center;gap:32px;padding-bottom:24px;border-bottom:1px solid var(--rule)}
.logo svg{display:none}
header .links{display:flex;gap:18px;font:400 13px/1 var(--mono);color:var(--muted)}
header .links a:hover{color:var(--accent)}
${logoCss}
/* интро */
.hero{display:grid;grid-template-columns:1fr 1fr;gap:48px;padding:96px 0 96px;align-items:end}
.hero h1{font:200 clamp(32px,4.4vw,60px)/1.08 var(--head);letter-spacing:0;text-transform:uppercase}
.hero h1 b{font-weight:400}
.hero h1 span{color:var(--accent)}
.hero p{font-size:19px;line-height:1.55;max-width:34em;color:var(--text)}
.hero p a{border-bottom:1px solid var(--soft)}
@media (max-width:900px){.hero{grid-template-columns:1fr;gap:24px;padding:48px 0 40px}}
/* секции */
.sec{display:grid;grid-template-columns:220px 1fr;gap:24px 48px;padding:56px 0 80px;border-top:1px solid var(--rule)}
.sec.wide{grid-template-columns:1fr;gap:32px}
.sec.wide h2 small{width:auto;margin:0 0 0 16px}
.sec h2{display:flex;align-items:baseline;gap:10px;align-self:flex-start}
.sec h2 .num{color:var(--accent)}
.sec h2 small{display:block;width:100%;margin-top:10px;font:400 14px/1.5 var(--body);color:var(--muted);text-transform:none;letter-spacing:0}
.sec h2{flex-wrap:wrap}
@media (max-width:900px){.sec{grid-template-columns:1fr;gap:16px}}
/* проекты */
.projects{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:40px 32px}
.projects li{padding:0;display:grid;gap:8px;grid-template-rows:auto auto 1fr auto}
.projects .i{font:400 12px/1 var(--mono);color:var(--accent)}
.projects .t{font:var(--hw) 17px/1.3 var(--head);letter-spacing:.01em}
.projects p{font-size:14.5px;line-height:1.5;color:var(--muted)}
.projects .d{font:400 12px/1 var(--mono);color:var(--faint);margin-top:8px}
.projects li:hover .t{color:var(--accent)}
/* заметки */
.year{display:grid;grid-template-columns:160px 1fr;gap:24px;padding:20px 0;border-top:1px solid var(--rule)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:32px 24px}
.cards li{display:grid;gap:10px;align-content:start}
.cards .cover{aspect-ratio:16/10;overflow:hidden;background:color-mix(in srgb,var(--text) 5%,transparent);border:1px solid var(--rule)}
.cards .cover img{width:100%;height:100%;object-fit:cover;display:block;}
.cards .t{font-weight:500;line-height:1.35}
.cards .t:hover{color:var(--accent)}
.cards .m{font:400 12px/1.5 var(--mono);color:var(--faint)}
.cards .m time{color:var(--accent);margin-right:10px}
.cards .m a:hover{color:var(--accent)}
.list.thumbs li{grid-template-columns:56px auto 1fr;align-items:center;padding:6px 0}
.list.thumbs .th{width:64px;height:40px;object-fit:cover;border:1px solid var(--rule);display:block}
.list.thumbs .th.none{display:none}
.list.thumbs li.no-th{grid-template-columns:56px 1fr}
.year:first-child{border-top:0;padding-top:0}
.year h3{font:200 40px/1 var(--head);letter-spacing:-.02em;color:var(--faint);font-variant-numeric:tabular-nums;position:relative;align-self:start}
.year h3.hot{color:var(--accent)}
@media (max-width:700px){.year{grid-template-columns:1fr;gap:8px}.year h3{font-size:30px}}
.list{columns:2;column-gap:48px}
@media (max-width:1100px){.list{columns:1}}
.list li{break-inside:avoid;display:grid;grid-template-columns:56px 1fr;column-gap:12px;padding:6px 0;align-items:baseline}
.list time{font:400 13px/1.6 var(--mono);color:var(--muted)}
.year h3.hot ~ .list time,.year h3.hot ~ .cards time{color:var(--accent)}
.list .t{color:var(--text);font-weight:500}
.list .t:hover{color:var(--accent)}
.list .tags{font:400 12px/1.4 var(--mono);color:var(--faint);margin-left:10px;white-space:nowrap}
.list .tags a:hover{color:var(--accent)}
/* теги */
.tags-all{display:flex;flex-wrap:wrap;gap:8px}
.tags-all a{font:400 13px/1 var(--mono);padding:9px 12px;border:1px solid var(--rule);color:var(--text)}
.tags-all a b{font:400 12px/1 var(--mono);color:var(--faint);margin-left:8px}
.tags-all a.big{border-color:var(--text)}
.tags-all a:hover{border-color:var(--accent);color:var(--accent)}
/* подвал */
footer{margin-top:0;padding-top:32px;border-top:1px solid var(--rule);display:flex;align-items:center;gap:32px;font:400 13px/1 var(--mono);color:var(--muted)}
footer>a{margin-left:auto}
footer .logo-close{display:none;color:var(--text);font:400 16px/1 var(--mono)}
footer .logo-close .f{color:var(--faint)}
[data-logo=tag] footer .logo-close{display:inline-block}
footer a:hover{color:var(--accent)}
.logos .logo{display:none}
${Object.keys(logos).map((k) => `[data-logo=${k}] .logos [data-logo-key=${k}]`).join(',')}{display:inline-block}
/* переключатель */
.sw{position:fixed;right:16px;bottom:16px;z-index:9;background:var(--bg);color:var(--text);border:1px solid var(--text);padding:12px 14px;font:400 13px/1.5 system-ui,sans-serif;display:grid;gap:8px;max-width:320px;box-shadow:0 8px 30px rgba(0,0,0,.12)}
.sw label{display:grid;grid-template-columns:60px 1fr;align-items:center;gap:8px}
.sw select{font:inherit;color:inherit;background:var(--bg);border:1px solid var(--rule);padding:4px 6px}
.sw .cur{color:var(--muted);font-family:ui-monospace,monospace;font-size:11px}
.sw button{font:inherit;background:none;border:0;color:var(--muted);cursor:pointer;text-align:right;padding:0}
.sw.min label,.sw.min .cur{display:none}
`;
  const fonts = 'family=Unbounded:wght@200;300;400;500;700&family=Onest:wght@400;500;700&family=Inter:wght@400;500;700&family=Manrope:wght@400;500;700&family=Golos+Text:wght@400;500;700&family=IBM+Plex+Sans:wght@400;500;700&family=Commissioner:wght@400;500;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&family=Literata:opsz,wght@7..72,400;7..72,600&family=PT+Serif:wght@400;700&family=Jost:wght@200;300;400;500&family=JetBrains+Mono&family=IBM+Plex+Mono&family=Fira+Code&family=PT+Mono';
  // заметки, которые не устарели: приёмы и подходы, которые работают и сейчас
  const actual = new Set([
    'session-storage-use-cases', 'claude-ai-easier-to-sign-up', 'pingometr-swiftbar',
    'contenteditable-placeholder', 'how-to-name-variables', 'smooth-native-scroll', 'text-decoration-skip', 'git-default-editor',
    'detect-page-lang-in-css', 'remove-duplicates-from-array', 'logs-in-javascript', 'lifehack-phone-number',
    'styling-broken-images-user-care-or-not', 'detect-adblock', 'scalable-pixel-art', 'fira-code-font',
    'font-display', 'html5-link-prefetch', 'favicons', 'partisan-refactoring', '11grade', 'margin-align-right',
    'restful_api_for_frontender', 'good_dev_habits', 'height_transition_css', 'font_smoothing_for_the_developer_and_user_on_mac_os',
    'rem_vs_em', 'better_box_sizing', 'typograf', 'auto_generate_gitignore',
  ]);
  const slugOf = (p) => p.url.replace('/posts/', '').replace(/\/$/, '');
  const fresh = posts.filter((p) => actual.has(slugOf(p))), old = posts.filter((p) => !actual.has(slugOf(p)));
  const cover = (p) => p.image ? `<a class="cover" href="${p.url}"><img src="img/${p.image}" alt="" loading="lazy"></a>` : '';
  const cardBlocks = (list, ys) => ys.map((y) => `<div class="year"><h3 class="${y >= 2026 ? 'hot' : ''}">${y}</h3><ul class="cards">${list.filter((p) => p.y === y).map((p) => `<li>${cover(p)}<a class="t" href="${p.url}">${esc(p.title)}</a><span class="m"><time>${pad(p.d)}.${pad(p.m)}</time>${tagsOf(p, ' ', 2)}</span></li>`).join('')}</ul></div>`).join('');
  const thumb = (p) => p.image ? `<img class="th" src="img/${p.image}" alt="" loading="lazy">` : '';
  const yearBlocks = (list, ys) => ys.map((y) => `<div class="year"><h3 class="${y >= 2026 ? 'hot' : ''}">${y}</h3><ul class="list${images ? ' thumbs' : ''}">${list.filter((p) => p.y === y).map((p) => `<li class="${images && !p.image ? 'no-th' : ''}"><time>${pad(p.d)}.${pad(p.m)}</time>${images ? thumb(p) : ''}<span><a class="t" href="${p.url}">${esc(p.title)}</a><span class="tags">${tagsOf(p, ' ', 2)}</span></span></li>`).join('')}</ul></div>`).join('');
  const sec = (title, n, sub, body, cls = '') => `<section class="sec ${cls}"><h2><span class="lab">${title}</span><span class="num">${n}</span>${sub ? `<small>${sub}</small>` : ''}</h2><div>${body}</div></section>`;
  const html = `${head('Под логотип', fonts, css)}
<body>
<div class="wrap">
<header>
<div class="logos">${Object.keys(logos).map(logoTag).join('')}</div>
<div class="links"><a href="https://github.com/ymatuhin">github</a><a href="https://t.me/ymatuhin">telegram</a><a href="mailto:ym@ymatuhin.ru">почта</a><a href="/feed.xml">rss</a></div>
</header>
<main>
<section class="hero">
<h1><b>Ю</b>рий<br><b>Матюхин</b><br><span>фронтендер<br>обыкновенный</span></h1>
<p>Веду фронтенд в <a href="https://lifehacker.ru/">lifehacker.ru</a> и <a href="https://burninghut.ru">burninghut.ru</a>. Иногда нахожу что-то интересное, и мне хочется этим поделиться. Заметок о работе будет больше, но пишу и обо всём подряд. Живу в Брянской области.</p>
</section>
${sec('Актуальное', fresh.length, 'Заметки, которые не устарели: приёмы и подходы, которые работают до сих пор.', (images ? cardBlocks : yearBlocks)(fresh, [...new Set(fresh.map((p) => p.y))]))}
${sec('Проекты', projects.length, 'Небольшие сервисы и игры, которые живут сами по себе.',
  `<ul class="projects">${projects.map((p, i) => `<li><span class="i">${pad(i + 1)}</span><a class="t" href="${p.link}">${esc(p.name)}</a><p>${esc(p.summary)}</p><span class="d">${domain(p.link)}</span></li>`).join('')}</ul>`)}
${sec('Архив', old.length, 'Обзоры, дайджесты и инструменты 2015–2017 годов. Оставлено как есть, на память.', yearBlocks(old, [...new Set(old.map((p) => p.y))]))}
${sec('Теги', topTags.length, '',
  `<p class="tags-all">${topTags.map(([t, n]) => `<a class="${n >= 13 ? 'big' : ''}" href="/tag/${esc(t)}/">${esc(t)}<b>${n}</b></a>`).join('')}</p>`)}
</main>
<footer><span class="logo-close"><span class="f">&lt;/</span>ymatuhin<span class="f">&gt;</span></span><span>Брянская область · 2013–${year}</span><a href="https://github.com/ymatuhin/ymatuhin.ru">под капотом</a></footer>
</div>
<div class="sw" id="sw">
<button id="sw-min" title="свернуть">свернуть</button>
<label>Палитра <select id="sw-theme">
<option value="">auto (mono / dark)</option>
<option value="mono">mono: без акцента</option>
<option value="blue">blue: синий</option>
<option value="paper">paper: терракота</option>
<option value="orange">orange: оранжевый</option>
<option value="lime">lime: зелёный</option>
<option value="dark">dark: без акцента</option>
<option value="dark-blue">dark-blue: голубой</option>
</select></label>
<label>Шрифты <select id="sw-font">
<option value="onest">Unbounded + Onest</option>
<option value="inter">Unbounded + Inter</option>
<option value="manrope">Unbounded + Manrope</option>
<option value="golos">Unbounded + Golos Text</option>
<option value="plex">Unbounded + IBM Plex Sans</option>
<option value="commissioner">Unbounded + Commissioner</option>
<option value="source-serif">Unbounded + Source Serif 4</option>
<option value="literata">Unbounded + Literata</option>
<option value="pt-serif">Unbounded + PT Serif</option>
<option value="jost">Jost + Manrope (для сравнения)</option>
</select></label>
<label>Лого <select id="sw-logo">${Object.entries(logos).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select></label>
<div class="cur" id="sw-cur"></div>
</div>
<script>
(() => {
  const root = document.documentElement, KEY = 'ym-logo-variant-' + location.pathname.split('/')[1];
  const t = document.getElementById('sw-theme'), f = document.getElementById('sw-font'), l = document.getElementById('sw-logo'), cur = document.getElementById('sw-cur'), sw = document.getElementById('sw');
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  const apply = () => {
    if (t.value) root.dataset.theme = t.value; else delete root.dataset.theme;
    root.dataset.font = f.value; root.dataset.logo = l.value;
    cur.textContent = 'theme=' + (t.value || 'auto') + ' font=' + f.value + ' logo=' + l.value;
    localStorage.setItem(KEY, JSON.stringify({ theme: t.value, font: f.value, logo: l.value, min: sw.classList.contains('min') }));
  };
  t.value = saved.theme ?? '${theme}'; f.value = saved.font || 'onest'; l.value = saved.logo || 'tag'; if (saved.min) sw.classList.add('min');
  t.onchange = f.onchange = l.onchange = apply; apply();
  document.getElementById('sw-min').onclick = () => { sw.classList.toggle('min'); document.getElementById('sw-min').textContent = sw.classList.contains('min') ? 'настройки' : 'свернуть'; apply(); };
  if (saved.min) document.getElementById('sw-min').textContent = 'настройки';
  const q = new URLSearchParams(location.search);
  if (q.has('theme') || q.has('font') || q.has('logo')) { if (q.has('theme')) t.value = q.get('theme'); if (q.has('font')) f.value = q.get('font'); if (q.has('logo')) l.value = q.get('logo'); apply(); }
})();
</script>
</body></html>`;
  fs.writeFileSync(path.join(dir, out, 'index.html'), html);

  /* ---- статья в том же стиле ---- */
  const postCss = `
.post{display:grid;grid-template-columns:220px minmax(0,720px);gap:24px 48px;padding:72px 0 80px}
@media (max-width:900px){.post{grid-template-columns:1fr;gap:24px;padding:40px 0 56px}}
.post__meta{display:grid;gap:14px;align-content:start;position:sticky;top:32px;font:400 13px/1.6 var(--mono);color:var(--muted)}
.post__meta .back{color:var(--text)}
.post__meta .back:hover{color:var(--accent)}
.post__meta .tags{display:flex;flex-wrap:wrap;gap:4px 10px}
.post__meta .tags a{color:var(--faint)}
.post__meta .tags a:hover{color:var(--accent)}
@media (max-width:900px){.post__meta{position:static;grid-template-columns:auto 1fr;gap:8px 24px}}
.post__body h1{font:400 clamp(28px,3vw,38px)/1.2 var(--head);letter-spacing:-.005em;margin-bottom:28px;text-wrap:balance}
.post__body .lede{font-size:1.1em;color:var(--muted);margin-bottom:28px}
.post__body p{margin:0 0 1.1em;max-width:68ch}
.post__body h2{font:400 20px/1.3 var(--head);margin:2.2em 0 .8em}
.post__body h3{font:400 17px/1.3 var(--head);margin:1.8em 0 .6em}
.post__body a{color:var(--accent);text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--soft)}
.post__body a:hover{text-decoration-color:var(--accent)}
.post__body code{font:400 .88em/1.5 var(--mono);background:color-mix(in srgb,var(--text) 6%,transparent);padding:.1em .35em}
.post__body pre{margin:1.4em 0;padding:20px 24px;background:color-mix(in srgb,var(--text) 5%,transparent);overflow:auto;font:400 14px/1.6 var(--mono)}
.post__body pre code{background:none;padding:0;font:inherit}
.post__body img{margin:1.6em 0;border:1px solid var(--rule)}
.post__body ul,.post__body ol{margin:0 0 1.1em 1.2em;max-width:68ch}
.post__body li{margin-bottom:.3em}
.post__body blockquote{margin:1.4em 0;padding-left:20px;border-left:2px solid var(--soft);color:var(--muted)}
.post__foot{display:grid;grid-template-columns:220px minmax(0,720px);gap:24px 48px;padding:48px 0 64px;border-top:1px solid var(--rule)}
@media (max-width:900px){.post__foot{grid-template-columns:1fr}}
.post__foot h2{align-self:flex-start}
.related{display:grid;gap:10px;margin:0}
.related li{display:grid;grid-template-columns:56px 1fr;column-gap:12px;align-items:baseline}
.related time{font:400 13px/1.6 var(--mono);color:var(--muted)}
.related a{font-weight:500}
.related a:hover{color:var(--accent)}
.comments{border:1px dashed var(--rule);padding:32px;text-align:center;font:400 13px/1.6 var(--mono);color:var(--faint)}
`;
  const file = fs.readdirSync(path.join(root, 'src/posts')).find((f) => f.includes('session-storage-use-cases'));
  const raw = read(`src/posts/${file}`);
  const [, fm, ...rest] = raw.split('---');
  const body = rest.join('---').trim();
  const meta = posts.find((p) => p.file === file);
  const description = (fm.match(/description:\s*>-\n([\s\S]*?)\ntags:/) || [, ''])[1].split('\n').map((s) => s.trim()).join(' ').trim();
  const imgPath = (fm.match(/path:\s*(.+)/) || [, ''])[1].trim();
  const imgAlt = (fm.match(/alt:\s*'?(.*?)'?\s*$/m) || [, ''])[1];
  const md = new MarkdownIt({ html: true, typographer: false });
  let mdSrc = body
    .replace('{{ description }}', description)
    .replace(/\{% mediaImage[^%]*%\}/g, `<img src="img/${imgPath}" alt="${esc(imgAlt)}" width="1200">`);
  const bodyHtml = md.render(mdSrc);
  const cur = new Set(meta.tags);
  const related = posts
    .filter((p) => p.file !== file)
    .map((p) => ({ p, s: p.tags.filter((t) => cur.has(t)).length }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || b.p.file.localeCompare(a.p.file))
    .slice(0, 5)
    .map((x) => x.p);
  const dateStr = `${meta.d} ${months[meta.m - 1]} ${meta.y}`;
  const sw = html.slice(html.indexOf('<div class="sw" id="sw">'), html.indexOf('</body></html>'));
  const postHtml = `${head(meta.title, fonts, css + postCss)}
<body>
<div class="wrap">
<header>
<div class="logos">${Object.keys(logos).map(logoTag).join('')}</div>
<div class="links"><a href="https://github.com/ymatuhin">github</a><a href="https://t.me/ymatuhin">telegram</a><a href="mailto:ym@ymatuhin.ru">почта</a><a href="/feed.xml">rss</a></div>
</header>
<main>
<article class="post">
<aside class="post__meta">
<a class="back" href="./">← все заметки</a>
<time datetime="${meta.y}-${pad(meta.m)}-${pad(meta.d)}">${dateStr}</time>
<div class="tags">${meta.tags.map((t) => `<a href="/tag/${t.toLowerCase()}/">${esc(label(t))}</a>`).join('')}</div>
<span>${Math.max(1, Math.round(body.split(/\s+/).length / 180))} мин чтения</span>
</aside>
<div class="post__body">
<h1>${esc(meta.title)}</h1>
${bodyHtml}
</div>
</article>
<section class="post__foot">
<h2><span class="lab">Похожие</span><span class="num">${related.length}</span></h2>
<ul class="related">${related.map((p) => `<li><time>${pad(p.d)}.${pad(p.m)}.${String(p.y).slice(2)}</time><a href="${p.url}">${esc(p.title)}</a></li>`).join('')}</ul>
</section>
<section class="post__foot">
<h2><span class="lab">Комментарии</span></h2>
<div class="comments">здесь будет виджет комментариев</div>
</section>
</main>
<footer><span class="logo-close"><span class="f">&lt;/</span>ymatuhin<span class="f">&gt;</span></span><span>Брянская область · 2013–${year}</span><a href="https://github.com/ymatuhin/ymatuhin.ru">под капотом</a></footer>
</div>
${sw}</body></html>`;
  fs.writeFileSync(path.join(dir, out, 'post.html'), postHtml);
};

/* ---------------- галерея лого ---------------- */
{
  const css = `
:root{--bg:#F7F7F5;--text:#141414;--muted:#6B6B6B;--faint:#B0B0AC;--accent:#1F4BFF;--rule:#DCDCD8;--head:Unbounded,system-ui,sans-serif;--mono:"JetBrains Mono",ui-monospace,monospace;--body:Onest,system-ui,sans-serif}
.dark{--bg:#111111;--text:#EDEDEA;--muted:#8E8E8A;--faint:#4E4E4B;--accent:#6D8CFF;--rule:#2A2A2A}
html{background:#e9e9e6;color:var(--text);font:400 15px/1.5 var(--body)}
a{text-decoration:none}
.wrap{padding:40px clamp(16px,4vw,64px)}
h1{font:400 20px/1.3 var(--head);margin-bottom:24px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
@media (max-width:900px){.grid{grid-template-columns:1fr}}
.card{background:var(--bg);color:var(--text);padding:0 24px 16px;border:1px solid var(--rule)}
.card .bar{display:flex;justify-content:space-between;align-items:center;height:64px;border-bottom:1px solid var(--rule)}
.card .links{display:flex;gap:18px;font:400 13px/1 var(--mono);color:var(--muted)}
.card .cap{margin-top:12px;font:400 12px/1.5 var(--mono);color:var(--muted);display:flex;justify-content:space-between}
.card .cap b{font-weight:400;color:var(--faint)}
${logoCss}
`;
  const cards = Object.keys(logos).map((k) => ['', 'dark'].map((mode) => `<div class="card ${mode}"><div class="bar">${logoTag(k)}<span class="links"><span>github</span><span>telegram</span><span>почта</span><span>rss</span></span></div><div class="cap"><span>${logos[k].name}</span><b>?logo=${k}</b></div></div>`).join('')).join('');
  fs.writeFileSync(path.join(dir, 'logo/index.html'), `${head('Варианты лого', 'family=Unbounded:wght@200;300;400;500;700&family=Onest:wght@400;500;700&family=JetBrains+Mono', css)}
<body><div class="wrap"><h1>Варианты лого, моноширинный</h1><div class="grid">${cards}</div></div></body></html>`);
}


/* ---------------- вариант 6: $ ymatuhin, системный шрифт ---------------- */
const samplePost = () => {
  const file = fs.readdirSync(path.join(root, 'src/posts')).find((f) => f.includes('session-storage-use-cases'));
  const raw = read(`src/posts/${file}`);
  const [, fm, ...rest] = raw.split('---');
  const body = rest.join('---').trim();
  const meta = posts.find((p) => p.file === file);
  const description = (fm.match(/description:\s*>-\n([\s\S]*?)\ntags:/) || [, ''])[1].split('\n').map((s) => s.trim()).join(' ').trim();
  const imgPath = (fm.match(/path:\s*(.+)/) || [, ''])[1].trim();
  const imgAlt = (fm.match(/alt:\s*'?(.*?)'?\s*$/m) || [, ''])[1];
  const md = new MarkdownIt({ html: true, typographer: false });
  const bodyHtml = md.render(body.replace('{{ description }}', description).replace(/\{% mediaImage[^%]*%\}/g, `<img src="img/${imgPath}" alt="${esc(imgAlt)}" width="1200">`));
  const cur = new Set(meta.tags);
  const related = posts
    .filter((p) => p.file !== file)
    .map((p) => ({ p, s: p.tags.filter((t) => cur.has(t)).length }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || b.p.file.localeCompare(a.p.file))
    .slice(0, 5)
    .map((x) => x.p);
  return { meta, bodyHtml, related, dateStr: `${meta.d} ${months[meta.m - 1]} ${meta.y}`, minutes: Math.max(1, Math.round(body.split(/\s+/).length / 180)) };
};

const buildPromptVariant = ({ out }) => {
  const css = `
:root,[data-theme=mono]{--bg:#F7F7F5;--text:#141414;--muted:#6B6B6B;--faint:#A9A9A5;--accent:#141414;--rule:#DCDCD8;--soft:rgba(20,20,20,.25)}
[data-theme=blue]{--bg:#F5F7FA;--text:#0E1626;--muted:#5D6A80;--faint:#A7B0C0;--accent:#1F4BFF;--rule:#D8DEE8;--soft:rgba(31,75,255,.25)}
[data-theme=paper]{--bg:#FAF7F1;--text:#1C1A17;--muted:#6E675D;--faint:#B3ACA0;--accent:#B5442B;--rule:#E4DED2;--soft:rgba(181,68,43,.25)}
[data-theme=orange]{--bg:#FAF8F4;--text:#1A1714;--muted:#6F675E;--faint:#B3ABA0;--accent:#E0541F;--rule:#E6E0D6;--soft:rgba(224,84,31,.3)}
[data-theme=lime]{--bg:#F4F6F0;--text:#171A14;--muted:#6B7060;--faint:#A9AF9E;--accent:#3E7A00;--rule:#DCE0D3;--soft:rgba(62,122,0,.25)}
[data-theme=dark]{--bg:#111111;--text:#EDEDEA;--muted:#8E8E8A;--faint:#5A5A57;--accent:#EDEDEA;--rule:#2A2A2A;--soft:rgba(237,237,234,.25)}
[data-theme=dark-blue]{--bg:#0D1117;--text:#E6EDF3;--muted:#8B98A8;--faint:#4A5563;--accent:#6D8CFF;--rule:#222B36;--soft:rgba(109,140,255,.3)}
[data-theme=dark-lime]{--bg:#0F110D;--text:#E9ECE3;--muted:#8C9184;--faint:#4B5045;--accent:#9BE04A;--rule:#252A21;--soft:rgba(155,224,74,.3)}
@media (prefers-color-scheme:dark){:root:not([data-theme]){--bg:#111111;--text:#EDEDEA;--muted:#8E8E8A;--faint:#5A5A57;--accent:#EDEDEA;--rule:#2A2A2A;--soft:rgba(237,237,234,.25)}}
:root{--head:Unbounded,system-ui,sans-serif;--system:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,system-ui,sans-serif;--body:var(--system);--mono:ui-monospace,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace;--bs:17px;--col:220px;--gap:48px}
[data-font=system]{--body:var(--system)}
[data-font=onest]{--body:Onest,var(--system)}
[data-font=inter]{--body:Inter,var(--system)}
[data-font=manrope]{--body:Manrope,var(--system)}
[data-font=golos]{--body:"Golos Text",var(--system)}
[data-font=plex]{--body:"IBM Plex Sans",var(--system);--mono:"IBM Plex Mono",ui-monospace,monospace}
[data-mono=jetbrains]{--mono:"JetBrains Mono",ui-monospace,monospace}
[data-mono=ubuntu]{--mono:"Ubuntu Sans Mono",ui-monospace,monospace}
html{background:var(--bg);color:var(--text);font:400 var(--bs)/1.6 var(--body);-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.wrap{padding:28px clamp(16px,4vw,64px) 48px}
.mono{font:400 13px/1.6 var(--mono)}
/* шапка */
header{display:flex;align-items:center;justify-content:space-between;gap:32px;height:44px;border-bottom:1px solid var(--rule)}
.logo{display:inline-flex;align-items:baseline;gap:.55em;font:500 16px/1 var(--mono);color:var(--text);white-space:nowrap}
.logo .a{color:var(--accent);font-weight:700}
.logo:hover{color:var(--accent)}
header .links{display:flex;gap:20px;font:400 13px/1 var(--mono);color:var(--muted)}
header .links a:hover{color:var(--accent)}
/* интро */
.hero{display:grid;grid-template-columns:1fr 1fr;gap:var(--gap);padding:112px 0 104px;align-items:end}
.hero h1{font:400 clamp(34px,4.8vw,66px)/1.06 var(--head);letter-spacing:-.01em;text-wrap:balance}
.hero h1 span{display:block;font-weight:200;color:var(--muted)}
.hero p{font-size:19px;line-height:1.55;max-width:32em;color:var(--text)}
.hero p a{border-bottom:1px solid var(--soft)}
.hero p a:hover{border-color:var(--accent)}
@media (max-width:900px){.hero{grid-template-columns:1fr;gap:28px;padding:56px 0 48px}}
/* секции */
.sec{display:grid;grid-template-columns:var(--col) 1fr;gap:20px var(--gap);padding:44px 0 72px;border-top:1px solid var(--rule)}
.sec>h2{align-self:start;position:sticky;top:24px;display:grid;gap:8px;font:400 15px/1.4 var(--head);letter-spacing:0}
.sec>h2 .n{font:400 13px/1 var(--mono);color:var(--accent);margin-left:10px;vertical-align:baseline}
.sec>h2 small{font:400 14px/1.5 var(--body);color:var(--muted);max-width:24em}
@media (max-width:900px){.sec{grid-template-columns:1fr;gap:16px;padding:32px 0 48px}.sec>h2{position:static}}
/* реестр заметок */
.year{padding:14px 0 6px;border-bottom:1px solid var(--rule)}
.year+.year{margin-top:28px}
.year h3{font:200 30px/1 var(--head);letter-spacing:-.02em;color:var(--faint);font-variant-numeric:tabular-nums}
.year h3.hot{color:var(--accent);font-weight:300}
.list li{display:grid;grid-template-columns:56px minmax(0,1fr) auto;column-gap:16px;padding:8px 0;align-items:baseline;border-bottom:1px solid var(--rule)}
.list li:last-child{border-bottom:0}
.list time{font:400 13px/1.6 var(--mono);color:var(--muted);font-variant-numeric:tabular-nums}
.list .t{font-weight:500;color:var(--text)}
.list .t:hover{color:var(--accent)}
.list .tags{font:400 12px/1.6 var(--mono);color:var(--faint);white-space:nowrap;text-align:right}
.list .tags a{margin-left:12px}
.list .tags a:hover{color:var(--accent)}
@media (max-width:700px){.list li{grid-template-columns:56px minmax(0,1fr)}.list .tags{grid-column:2;text-align:left;white-space:normal}.list .tags a{margin:0 12px 0 0}}
/* проекты */
.projects li{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr) 300px;gap:16px var(--gap);padding:18px 0;border-bottom:1px solid var(--rule);align-items:baseline}
.projects li:first-child{border-top:1px solid var(--rule)}
.projects .t{font:400 15px/1.4 var(--head);letter-spacing:0}
.projects .t:hover{color:var(--accent)}
.projects p{font-size:15px;line-height:1.5;color:var(--muted)}
.projects .d{font:400 12px/1.6 var(--mono);color:var(--faint);white-space:nowrap;text-align:right;overflow:hidden;text-overflow:ellipsis}
.projects .d:hover{color:var(--accent)}
@media (max-width:1100px){.projects li{grid-template-columns:minmax(0,1fr) minmax(0,2fr)}.projects .d{grid-column:2;text-align:left}}
@media (max-width:700px){.projects li{grid-template-columns:1fr;gap:6px}.projects .d{grid-column:1;white-space:normal}}
/* теги */
.tags-all{display:flex;flex-wrap:wrap;gap:8px}
.tags-all a{font:400 13px/1 var(--mono);padding:9px 12px;border:1px solid var(--rule);color:var(--muted)}
.tags-all a b{font-weight:400;color:var(--faint);margin-left:8px}
.tags-all a.big{border-color:var(--text);color:var(--text)}
.tags-all a:hover{border-color:var(--accent);color:var(--accent)}
/* подвал */
footer{padding-top:20px;border-top:1px solid var(--rule);display:flex;align-items:center;gap:32px;font:400 13px/1 var(--mono);color:var(--muted)}
footer .end{display:inline-flex;align-items:center;gap:.55em;color:var(--text);font-weight:500}
footer .end .a{color:var(--accent);font-weight:700}
footer .end .c{width:.6em;height:1em;background:var(--accent);animation:blink 1.1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){footer .end .c{animation:none;opacity:.6}}
footer>a:last-child{margin-left:auto}
footer a:hover{color:var(--accent)}
@media (max-width:600px){footer{flex-wrap:wrap;gap:12px 24px}}
/* переключатель */
.sw{position:fixed;right:16px;bottom:16px;z-index:9;background:var(--bg);color:var(--text);border:1px solid var(--text);padding:12px 14px;font:400 13px/1.5 var(--system);display:grid;gap:8px;max-width:320px;box-shadow:0 8px 30px rgba(0,0,0,.12)}
.sw label{display:grid;grid-template-columns:60px 1fr;align-items:center;gap:8px}
.sw select{font:inherit;color:inherit;background:var(--bg);border:1px solid var(--rule);padding:4px 6px}
.sw .cur{color:var(--muted);font-family:var(--mono);font-size:11px}
.sw button{font:inherit;background:none;border:0;color:var(--muted);cursor:pointer;text-align:right;padding:0}
.sw.min label,.sw.min .cur{display:none}
`;
  const fonts = 'family=Unbounded:wght@200;300;400&family=Onest:wght@400;500&family=Inter:wght@400;500&family=Manrope:wght@400;500&family=Golos+Text:wght@400;500&family=IBM+Plex+Sans:wght@400;500&family=JetBrains+Mono:wght@400;500;700&family=IBM+Plex+Mono:wght@400;500;700&family=Ubuntu+Sans+Mono:wght@400;500;700';
  const actual = new Set([
    'session-storage-use-cases', 'claude-ai-easier-to-sign-up', 'pingometr-swiftbar',
    'contenteditable-placeholder', 'how-to-name-variables', 'smooth-native-scroll', 'text-decoration-skip', 'git-default-editor',
    'detect-page-lang-in-css', 'remove-duplicates-from-array', 'logs-in-javascript', 'lifehack-phone-number',
    'styling-broken-images-user-care-or-not', 'detect-adblock', 'scalable-pixel-art', 'fira-code-font',
    'font-display', 'html5-link-prefetch', 'favicons', 'partisan-refactoring', '11grade', 'margin-align-right',
    'restful_api_for_frontender', 'good_dev_habits', 'height_transition_css', 'font_smoothing_for_the_developer_and_user_on_mac_os',
    'rem_vs_em', 'better_box_sizing', 'typograf', 'auto_generate_gitignore',
  ]);
  const slugOf = (p) => p.url.replace('/posts/', '').replace(/\/$/, '');
  const fresh = posts.filter((p) => actual.has(slugOf(p))), old = posts.filter((p) => !actual.has(slugOf(p)));
  const yearBlocks = (list) => [...new Set(list.map((p) => p.y))].map((y) => {
    const ps = list.filter((p) => p.y === y);
    return `<div class="year"><h3 class="${y >= 2026 ? 'hot' : ''}">${y}</h3></div><ul class="list">${ps.map((p) => `<li><time>${pad(p.d)}.${pad(p.m)}</time><a class="t" href="${p.url}">${esc(p.title)}</a><span class="tags">${tagsOf(p, '', 2)}</span></li>`).join('')}</ul>`;
  }).join('');
  const sec = (title, n, sub, body) => `<section class="sec"><h2><span>${title}<span class="n">${n}</span></span>${sub ? `<small>${sub}</small>` : ''}</h2><div>${body}</div></section>`;
  const logoHtml = `<a class="logo" href="/"><span class="a">$</span>ymatuhin</a>`;
  const headerHtml = `<header>
${logoHtml}
<nav class="links"><a href="https://github.com/ymatuhin">github</a><a href="https://t.me/ymatuhin">telegram</a><a href="mailto:ym@ymatuhin.ru">почта</a><a href="/feed.xml">rss</a></nav>
</header>`;
  const footerHtml = `<footer><span class="end"><span class="a">$</span><span class="c"></span></span><span>Брянская область, 2013–${year}</span><a href="https://github.com/ymatuhin/ymatuhin.ru">под капотом</a></footer>`;
  const sw = `<div class="sw" id="sw">
<button id="sw-min" title="свернуть">свернуть</button>
<label>Палитра <select id="sw-theme">
<option value="">auto (mono / dark)</option>
<option value="mono">mono: без акцента</option>
<option value="blue">blue: синий</option>
<option value="paper">paper: терракота</option>
<option value="orange">orange: оранжевый</option>
<option value="lime">lime: зелёный</option>
<option value="dark">dark: без акцента</option>
<option value="dark-blue">dark-blue: голубой</option>
<option value="dark-lime">dark-lime: салатовый</option>
</select></label>
<label>Текст <select id="sw-font">
<option value="system">системный (SF / Segoe / Roboto)</option>
<option value="onest">Onest</option>
<option value="inter">Inter</option>
<option value="manrope">Manrope</option>
<option value="golos">Golos Text</option>
<option value="plex">IBM Plex Sans</option>
</select></label>
<label>Моно <select id="sw-mono">
<option value="system">системный (SF Mono / Menlo)</option>
<option value="jetbrains">JetBrains Mono</option>
<option value="ubuntu">Ubuntu Sans Mono (как на сайте)</option>
</select></label>
<div class="cur" id="sw-cur"></div>
</div>
<script>
(() => {
  const root = document.documentElement, KEY = 'ym-prompt-variant';
  const t = document.getElementById('sw-theme'), f = document.getElementById('sw-font'), m = document.getElementById('sw-mono'), cur = document.getElementById('sw-cur'), sw = document.getElementById('sw');
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  const apply = () => {
    if (t.value) root.dataset.theme = t.value; else delete root.dataset.theme;
    root.dataset.font = f.value; root.dataset.mono = m.value;
    cur.textContent = 'theme=' + (t.value || 'auto') + ' font=' + f.value + ' mono=' + m.value;
    localStorage.setItem(KEY, JSON.stringify({ theme: t.value, font: f.value, mono: m.value, min: sw.classList.contains('min') }));
  };
  t.value = saved.theme ?? ''; f.value = saved.font || 'system'; m.value = saved.mono || 'system'; if (saved.min) sw.classList.add('min');
  t.onchange = f.onchange = m.onchange = apply; apply();
  document.getElementById('sw-min').onclick = () => { sw.classList.toggle('min'); document.getElementById('sw-min').textContent = sw.classList.contains('min') ? 'настройки' : 'свернуть'; apply(); };
  if (saved.min) document.getElementById('sw-min').textContent = 'настройки';
  const q = new URLSearchParams(location.search);
  if (q.has('theme') || q.has('font') || q.has('mono')) { if (q.has('theme')) t.value = q.get('theme'); if (q.has('font')) f.value = q.get('font'); if (q.has('mono')) m.value = q.get('mono'); apply(); }
})();
</script>`;
  const html = `${head('$ ymatuhin', fonts, css)}
<body>
<div class="wrap">
${headerHtml}
<main>
<section class="hero">
<h1>Юрий Матюхин<span>фронтендер обыкновенный</span></h1>
<p>Веду фронтенд в <a href="https://lifehacker.ru/">lifehacker.ru</a> и <a href="https://burninghut.ru">burninghut.ru</a>. Иногда нахожу что-то интересное, и мне хочется этим поделиться. Заметок о работе будет больше, но пишу и обо всём подряд. Живу в Брянской области.</p>
</section>
${sec('Актуальное', fresh.length, 'Заметки, которые не устарели: приёмы и подходы, которые работают до сих пор.', yearBlocks(fresh))}
${sec('Проекты', projects.length, 'Небольшие сервисы и игры, которые живут сами по себе.',
  `<ul class="projects">${projects.map((p) => `<li><a class="t" href="${p.link}">${esc(p.name)}</a><p>${esc(p.summary)}</p><a class="d" href="${p.link}">${domain(p.link)}</a></li>`).join('')}</ul>`)}
${sec('Архив', old.length, 'Обзоры, дайджесты и инструменты 2015–2017 годов. Оставлено как есть, на память.', yearBlocks(old))}
${sec('Теги', topTags.length, '',
  `<p class="tags-all">${topTags.map(([t, n]) => `<a class="${n >= 13 ? 'big' : ''}" href="/tag/${esc(t)}/">${esc(t)}<b>${n}</b></a>`).join('')}</p>`)}
</main>
${footerHtml}
</div>
${sw}
</body></html>`;
  fs.writeFileSync(path.join(dir, out, 'index.html'), html);

  /* ---- статья ---- */
  const postCss = `
.post{display:grid;grid-template-columns:var(--col) minmax(0,720px);gap:24px var(--gap);padding:72px 0 80px}
@media (max-width:900px){.post{grid-template-columns:1fr;gap:24px;padding:40px 0 56px}}
.post__meta{display:grid;gap:12px;align-content:start;position:sticky;top:24px;font:400 13px/1.6 var(--mono);color:var(--muted)}
.post__meta .back{color:var(--text)}
.post__meta .back:hover{color:var(--accent)}
.post__meta .tags{display:flex;flex-wrap:wrap;gap:4px 12px}
.post__meta .tags a{color:var(--faint)}
.post__meta .tags a:hover{color:var(--accent)}
@media (max-width:900px){.post__meta{position:static;grid-template-columns:auto 1fr;gap:8px 24px}}
.post__body h1{font:400 clamp(28px,3vw,40px)/1.2 var(--head);letter-spacing:-.01em;margin-bottom:28px;text-wrap:balance}
.post__body p{margin:0 0 1.1em;max-width:68ch}
.post__body h2{font:400 21px/1.3 var(--head);margin:2.2em 0 .8em}
.post__body h3{font:400 17px/1.3 var(--head);margin:1.8em 0 .6em}
.post__body a{color:var(--accent);text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--soft)}
.post__body a:hover{text-decoration-color:var(--accent)}
.post__body code{font:400 .88em/1.5 var(--mono);background:color-mix(in srgb,var(--text) 6%,transparent);padding:.1em .35em}
.post__body pre{margin:1.4em 0;padding:20px 24px;background:color-mix(in srgb,var(--text) 5%,transparent);overflow:auto;font:400 14px/1.6 var(--mono)}
.post__body pre code{background:none;padding:0;font:inherit}
.post__body img{margin:1.6em 0;border:1px solid var(--rule)}
.post__body ul,.post__body ol{margin:0 0 1.1em 1.2em;max-width:68ch}
.post__body li{margin-bottom:.3em}
.post__body blockquote{margin:1.4em 0;padding-left:20px;border-left:2px solid var(--soft);color:var(--muted)}
.post__foot{display:grid;grid-template-columns:var(--col) minmax(0,720px);gap:24px var(--gap);padding:40px 0 56px;border-top:1px solid var(--rule)}
@media (max-width:900px){.post__foot{grid-template-columns:1fr}}
.post__foot h2{align-self:start;font:400 15px/1.4 var(--head)}
.post__foot h2 .n{font:400 13px/1 var(--mono);color:var(--accent);margin-left:10px}
.related li{display:grid;grid-template-columns:56px 1fr;column-gap:16px;padding:8px 0;align-items:baseline;border-bottom:1px solid var(--rule)}
.related li:last-child{border-bottom:0}
.related time{font:400 13px/1.6 var(--mono);color:var(--muted)}
.related a{font-weight:500}
.related a:hover{color:var(--accent)}
.comments{border:1px dashed var(--rule);padding:32px;text-align:center;font:400 13px/1.6 var(--mono);color:var(--faint)}
`;
  const sp = samplePost();
  const postHtml = `${head(sp.meta.title, fonts, css + postCss)}
<body>
<div class="wrap">
${headerHtml}
<main>
<article class="post">
<aside class="post__meta">
<a class="back" href="./">← все заметки</a>
<time datetime="${sp.meta.y}-${pad(sp.meta.m)}-${pad(sp.meta.d)}">${sp.dateStr}</time>
<div class="tags">${sp.meta.tags.map((t) => `<a href="/tag/${t.toLowerCase()}/">${esc(label(t))}</a>`).join('')}</div>
<span>${sp.minutes} мин чтения</span>
</aside>
<div class="post__body">
<h1>${esc(sp.meta.title)}</h1>
${sp.bodyHtml}
</div>
</article>
<section class="post__foot">
<h2>Похожие<span class="n">${sp.related.length}</span></h2>
<ul class="related">${sp.related.map((p) => `<li><time>${pad(p.d)}.${pad(p.m)}.${String(p.y).slice(2)}</time><a href="${p.url}">${esc(p.title)}</a></li>`).join('')}</ul>
</section>
<section class="post__foot">
<h2>Комментарии</h2>
<div class="comments">здесь будет виджет комментариев</div>
</section>
</main>
${footerHtml}
</div>
${sw}
</body></html>`;
  fs.writeFileSync(path.join(dir, out, 'post.html'), postHtml);
};

buildLogoVariant({ out: 'home-4-logo', images: false });
buildLogoVariant({ out: 'home-5-images', images: true, theme: 'blue' });
buildPromptVariant({ out: 'home-6-prompt' });
console.log('built 6 variants,', posts.length, 'posts');

/* ---------------- вариант 7: реестр (доработанный home-4-logo) ---------------- */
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

const buildLedgerVariant = ({ out }) => {
  const css = featFix(`
:root,[data-theme=light]{--bg:#F5F7FA;--text:#0E1626;--muted:#5D6A80;--faint:#A7B0C0;--accent:#1F4BFF;--rule:#D8DEE8;--soft:rgba(31,75,255,.25)}
[data-theme=dark]{--bg:#0D1117;--text:#E6EDF3;--muted:#8B98A8;--faint:#4A5563;--accent:#6D8CFF;--rule:#222B36;--soft:rgba(109,140,255,.3)}
@media (prefers-color-scheme:dark){:root:not([data-theme]){--bg:#0D1117;--text:#E6EDF3;--muted:#8B98A8;--faint:#4A5563;--accent:#6D8CFF;--rule:#222B36;--soft:rgba(109,140,255,.3)}}
/* шрифты: стандартные стеки + веб-шрифты */
:root{
--sys:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",system-ui,sans-serif;
--sys-serif:Georgia,"Times New Roman",Times,serif;
--sys-mono:ui-monospace,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace;
--head:Unbounded,var(--sys);--hw:400;--h1w:200;--h1w2:200;
--body:Onest,var(--sys);--mono:"JetBrains Mono",var(--sys-mono);--bs:18px;--col:clamp(140px,13vw,300px);--gap:clamp(24px,3.2vw,64px);--yc:clamp(96px,8.5vw,150px);--dc:88px;--dg:12px;--yo:8px;--px:clamp(16px,4.5vw,180px);--pt:clamp(20px,2.2vh,36px);--pb:clamp(40px,6vh,96px);--hero-t:clamp(56px,11vh,168px);--hero-b:clamp(44px,9vh,140px);--sec-t:clamp(28px,4.5vh,72px);--sec-b:clamp(44px,7vh,116px);--row:clamp(16px,2.2vh,34px);--post-t:clamp(40px,7vh,104px);--post-b:clamp(48px,7vh,112px)}
[data-head=system]{--head:var(--sys);--hw:600;--h1w:300;--h1w2:300;--yo:6px}
[data-head=serif]{--head:var(--sys-serif);--hw:700;--h1w:400;--h1w2:400}
[data-font=system]{--body:var(--sys)}
[data-font=sys-serif]{--body:var(--sys-serif);--bs:18px}
[data-font=onest]{--body:Onest,var(--sys)}
[data-font=inter]{--body:Inter,var(--sys)}
[data-font=manrope]{--body:Manrope,var(--sys)}
[data-font=golos]{--body:"Golos Text",var(--sys)}
[data-font=plex]{--body:"IBM Plex Sans",var(--sys)}
[data-font=literata]{--body:Literata,var(--sys-serif);--bs:18px}
[data-mono=system]{--mono:var(--sys-mono)}
[data-mono=jetbrains]{--mono:"JetBrains Mono",var(--sys-mono)}
[data-mono=plex]{--mono:"IBM Plex Mono",var(--sys-mono)}
[data-mono=ubuntu]{--mono:"Ubuntu Sans Mono",var(--sys-mono)}
@font-face{font-family:"Monaspace Neon";src:url(../fonts/MonaspaceNeon.woff2) format("woff2");font-weight:200 800;font-stretch:100% 125%;font-display:swap}
@font-face{font-family:"Monaspace Argon";src:url(../fonts/MonaspaceArgon.woff2) format("woff2");font-weight:200 800;font-stretch:100% 125%;font-display:swap}
@font-face{font-family:"Monaspace Xenon";src:url(../fonts/MonaspaceXenon.woff2) format("woff2");font-weight:200 800;font-stretch:100% 125%;font-display:swap}
@font-face{font-family:"Monaspace Radon";src:url(../fonts/MonaspaceRadon.woff2) format("woff2");font-weight:200 800;font-stretch:100% 125%;font-display:swap}
@font-face{font-family:"Monaspace Krypton";src:url(../fonts/MonaspaceKrypton.woff2) format("woff2");font-weight:200 800;font-stretch:100% 125%;font-display:swap}
[data-mono=neon]{--mono:"Monaspace Neon",var(--sys-mono)}
[data-mono=argon]{--mono:"Monaspace Argon",var(--sys-mono)}
[data-mono=xenon]{--mono:"Monaspace Xenon",var(--sys-mono)}
[data-mono=radon]{--mono:"Monaspace Radon",var(--sys-mono)}
[data-mono=krypton]{--mono:"Monaspace Krypton",var(--sys-mono)}
[data-font=mono-neon]{--body:"Monaspace Neon",var(--sys-mono);--bs:17px}
[data-font=mono-argon]{--body:"Monaspace Argon",var(--sys-mono);--bs:17px}
[data-font=mono-xenon]{--body:"Monaspace Xenon",var(--sys-mono);--bs:17px}
:root{--mff:normal;--bff:normal}
[data-mono=neon],[data-mono=argon],[data-mono=xenon],[data-mono=radon],[data-mono=krypton]{--mff:"calt","liga","ss01","ss02","ss03","ss04","ss05","ss06","ss07","ss08","ss09"}
[data-font=mono-neon],[data-font=mono-argon],[data-font=mono-xenon]{--bff:"calt","liga","ss01","ss02","ss03","ss04","ss05","ss06","ss07","ss08","ss09"}
html{background:var(--bg);color:var(--text);font:400 var(--bs)/1.6 var(--body);font-feature-settings:var(--bff);-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.wrap{padding:var(--pt) var(--px) var(--pb);margin:0 auto;max-width:var(--max,none)}
[data-max="1440"]{--max:1440px}[data-max="1600"]{--max:1600px}[data-max="1760"]{--max:1760px}[data-max="1920"]{--max:1920px}
/* шапка */
header{display:flex;align-items:center;justify-content:space-between;gap:32px;height:44px;border-bottom:1px solid var(--rule)}
.logo{display:inline-flex;align-items:baseline;gap:.5em;font:500 16px/1 var(--mono);color:var(--text);white-space:nowrap}
.logo .a{color:var(--accent);font-weight:700}
.logo:hover{color:var(--accent)}
header .links{display:flex;gap:20px;font:400 13px/1 var(--mono);color:var(--muted)}
@media (max-width:820px){header{height:auto;flex-wrap:wrap;gap:10px 20px;padding:10px 0}header .links{flex-wrap:wrap;gap:8px 16px;font-size:12px}}
header .links a:hover{color:var(--accent)}
/* хиро */
.hero{display:grid;grid-template-columns:1fr 1fr;gap:var(--gap);padding:var(--hero-t) 0 var(--hero-b);align-items:end}
.hero h1{font:var(--h1w) clamp(32px,4.4vw,60px)/1.08 var(--head);letter-spacing:0;text-transform:uppercase}
.hero h1 span{display:block;font-weight:var(--h1w2);color:var(--accent)}
.hero .lede{display:none;font-size:20px;line-height:1.55;max-width:33em}
.hero .lede a{border-bottom:1px solid var(--soft)}
.hero .lede a:hover{color:var(--accent);border-color:var(--accent)}
[data-copy=a] .lede-a,[data-copy=b] .lede-b,[data-copy=c] .lede-c{display:block}
@media (max-width:900px){.hero{grid-template-columns:1fr;gap:24px;padding:56px 0 44px}
.wrap{padding-top:24px}}
/* секции */
.sec{display:grid;grid-template-columns:var(--col) 1fr;gap:16px var(--gap);padding:var(--sec-t) 0 var(--sec-b);border-top:1px solid var(--rule)}
.sec>h2{align-self:start;position:sticky;top:24px;display:grid;gap:8px;font:var(--hw) 15px/1.4 var(--head);letter-spacing:0}
.sec>h2 .n{font:400 13px/1 var(--mono);color:var(--accent);margin-left:10px}
.sec>h2 small{font:400 14px/1.5 var(--body);color:var(--muted);max-width:22em;text-wrap:balance}
@media (max-width:900px){.sec{grid-template-columns:1fr;gap:14px;padding:32px 0 48px}.sec>h2{position:static}}
/* заметки: год в левом поле, список в две колонки */
.year{display:grid;grid-template-columns:var(--yc) minmax(0,1fr);gap:12px var(--gap);align-items:start;padding:var(--row) 0;border-top:1px solid var(--rule)}
.year:first-child{border-top:0;padding-top:0}
/* --yo: сдвиг года, чтобы верх цифр совпал с верхом первой строки списка */
.year h3{font:var(--h1w2) 40px/1 var(--head);color:var(--faint);font-variant-numeric:tabular-nums;letter-spacing:0;margin-top:var(--yo)}
.year h3.hot{color:var(--accent)}
.list{columns:2 560px;column-gap:var(--gap)}
.list li{break-inside:avoid;display:grid;grid-template-columns:var(--dc) minmax(0,1fr);column-gap:var(--dg);align-items:baseline;padding:6px 0}
.list time{font:400 14px/1.6 var(--body);color:var(--muted);text-align:right}
.list .t{font-weight:500}
.list .t:hover{color:var(--accent)}
.badge{font:400 11px/1 var(--mono);padding:4px 6px 3px;margin-left:8px;white-space:nowrap;vertical-align:1px;border:1px solid var(--accent);color:var(--accent)}
.badge.fill{background:var(--accent);border-color:var(--accent);color:var(--bg)}
/* теги — атомарный inline-flex: не влезли в строку — переносятся вместе, без висячего тега с отступом */
.list .tags{display:inline-flex;flex-wrap:wrap;gap:0 10px;margin-left:10px;font:400 12px/1.6 var(--mono);color:var(--faint)}
.list .tags a:hover{color:var(--accent)}
@media (max-width:900px){.year{grid-template-columns:1fr;gap:6px}.year h3{font-size:30px;margin-top:0}}
@media (max-width:560px){.list li{grid-template-columns:1fr;gap:2px;padding:8px 0}.list time{text-align:left}}
/* архив: варианты подачи, переключаются в панели */
.arch-note{font-size:15px;line-height:1.55;color:var(--muted);max-width:46em}
.arch-note a{color:var(--text);border-bottom:1px solid var(--soft)}
.arch-note a:hover{color:var(--accent);border-color:var(--accent)}
.arch-f{margin-top:.7em}
.arch-f a{color:var(--text);border-bottom:1px solid var(--soft);white-space:nowrap}
.arch-f a:hover{color:var(--accent);border-color:var(--accent)}
.arch-b .t:hover{color:var(--accent)}
.more{display:grid;grid-template-columns:var(--yc) minmax(0,1fr);gap:12px var(--gap);padding-top:20px;border-top:1px solid var(--rule);font:400 14px/1.5 var(--body);color:var(--muted)}
.more a{color:var(--text);border-bottom:1px solid var(--soft)}
.more a:hover{color:var(--accent);border-color:var(--accent)}
.arch-c{border-top:0;padding-top:6px}
.arch-d{font:400 14px/1.5 var(--body);color:var(--muted);border-bottom:1px solid var(--soft)}
.arch-d:hover{color:var(--accent);border-color:var(--accent)}
.arch{display:none}
[data-arch=e] .arch-e,[data-arch=c] .arch-c{display:grid}
[data-arch=f] .arch-f{display:block}
[data-arch=g] .arch-g,[data-arch=d] .arch-d{display:inline-block}
@media (max-width:900px){.more{grid-template-columns:1fr}}
/* проекты */
.projects{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:40px 32px}
.projects li{display:grid;gap:8px;grid-template-rows:auto auto 1fr auto;align-content:start}
.projects .i{font:400 12px/1 var(--mono);color:var(--accent)}
.projects .t{font:var(--hw) 17px/1.3 var(--head)}
.projects li:hover .t{color:var(--accent)}
.projects p{font-size:14.5px;line-height:1.5;color:var(--muted)}
.projects .d{font:400 12px/1.6 var(--mono);color:var(--faint);margin-top:8px;overflow-wrap:anywhere}
.projects .d:hover{color:var(--accent)}
/* теги */
.tags-all{display:flex;flex-wrap:wrap;gap:8px}
.tags-all a{font:400 13px/1 var(--mono);padding:9px 12px;border:1px solid var(--rule);color:var(--muted)}
.tags-all a b{font-weight:400;color:var(--accent);margin-left:8px}
.tags-all a:hover{border-color:var(--accent);color:var(--accent)}
/* подвал */
footer{padding-top:18px;border-top:1px solid var(--rule);display:flex;align-items:center;gap:32px;font:400 13px/1 var(--mono);color:var(--muted)}
footer .end{display:inline-flex;align-items:center;gap:.5em;color:var(--text);font-weight:500}
footer .end .a{color:var(--accent);font-weight:700}
footer .end .c{width:.55em;height:1em;background:var(--accent);animation:blink 1.1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){footer .end .c{animation:none;opacity:.6}}
footer .copy{margin-left:auto}
footer a:hover{color:var(--accent)}
@media (max-width:600px){footer{flex-wrap:wrap;gap:12px 24px}}
/* переключатель */
.sw{position:fixed;right:16px;bottom:16px;z-index:9;background:var(--bg);color:var(--text);border:1px solid var(--text);padding:12px 14px;font:400 13px/1.5 var(--sys);display:grid;gap:8px;max-width:340px;box-shadow:0 8px 30px rgba(0,0,0,.12)}
.sw label{display:grid;grid-template-columns:74px 1fr;align-items:center;gap:8px}
.sw select{font:inherit;color:inherit;background:var(--bg);border:1px solid var(--rule);padding:4px 6px;min-width:0}
.sw .cur{color:var(--muted);font-family:var(--sys-mono);font-size:11px}
.sw button{font:inherit;background:none;border:0;color:var(--muted);cursor:pointer;text-align:right;padding:0}
.sw.min label,.sw.min .cur{display:none}
`, [['var(--mono)', '--mff'], ['var(--body)', '--bff']]);
  const fonts = 'family=Unbounded:wght@200;300;400;500;700&family=Onest:wght@400;500&family=Inter:wght@400;500&family=Manrope:wght@400;500&family=Golos+Text:wght@400;500&family=IBM+Plex+Sans:wght@400;500&family=Literata:opsz,wght@7..72,400;7..72,500&family=JetBrains+Mono:wght@400;500;700&family=IBM+Plex+Mono:wght@400;500;700&family=Ubuntu+Sans+Mono:wght@400;500;700';
  const actual = new Set([
    'session-storage-use-cases', 'claude-ai-easier-to-sign-up', 'pingometr-swiftbar',
    'contenteditable-placeholder', 'how-to-name-variables', 'smooth-native-scroll', 'text-decoration-skip', 'git-default-editor',
    'detect-page-lang-in-css', 'remove-duplicates-from-array', 'logs-in-javascript', 'lifehack-phone-number',
    'styling-broken-images-user-care-or-not', 'detect-adblock', 'scalable-pixel-art', 'fira-code-font',
    'font-display', 'html5-link-prefetch', 'favicons', 'partisan-refactoring', '11grade', 'margin-align-right',
    'restful_api_for_frontender', 'good_dev_habits', 'height_transition_css', 'font_smoothing_for_the_developer_and_user_on_mac_os',
    'rem_vs_em', 'better_box_sizing', 'typograf', 'auto_generate_gitignore',
  ]);
  // «Решатель замков» показываем последним, остальные — в порядке из featuredProjects.json
  const gothic = projects.findIndex((p) => /Gothic/i.test(p.name));
  const projectList = gothic < 0 ? projects : [...projects.slice(0, gothic), ...projects.slice(gothic + 1), projects[gothic]];
  const slugOf = (p) => p.url.replace('/posts/', '').replace(/\/$/, '');
  // бэйджи: чем выделяем отдельные заметки в списке
  const picked = { 'how-to-name-variables': 'выбор автора', 'better_box_sizing': 'классика', 'font-display': 'популярное' };
  const badge = (p) => p.y === year ? '<span class="badge fill">новое</span>'
    : picked[slugOf(p)] ? `<span class="badge">${picked[slugOf(p)]}</span>` : '';
  const fresh = posts.filter((p) => actual.has(slugOf(p))), old = posts.filter((p) => !actual.has(slugOf(p)));
  const oldYears = [...new Set(old.map((p) => p.y))].sort();
  const plural = (n, one, few, many) => { const m10 = n % 10, m100 = n % 100; if (m10 === 1 && m100 !== 11) return one; if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few; return many; };
  const dateRu = (p) => `${p.d} ${monthsGen[p.m - 1]}`;
  const yearBlocks = (list) => [...new Set(list.map((p) => p.y))].map((y) => {
    const ps = list.filter((p) => p.y === y);
    return `<div class="year"><h3 class="${y >= year ? 'hot' : ''}">${y}</h3>
<ul class="list">${ps.map((p) => `<li><time datetime="${p.y}-${pad(p.m)}-${pad(p.d)}">${dateRu(p)}</time><span><a class="t" href="post-w.html">${esc(p.title)}</a>${badge(p)}<span class="tags">${tagsOf(p, '<wbr>', 2)}</span></span></li>`).join('')}</ul></div>`;
  }).join('');
  const oldN = `${old.length} ${plural(old.length, 'заметка', 'заметки', 'заметок')}`;
  const oldSpan = `${oldYears[0]}–${oldYears[oldYears.length - 1]}`;
  const archBlocks = `<p class="more arch arch-c"><span></span><span>Архив: <a href="/archive/">${oldN} ${oldSpan}</a></span></p>`;
  const archAside = `<a class="arch arch-d" href="/archive/">Архив: ${oldN} ${oldSpan}</a>`;
  const archPhrase = `<span class="arch arch-f">Остальные <a href="/archive/">${old.length} — в архиве</a>.</span>`;
  const archSection = () => sec('Архив', old.length, '',
    `<p class="arch-note">Обзоры, дайджесты и инструменты ${oldSpan} годов: писал их для себя и коллег, сейчас это скорее срез времени. <a href="/archive/">Открыть архив</a></p>`, '', 'arch arch-e');
  const sec = (title, n, sub, body, aside = '', cls = '') => `<section class="sec ${cls}"><h2><span>${title}${n ? `<span class="n">${n}</span>` : ''}</span>${sub ? `<small>${sub}</small>` : ''}${aside}</h2><div>${body}</div></section>`;
  const logoHtml = `<a class="logo" href="/"><span class="a">$</span>ymatuhin</a>`;
  const headerHtml = `<header>
${logoHtml}
<nav class="links"><a href="https://github.com/ymatuhin">github.com/ymatuhin</a><a href="https://t.me/ymatuhin">t.me/ymatuhin</a><a class="arch arch-g" href="/archive/">архив</a><a href="mailto:ym@ymatuhin.ru">ym@ymatuhin.ru</a><a href="/feed.xml">feed.xml</a></nav>
</header>`;
  // футер: только промпт-курсор
  const footerHtml = `<footer><span class="end"><span class="a">$</span><span class="c"></span></span></footer>`;
  const lh = '<a href="https://lifehacker.ru/">lifehacker.ru</a>', bh = '<a href="https://burninghut.ru">burninghut.ru</a>';
  const heroCopy = `
<p class="lede lede-a">Веду фронтенд в ${lh} и ${bh}. Здесь складываю заметки: приёмы, которые пригодились в работе, и грабли, на которые уже наступил. Пишу с 2013 года, живу в Брянской области.</p>
<p class="lede lede-b">Фронтенд-лид в ${lh} и ${bh}. Здесь ${posts.length} ${plural(posts.length, 'заметка', 'заметки', 'заметок')} с 2013 года — про CSS, JavaScript и инструменты, которыми пользуюсь каждый день. Живу в Брянской области.</p>
<p class="lede lede-c">Днём чиню фронтенд в ${lh} и ${bh}, вечером записываю сюда то, что не хочется забыть: короткие заметки про веб и всё, что рядом. Живу в Брянской области.</p>`;
  const swHtml = (extra = '') => `<div class="sw" id="sw">
<button id="sw-min" title="свернуть">свернуть</button>
${extra}
<label>Палитра <select id="sw-theme">
<option value="">авто (по системе)</option>
<option value="light">светлая</option>
<option value="dark">тёмная</option>
</select></label>
<label>Текст <select id="sw-font">
<option value="system">системный (SF / Segoe / Roboto)</option>
<option value="sys-serif">системный с засечками (Georgia)</option>
<option value="onest">Onest</option>
<option value="inter">Inter</option>
<option value="manrope">Manrope</option>
<option value="golos">Golos Text</option>
<option value="plex">IBM Plex Sans</option>
<option value="literata">Literata</option>
<option value="mono-neon">Monaspace Neon (моно)</option>
<option value="mono-argon">Monaspace Argon (моно)</option>
<option value="mono-xenon">Monaspace Xenon (моно)</option>
</select></label>
<label>Заголовки <select id="sw-head">
<option value="unbounded">Unbounded</option>
<option value="system">системный (SF / Segoe / Roboto)</option>
<option value="serif">системный с засечками (Georgia)</option>
</select></label>
<label>Моно <select id="sw-mono">
<option value="system">системный (SF Mono / Menlo)</option>
<option value="jetbrains">JetBrains Mono</option>
<option value="plex">IBM Plex Mono</option>
<option value="ubuntu">Ubuntu Sans Mono (как на сайте)</option>
<option value="neon">Monaspace Neon</option>
<option value="argon">Monaspace Argon</option>
<option value="xenon">Monaspace Xenon</option>
<option value="radon">Monaspace Radon</option>
<option value="krypton">Monaspace Krypton</option>
</select></label>
<label>Архив <select id="sw-arch">
<option value="f">фразой в описании секции</option>
<option value="e">отдельной секцией «Архив 62»</option>
<option value="g">ссылкой в шапке сайта</option>
<option value="d">ссылкой под описанием секции</option>
<option value="c">тихой припиской снизу</option>
</select></label>
<label>Ширина <select id="sw-max">
<option value="">без ограничения</option>
<option value="1440">до 1440px</option>
<option value="1600">до 1600px</option>
<option value="1760">до 1760px</option>
<option value="1920">до 1920px</option>
</select></label>
<label>Хиро <select id="sw-copy">
<option value="a">заметки и грабли</option>
<option value="b">с цифрами</option>
<option value="c">днём чиню, вечером пишу</option>
</select></label>
<div class="cur" id="sw-cur"></div>
</div>
<script>
(() => {
  const root = document.documentElement, KEY = 'ym-ledger-variant';
  const el = (id) => document.getElementById(id);
  const t = el('sw-theme'), f = el('sw-font'), h = el('sw-head'), m = el('sw-mono'), c = el('sw-copy'), ar = el('sw-arch'), mx = el('sw-max'), cur = el('sw-cur'), sw = el('sw');
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  const apply = () => {
    if (t.value) root.dataset.theme = t.value; else delete root.dataset.theme;
    root.dataset.font = f.value; root.dataset.head = h.value; root.dataset.mono = m.value; root.dataset.copy = c.value; root.dataset.arch = ar.value; if (mx.value) root.dataset.max = mx.value; else delete root.dataset.max;
    cur.textContent = 'theme=' + (t.value || 'auto') + ' font=' + f.value + ' head=' + h.value + ' mono=' + m.value + (mx.value ? ' max=' + mx.value : '');
    localStorage.setItem(KEY, JSON.stringify({ theme: t.value, font: f.value, head: h.value, mono: m.value, copy: c.value, arch: ar.value, max: mx.value, min: sw.classList.contains('min') }));
  };
  t.value = saved.theme ?? ''; f.value = saved.font || 'system'; h.value = saved.head || 'unbounded'; m.value = saved.mono || 'system'; c.value = saved.copy || 'a'; ar.value = saved.arch || 'f'; mx.value = saved.max || '';
  if (saved.min) sw.classList.add('min');
  t.onchange = f.onchange = h.onchange = m.onchange = c.onchange = ar.onchange = mx.onchange = apply; apply();
  el('sw-min').onclick = () => { sw.classList.toggle('min'); el('sw-min').textContent = sw.classList.contains('min') ? 'настройки' : 'свернуть'; apply(); };
  if (saved.min) el('sw-min').textContent = 'настройки';
  const q = new URLSearchParams(location.search);
  for (const [k, node] of [['theme', t], ['font', f], ['head', h], ['mono', m], ['copy', c], ['arch', ar], ['max', mx]]) if (q.has(k)) node.value = q.get(k);
  if ([...q.keys()].length) apply();
  const pv = el('sw-post');
  if (pv) { pv.value = location.pathname.split('/').pop() || 'post.html'; pv.onchange = () => { location.href = pv.value + location.search; }; }
})();
</script>`;
  const sw = swHtml();
  const html = `${head('Юрий Матюхин', fonts, css)}
<body>
<div class="wrap">
${headerHtml}
<main>
<section class="hero">
<h1>Юрий<br>Матюхин<span>фронтендер<br>обыкновенный</span></h1>
<div>${heroCopy}</div>
</section>
${sec('Заметки', 0, `Те, что не устарели: приёмы и подходы, которые работают до сих пор.${archPhrase}`,
  yearBlocks(fresh) + archBlocks, archAside)}
${archSection()}
${sec('Проекты', 0, 'Небольшие сервисы и игры, которые живут сами по себе.',
  `<ul class="projects">${projectList.map((p, i) => `<li><span class="i">${pad(i + 1)}</span><a class="t" href="${p.link}">${esc(p.name)}</a><p>${esc(p.summary)}</p><a class="d" href="${p.link}">${domain(p.link)}</a></li>`).join('')}</ul>`)}
${sec('Теги', 0, '', `<p class="tags-all">${topTags.map(([t, n]) => `<a href="/tag/${esc(t)}/">${esc(t)}<b>${n}</b></a>`).join('')}</p>`)}
</main>
${footerHtml}
</div>
${sw}
</body></html>`;
  fs.writeFileSync(path.join(dir, out, 'index.html'), html);

  /* ---- статья ---- */
  const postCss = `
/* пост: слева служебная колонка, справа текст */
.post{display:grid;grid-template-columns:var(--col) minmax(0,1040px);gap:24px var(--gap);padding:var(--post-t) 0 var(--post-b)}
.post__body{min-width:0}
.post__meta{align-content:start;position:sticky;top:24px;font:400 12.5px/1.6 var(--mono);color:var(--muted)}
.post__meta>*+*{margin-top:14px;padding-top:14px;border-top:1px solid var(--rule)}
.post__meta .back{display:block;color:var(--text)}
.post__meta .back:hover{color:var(--accent)}
.post__meta .m{display:grid;gap:2px}
.post__meta .m time{color:var(--text)}
.post__meta .tags{display:grid;gap:2px;justify-items:start}
.post__meta .tags a{color:var(--faint)}
.post__meta .tags a:hover{color:var(--accent)}
@media (max-width:900px){.post{grid-template-columns:minmax(0,1fr);gap:20px;padding:32px 0 48px}
.post__meta{position:static;display:flex;flex-wrap:wrap;align-items:center;gap:6px 20px}
.post__meta>*+*{margin:0;padding:0;border:0}
.post__meta .m,.post__meta .tags{display:flex;flex-wrap:wrap;gap:6px 20px}}
/* текст */
.post__body h1{font:var(--hw) clamp(30px,3.2vw,44px)/1.14 var(--head);letter-spacing:-.01em;margin-bottom:22px;max-width:20ch;text-wrap:balance}
.post__body p{margin:0 0 1.15em;max-width:68ch}
.post__body>p:first-of-type{font-size:1.1em;line-height:1.55;margin-bottom:1.4em}
.post__body h2{font:var(--hw) clamp(20px,1.6vw,25px)/1.25 var(--head);margin:2.4em 0 .7em;max-width:24ch;text-wrap:balance}
.post__body h3{font:var(--hw) 18px/1.3 var(--head);margin:1.9em 0 .5em;max-width:28ch;text-wrap:balance}
.post__body a{color:var(--accent);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px;text-decoration-color:var(--soft)}
.post__body a:hover{text-decoration-color:var(--accent)}
.post__body strong{font-weight:600}
.post__body code{font:400 .85em/1.5 var(--mono);border:1px solid var(--rule);padding:.08em .3em}
.post__body pre{margin:1.6em 0;padding:18px 20px;border:1px solid var(--rule);background:color-mix(in srgb,var(--text) 4%,transparent);overflow:auto;font:400 13.5px/1.65 var(--mono)}
.post__body pre code{border:0;padding:0;background:none;font:inherit}
.post__body img,.post__body video,.post__body iframe{display:block;width:100%;height:auto;margin:1.8em 0;border:1px solid var(--rule)}
.post__body figure{margin:1.8em 0}
.post__body figure img{margin:0}
.post__body figcaption{margin-top:10px;font:400 13px/1.5 var(--mono);color:var(--faint)}
.post__body ul,.post__body ol{margin:0 0 1.15em;padding-left:1.3em;max-width:68ch}
.post__body li{margin-bottom:.35em}
.post__body li::marker{color:var(--faint)}
.post__body blockquote{margin:1.6em 0;padding:2px 0 2px 18px;border-left:2px solid var(--accent);color:var(--muted);max-width:64ch}
.post__body hr{border:0;border-top:1px solid var(--rule);margin:2.4em 0}
/* похожие и комментарии */
.post__foot{display:grid;grid-template-columns:var(--col) minmax(0,720px);gap:20px var(--gap);padding:clamp(28px,4vh,56px) 0 clamp(40px,6vh,84px);border-top:1px solid var(--rule)}
@media (max-width:900px){.post__foot{grid-template-columns:minmax(0,1fr)}}
.post__foot h2{align-self:start;font:var(--hw) 15px/1.4 var(--head)}
.post__foot h2 .n{font:400 13px/1 var(--mono);color:var(--accent);margin-left:10px}
/* «Похожие»: заголовок по базовой линии первой строки списка */
#related{align-items:baseline}#related h2{align-self:baseline}.related li:first-child{padding-top:0}
.related li{display:grid;grid-template-columns:136px minmax(0,1fr);column-gap:var(--dg);padding:7px 0;align-items:baseline}
.related time{font:400 14px/1.6 var(--body);color:var(--muted);text-align:right;white-space:nowrap}
.related a:hover{color:var(--accent)}
@media (max-width:560px){.related li{grid-template-columns:1fr;gap:2px}.related time{text-align:left}}
.comments{border:1px solid var(--rule);padding:26px 24px;font:400 13px/1.6 var(--mono);color:var(--faint)}
`;
  /* варианты вёрстки статьи; общее: «Похожие» и «Комментарии» в сетке секций, медиа шире текста */
  const variantCss = `
/* B: обложка над статьёй, на всю ширину страницы */
.post-b .cover{margin:clamp(20px,3vh,40px) 0 0}
.post-b .cover img{display:block;width:100%;height:auto;max-height:72vh;object-fit:cover;border:1px solid var(--rule)}
.post-b .post{padding-top:clamp(28px,4vh,56px)}
/* C: заголовок во всю ширину, как хиро; медиа наезжают на служебную колонку */
.post-c .post{grid-template-columns:var(--col) minmax(0,1040px);grid-template-areas:"h h" "m m" ". b";row-gap:0}
.post-c .post__head{grid-area:h;padding-bottom:clamp(20px,3vh,40px)}
.post-c .post__head h1{font:var(--h1w) clamp(28px,4.8vw,68px)/1.06 var(--head);text-transform:uppercase;max-width:18ch;text-wrap:balance}
.post-c .post__meta{grid-area:m;position:static;display:grid;grid-template-columns:var(--col) auto auto minmax(0,1fr);gap:8px var(--gap);align-items:baseline;padding:14px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);margin-bottom:clamp(36px,5vh,64px)}
.post-c .post__meta>*+*{margin:0;padding:0;border:0}
.post-c .post__meta .m{display:contents}
.post-c .post__meta .tags{display:flex;flex-wrap:wrap;gap:4px 16px;justify-content:end}
.post-c .post__body{grid-area:b}
.post-c .post__body>img,.post-c .post__body>video,.post-c .post__body>figure,.post-c .post__body>iframe{max-width:none;margin-left:calc(-1*(var(--col) + var(--gap)));width:calc(100% + var(--col) + var(--gap))}
@media (max-width:900px){.post-c .post{grid-template-columns:minmax(0,1fr);grid-template-areas:"h" "m" "b"}
.post-c .post__head{padding-bottom:12px}
.post-c .post__meta{display:flex;flex-wrap:wrap;gap:6px 20px}
.post-c .post__meta .m{display:flex;flex-wrap:wrap;gap:6px 20px}
.post-c .post__meta .tags{justify-content:start}
.post-c .post__body>img,.post-c .post__body>video,.post-c .post__body>figure,.post-c .post__body>iframe{margin-left:0;width:100%}}
/* D: одна колонка по центру, мета строкой под заголовком, медиа вылезают за колонку */
:root{--measure:660px;--wide:1100px}
.post-d .post{display:block;max-width:var(--measure);margin:0 auto}
.post-d .post__head h1{font:var(--hw) clamp(30px,3.2vw,44px)/1.14 var(--head);letter-spacing:-.01em;margin-bottom:18px;text-wrap:balance}
.post-d .post__meta{position:static;display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 20px;margin-bottom:clamp(28px,4vh,44px);padding-bottom:16px;border-bottom:1px solid var(--rule)}
.post-d .post__meta>*+*{margin:0;padding:0;border:0}
.post-d .post__meta .m{display:flex;flex-wrap:wrap;gap:6px 20px}
.post-d .post__meta .tags{display:flex;flex-wrap:wrap;gap:4px 14px;margin-left:auto}
.post-d .post__body p,.post-d .post__body ul,.post-d .post__body ol,.post-d .post__body blockquote{max-width:none}
.post-d .post__body>img,.post-d .post__body>video,.post-d .post__body>figure,.post-d .post__body>iframe{max-width:none;width:min(var(--wide),calc(100vw - 2*var(--px)));margin-left:50%;transform:translateX(-50%)}
.post-d .post__foot{max-width:var(--measure);margin:0 auto;grid-template-columns:minmax(0,1fr);gap:12px}
/* E: мета одной строкой-леджером, текст сдвинут вправо, медиа от края до края окна */
.post-e .post{display:block}
.post-e .post__meta{position:static;display:grid;grid-template-columns:var(--col) auto auto minmax(0,1fr);gap:8px var(--gap);align-items:baseline;padding:14px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);margin-bottom:clamp(40px,6vh,80px)}
.post-e .post__meta>*+*{margin:0;padding:0;border:0}
.post-e .post__meta .m{display:contents}
.post-e .post__meta .tags{display:flex;flex-wrap:wrap;gap:4px 16px;justify-content:end}
.post-e .post__body{margin-left:calc(var(--col) + var(--gap));max-width:1040px}
.post-e .post__body>img,.post-e .post__body>video,.post-e .post__body>figure,.post-e .post__body>iframe{max-width:none;margin-left:calc(-1*(var(--px) + var(--col) + var(--gap)));width:100vw;border-left:0;border-right:0}
.post-e .post__body figure img{width:100%;border-left:0;border-right:0}
.post-e .post__body figcaption{padding:0 var(--px)}
@media (max-width:900px){.post-e .post__meta{display:flex;flex-wrap:wrap;gap:6px 20px}
.post-e .post__meta .m{display:flex;flex-wrap:wrap;gap:6px 20px}
.post-e .post__meta .tags{justify-content:start}
.post-e .post__body{margin-left:0}
.post-e .post__body>img,.post-e .post__body>video,.post-e .post__body>figure,.post-e .post__body>iframe{margin-left:calc(-1*var(--px))}}
/* C6: как C, плюс счётчик блоков 01, 02… в пустой левой колонке */
.post-c6 .post__body{counter-reset:blk}
.post-c6 .post__body>*{position:relative}
/* line-height номера = строке абзаца (1.6rem), чтобы центры совпадали */
.post-c6 .post__body>:not(hr)::before{counter-increment:blk;content:counter(blk,decimal-leading-zero);position:absolute;left:calc(-1*(var(--col) + var(--gap)));top:0;font:400 12px/1.6rem var(--mono);color:var(--faint);font-variant-numeric:tabular-nums}
.post-c6 .post__body>:hover::before{color:var(--accent)}
/* у кода верхний margin pre схлопывается с обёрткой, поэтому отступ = только padding pre */
.post-c6 .post__body>.code::before{top:15px}
.post-c6 .post__body>figure{margin-left:0;width:100%}
.post-c6 .post__body>figure::before{top:0}
@media (max-width:900px){.post-c6 .post__body>*::before{display:none}}
/* W: заголовок и мета во всю ширину страницы (третья пустая колонка 1fr); на широких (≥1700px) шрифт и колонка текста растут с окном */
.post-w .post{grid-template-columns:var(--col) minmax(0,1040px) 1fr;grid-template-areas:"h h h" "m m m" ". b ."}
@media (max-width:900px){.post-w .post{grid-template-columns:minmax(0,1fr);grid-template-areas:"h" "m" "b"}}
@media (min-width:1700px){
.post-w{font-size:calc(var(--bs) + min(4px,(100vw - 1700px)*.005))}
.post-w .post{grid-template-columns:var(--col) minmax(0,54em) 1fr}
.post-w .post__head h1{font-size:clamp(34px,3.4vw,84px);max-width:22ch}
.post-w .post__body h1,.post-w .post__body h2,.post-w .post__body h3{font-size:1.45em}
.post-w .post__body p,.post-w .post__body ul,.post-w .post__body ol{max-width:66ch}
.post-w .post__body pre{font-size:.82em}
.post-w .post__foot{grid-template-columns:var(--col) minmax(0,54em)}
}
/* C2–C5: заголовок во всю ширину как в C, служебная колонка слева как сайдбар */
.post-side .post{grid-template-columns:var(--col) minmax(0,1040px);grid-template-areas:"h h" "m b";row-gap:0}
.post-side .post__head{grid-area:h;padding-bottom:clamp(20px,3vh,40px);margin-bottom:clamp(28px,4vh,48px);border-bottom:1px solid var(--rule)}
.post-side .post__head h1{font:var(--h1w) clamp(28px,4.8vw,68px)/1.06 var(--head);text-transform:uppercase;max-width:18ch;text-wrap:balance}
.post-side .post__meta{grid-area:m}
.post-side .post__body{grid-area:b}
.post-side .post__meta h4{font:400 11px/1 var(--mono);color:var(--faint);text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px}
.post-side .post__meta .m .badge{margin:4px 0 0;justify-self:start}
.post-side .post__meta .toc,.post-side .post__meta .share,.post-side .post__meta .src{display:grid;gap:3px;justify-items:start}
.post-side .post__meta .toc a,.post-side .post__meta .share a,.post-side .post__meta .src a{color:var(--muted)}
.post-side .post__meta .toc a:hover,.post-side .post__meta .share a:hover,.post-side .post__meta .src a:hover{color:var(--accent)}
.post-side .post__meta .toc .h3{padding-left:12px}
.post-side .post__meta .toc .n{color:var(--accent);margin-left:6px}
.post-side .post__meta .nb{display:grid;gap:10px}
.post-side .post__meta .nb a{display:grid;gap:2px;color:var(--faint)}
.post-side .post__meta .nb a b{font:400 13px/1.45 var(--body);color:var(--text)}
.post-side .post__meta .nb a:hover b{color:var(--accent)}
.post-side .post__meta .disc{color:var(--text)}
.post-side .post__meta .disc:hover{color:var(--accent)}
.post-c5 .post__meta{position:static}
@media (max-width:900px){.post-side .post{grid-template-columns:minmax(0,1fr);grid-template-areas:"h" "m" "b"}
.post-side .post__head{padding-bottom:12px;margin-bottom:16px}
.post-side .post__meta .x{display:none}}
`;
  const sp = samplePost();
  // якоря на h2/h3 — для оглавления в сайдбаре
  const heads = [];
  sp.bodyHtml = sp.bodyHtml.replace(/<(h[23])>([\s\S]*?)<\/\1>/g, (m, tag, txt) => { const id = `s${heads.length + 1}`; heads.push({ tag, id, txt: txt.replace(/<[^>]+>/g, '') }); return `<${tag} id="${id}">${txt}</${tag}>`; });
  const firstImg = (sp.bodyHtml.match(/<img[^>]*>/) || [''])[0];
  const bodyNoImg = sp.bodyHtml.replace(firstImg, '');
  const h1 = `<h1>${esc(sp.meta.title)}</h1>`;
  const meta = `<aside class="post__meta">
<a class="back" href="./">← все заметки</a>
<div class="m"><time datetime="${sp.meta.y}-${pad(sp.meta.m)}-${pad(sp.meta.d)}">${sp.meta.d} ${monthsGen[sp.meta.m - 1]} ${sp.meta.y}</time><span>${sp.minutes} мин чтения</span></div>
<div class="tags">${sp.meta.tags.map((t) => `<a href="/tag/${t.toLowerCase()}/">${esc(label(t))}</a>`).join('')}</div>
</aside>`;
  const body = (html) => `<div class="post__body">${html}</div>`;
  // блоки сайдбара для C2–C5
  const idx = posts.findIndex((p) => p.file === sp.meta.file), prev = posts[idx + 1], next = posts[idx - 1];
  const blk = (title, inner, cls = '') => `<div class="x"><h4>${title}</h4><div class="${cls}">${inner}</div></div>`;
  const metaM = `<div class="m"><time datetime="${sp.meta.y}-${pad(sp.meta.m)}-${pad(sp.meta.d)}">${sp.meta.d} ${monthsGen[sp.meta.m - 1]} ${sp.meta.y}</time><span>${sp.minutes} мин чтения</span>${badge(sp.meta)}</div>`;
  const metaTags = `<div class="tags">${sp.meta.tags.map((t) => `<a href="/tag/${t.toLowerCase()}/">${esc(label(t))}</a>`).join('')}</div>`;
  const toc = blk('На этой странице', heads.map((h) => `<a class="${h.tag}" href="#${h.id}">${esc(h.txt)}</a>`).join('')
    + `<a href="#related">Похожие<span class="n">${sp.related.length}</span></a><a href="#comments">Комментарии</a>`, 'toc');
  const nb = blk('Рядом', [prev && `<a href="${prev.url}"><span>← раньше, ${prev.d} ${monthsGen[prev.m - 1]} ${prev.y}</span><b>${esc(prev.title)}</b></a>`,
    next && `<a href="${next.url}"><span>позже →</span><b>${esc(next.title)}</b></a>`].filter(Boolean).join(''), 'nb');
  const share = blk('Поделиться', `<a href="https://t.me/share/url?url=https://ymatuhin.ru${sp.meta.url}">в телеграм</a><a href="#" data-copy>скопировать ссылку</a>`, 'share');
  const src = blk('Исходник', `<a href="https://github.com/ymatuhin/ymatuhin.ru/edit/master/src/posts/${sp.meta.file}">поправить на GitHub</a><a href="/feed.xml">rss заметок</a>`, 'src');
  const disc = `<a class="disc" href="#comments">обсудить ↓</a>`;
  const side = (...parts) => `<aside class="post__meta"><a class="back" href="./">← все заметки</a>${metaM}${metaTags}${parts.join('')}</aside>`;
  const sideArticle = (...parts) => `<article class="post"><div class="post__head">${h1}</div>${side(...parts)}${body(sp.bodyHtml)}</article>`;
  const postVariants = [
    { file: 'post.html', key: 'a', name: 'служебная колонка слева', html: `<article class="post">${meta}${body(h1 + sp.bodyHtml)}</article>` },
    { file: 'post-b.html', key: 'b', name: 'обложка сверху', html: `<figure class="cover">${firstImg}</figure><article class="post">${meta}${body(h1 + bodyNoImg)}</article>` },
    { file: 'post-c.html', key: 'c', name: 'заголовок во всю ширину', html: `<article class="post"><div class="post__head">${h1}</div>${meta}${body(sp.bodyHtml)}</article>` },
    { file: 'post-d.html', key: 'd', name: 'одна колонка по центру', html: `<article class="post"><div class="post__head">${h1}</div>${meta}${body(sp.bodyHtml)}</article>` },
    { file: 'post-e.html', key: 'e', name: 'мета строкой, медиа до краёв', html: `<article class="post">${meta}${body(h1 + sp.bodyHtml)}</article>` },
    { file: 'post-c6.html', key: 'c6', cls: 'post-c', name: 'как c, счётчик блоков 01, 02… слева', html: `<article class="post"><div class="post__head">${h1}</div>${meta}${body(sp.bodyHtml.replace(/<img[^>]*>/g, (m) => `<figure>${m}</figure>`).replace(/<pre[\s\S]*?<\/pre>/g, (m) => `<div class="code">${m}</div>`))}</article>` },
    { file: 'post-w.html', key: 'w', cls: 'post-c6 post-c', name: 'как c6, на широких шрифт и колонка растут', html: `<article class="post"><div class="post__head">${h1}</div>${meta}${body(sp.bodyHtml.replace(/<img[^>]*>/g, (m) => `<figure>${m}</figure>`).replace(/<pre[\s\S]*?<\/pre>/g, (m) => `<div class="code">${m}</div>`))}</article>` },
    { file: 'post-c2.html', key: 'c2', cls: 'post-side', name: 'как c, сайдбар: только мета', html: sideArticle(disc) },
    { file: 'post-c3.html', key: 'c3', cls: 'post-side', name: 'как c, сайдбар: оглавление + поделиться', html: sideArticle(toc, share) },
    { file: 'post-c4.html', key: 'c4', cls: 'post-side', name: 'как c, сайдбар: соседние заметки + исходник', html: sideArticle(nb, src) },
    { file: 'post-c5.html', key: 'c5', cls: 'post-side', name: 'как c, сайдбар: всё вместе', html: sideArticle(toc, nb, share, src) },
  ];
  const postSw = `<label>Статья <select id="sw-post">${postVariants.map((v) => `<option value="${v.file}">${v.key}: ${v.name}</option>`).join('')}</select></label>`;
  const foot = `<section class="post__foot" id="related">
<h2>Похожие</h2>
<ul class="related">${sp.related.map((p) => `<li><time datetime="${p.y}-${pad(p.m)}-${pad(p.d)}">${p.d} ${monthsGen[p.m - 1]} ${p.y}</time><a href="${p.url}">${esc(p.title)}</a></li>`).join('')}</ul>
</section>
<section class="post__foot" id="comments">
<h2>Комментарии</h2>
<div class="comments">здесь будет виджет комментариев</div>
</section>
<script>for (const a of document.querySelectorAll('[data-copy]')) a.onclick = (e) => { e.preventDefault(); navigator.clipboard.writeText(location.href); a.textContent = 'скопировано'; };</script>`;
  for (const v of postVariants) {
    const postHtml = `${head(sp.meta.title, fonts, css + postCss + variantCss)}
<body class="post-${v.key} ${v.cls || ''}">
<div class="wrap">
${headerHtml}
<main>
${v.html}
${foot}
</main>
${footerHtml}
</div>
${swHtml(postSw)}
</body></html>`;
    fs.writeFileSync(path.join(dir, out, v.file), postHtml);
  }
};

buildLedgerVariant({ out: 'home-7-ledger' });
