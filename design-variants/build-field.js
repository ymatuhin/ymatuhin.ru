// home-11-field — «Поле»: светлая бумага, Piazzolla, одно тёмно-зелёное поле сверху,
// в которое встроены шапка и курсивный заголовок. На странице заметки поле сжимается до полосы.
// Сборка: node design-variants/build-field.js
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
const dateRu = (p) => `${p.d} ${monthsGen[p.m - 1]} ${p.y}`;
const plural = (n, one, few, many) => { const m10 = n % 10, m100 = n % 100; if (m10 === 1 && m100 !== 11) return one; if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few; return many; };
const notes = (n) => `${n} ${plural(n, 'заметка', 'заметки', 'заметок')}`;
const domain = (l) => l.replace(/^https?:\/\//, '').replace(/\/$/, '');
const year = new Date().getFullYear();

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
const tagLinks = (p, n = 2) => (p.tags.length > 1 ? p.tags.filter((t) => t !== 'development') : p.tags).slice(0, n).map((t) => `<a href="/tag/${t.toLowerCase()}/">${esc(label(t))}</a>`).join(', ');
const gothic = projects.findIndex((p) => /Gothic/i.test(p.name));
const projectList = gothic < 0 ? projects : [...projects.slice(0, gothic), ...projects.slice(gothic + 1), projects[gothic]];

const nav = [['Заметки', '/posts/'], ['Проекты', '/projects/'], ['Обо мне', '/about/'], ['RSS', '/feed.xml']];
const contacts = [
  ['github.com/ymatuhin', 'https://github.com/ymatuhin'],
  ['t.me/ymatuhin', 'https://t.me/ymatuhin'],
  ['ym@ymatuhin.ru', 'mailto:ym@ymatuhin.ru'],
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
  const cur = new Set(meta.tags);
  const related = posts
    .filter((p) => p.file !== meta.file)
    .map((p) => ({ p, s: p.tags.filter((t) => cur.has(t)).length }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || b.p.file.localeCompare(a.p.file))
    .slice(0, 4)
    .map((x) => x.p);
  const idx = posts.findIndex((p) => p.file === meta.file);
  return { meta, bodyHtml, related, prev: posts[idx + 1], next: posts[idx - 1], minutes: Math.max(1, Math.round(body.split(/\s+/).length / 180)) };
};
const sp = samplePost();

const fonts = 'family=Piazzolla:ital,opsz,wght@0,8..30,300..700;1,8..30,300..700&family=Ubuntu+Sans+Mono:wght@400;500';

const css = `
:root{
  --bg:#F1F0EA;--text:#1C211D;--muted:#6A7068;--faint:#B5B9B0;--rule:#D2D4CB;--code:#E6E6DE;
  --field:#24492F;--field-text:#F1EFE4;--field-muted:#A7C0AD;--field-rule:#3C6248;
  --accent:#2C6C3E;
  --serif:"Piazzolla",Georgia,"Times New Roman",serif;--mono:"Ubuntu Sans Mono",ui-monospace,Menlo,monospace;
}
@media (prefers-color-scheme:dark){:root{
  --bg:#151815;--text:#E4E2D9;--muted:#8D928B;--faint:#43483F;--rule:#2B2F2B;--code:#1D211E;
  --field:#1D3A27;--field-text:#F1EFE4;--field-muted:#9EB8A4;--field-rule:#2F5039;
  --accent:#8FC79C;
}}
html{background:var(--bg);color:var(--text);font:400 19px/1.55 var(--serif);font-optical-sizing:auto;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
a:focus-visible,button:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:2px}
.wrap{max-width:1360px;margin:0 auto;padding-left:clamp(20px,4vw,64px);padding-right:clamp(20px,4vw,64px)}

/* поле */
.field{background:var(--field);color:var(--field-text)}
.top{display:flex;justify-content:space-between;align-items:baseline;gap:24px;flex-wrap:wrap;padding-top:22px;padding-bottom:22px;font-size:17px}
.top .name{font-weight:500}
.top nav{display:flex;gap:24px;flex-wrap:wrap}
.top a:hover{text-decoration:underline;text-underline-offset:.25em;text-decoration-thickness:1px}
.hero{padding-top:clamp(56px,11vh,132px);padding-bottom:clamp(48px,9vh,104px);display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:24px;row-gap:36px}
.hero h1{grid-column:1/-1;font-style:italic;font-weight:400;font-size:clamp(42px,6.6vw,108px);line-height:1;letter-spacing:-.015em;text-wrap:balance}
.nb{white-space:nowrap}
.hero h1 a{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.09em;text-decoration-color:var(--field-muted)}
.hero h1 a:hover{text-decoration-color:currentColor}
.hero p{grid-column:1/-1;font-size:clamp(19px,1.6vw,23px);line-height:1.45;max-width:34em;color:var(--field-text)}
.hero p span{color:var(--field-muted)}
@media (min-width:900px){.hero p{grid-column:1/8}}
@media (min-width:1300px){.hero p{grid-column:1/7}}

/* секции */
.sec{padding:clamp(40px,7vh,80px) 0 0}
.sec:last-of-type{padding-bottom:clamp(48px,8vh,96px)}
.sec>h2{display:flex;justify-content:space-between;align-items:baseline;gap:20px;flex-wrap:wrap;font-size:17px;font-weight:500;padding-bottom:12px;border-bottom:1px solid var(--text)}
.sec>h2 a{color:var(--muted)}
.sec>h2 a:hover{color:var(--accent)}
.sec>h2 span{font-weight:400;color:var(--muted)}

/* список заметок в две колонки */
.notes{columns:1;column-gap:64px;padding-top:6px}
@media (min-width:760px){.notes{columns:2}}
.notes li{break-inside:avoid;padding:16px 0;border-bottom:1px solid var(--rule)}
.notes .t{font-size:22px;line-height:1.25;font-weight:500;letter-spacing:-.005em;text-wrap:pretty}
.notes .t:hover{color:var(--accent)}
.notes .m{display:block;margin-top:5px;font-size:16px;color:var(--muted);font-variant-numeric:tabular-nums}
.notes .m a:hover{color:var(--accent)}
.more{padding-top:22px;font-size:17px;color:var(--muted)}
.more a{color:var(--text);text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:1px;text-decoration-color:var(--faint)}
.more a:hover{color:var(--accent);text-decoration-color:currentColor}

/* проекты */
.projects li{display:grid;grid-template-columns:minmax(0,1fr);gap:4px 40px;padding:18px 0;border-bottom:1px solid var(--rule)}
@media (min-width:860px){.projects li{grid-template-columns:minmax(0,5fr) minmax(0,6fr) minmax(0,3fr);align-items:baseline}}
.projects .t{font-size:22px;line-height:1.25;font-weight:500;letter-spacing:-.005em}
.projects .t:hover{color:var(--accent)}
.projects p{font-size:17px;line-height:1.45;color:var(--muted)}
.projects .d{font-size:16px;color:var(--muted)}
@media (min-width:860px){.projects .d{text-align:right}}
.projects .d:hover{color:var(--accent)}

/* подвал */
footer .wrap{border-top:1px solid var(--text);padding-top:26px;padding-bottom:44px;display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap;font-size:16px;color:var(--muted)}
footer nav{display:flex;gap:22px;flex-wrap:wrap}
footer a:hover{color:var(--accent)}

/* страница заметки */
.post{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:24px;padding:clamp(40px,7vh,88px) 0 clamp(48px,8vh,96px)}
.post>*{grid-column:1/-1}
@media (min-width:1000px){.post>*{grid-column:2/11}}
@media (min-width:1400px){.post>*{grid-column:2/10}}
.post header{margin-bottom:clamp(32px,5vh,56px)}
.post h1{font-size:clamp(36px,4.8vw,72px);line-height:1.02;font-weight:500;letter-spacing:-.02em;text-wrap:balance;max-width:16em}
.post .meta{margin-top:22px;font-size:17px;color:var(--muted);font-variant-numeric:tabular-nums}
.post .meta a{color:var(--text)}
.post .meta a:hover{color:var(--accent)}
.body{max-width:37em}
.body>*+*{margin-top:1.15em}
.body p:first-child{font-size:1.1em;line-height:1.5}
.body h2,.body h3{margin-top:1.9em;line-height:1.2;font-weight:500;letter-spacing:-.01em;text-wrap:balance}
.body h2{font-size:1.55em}
.body h3{font-size:1.25em}
.body h2+*,.body h3+*{margin-top:.7em}
.body pre{overflow:auto;padding:22px 26px;line-height:1.5;font-size:15.5px;background:var(--code);-webkit-text-size-adjust:none;max-width:none}
.body code{font-family:var(--mono);font-size:.86em}
.body pre code{font-size:inherit}
.body :not(pre)>code{padding:.08em .35em;background:var(--code);border-radius:2px}
.body ul,.body ol{padding-left:1.4em}
.body ul{list-style:disc}
.body ol{list-style:decimal}
.body li+li{margin-top:.35em}
.body blockquote{padding-left:1.2em;border-left:2px solid var(--field);color:var(--muted)}
.body img{margin:2em 0;width:100%;background:var(--code)}
.body p a,.body li a{text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:1px;text-decoration-color:var(--faint)}
.body p a:hover,.body li a:hover{color:var(--accent);text-decoration-color:currentColor}
.rel{margin-top:clamp(48px,8vh,88px);padding-top:18px;border-top:1px solid var(--text)}
.rel h2{font-size:17px;font-weight:500;margin-bottom:6px}
.rel .notes{columns:1}
@media (min-width:760px){.rel .notes{columns:2}}
.turn{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:clamp(36px,6vh,56px);padding-top:22px;border-top:1px solid var(--rule);font-size:17px}
.turn span{display:block;color:var(--muted);font-size:16px;margin-bottom:4px}
.turn a{display:block;font-weight:500;font-size:19px;line-height:1.3}
.turn a:hover{color:var(--accent)}
.turn .n{text-align:right}
@media (max-width:560px){.turn{grid-template-columns:1fr}.turn .n{text-align:left}}
@media (min-width:1000px){.body pre{width:calc(100% + 8em)}}
@media (prefers-reduced-motion:no-preference){a{transition:color .12s}}
`;

const page = (title, body) => `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts}&display=swap">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
img{display:block;max-width:100%;height:auto}
ul,ol{list-style:none}
a{color:inherit;text-decoration:none}
${css}
</style>
</head>
<body>
${body}
</body>
</html>`;

const write = (file, html) => { fs.mkdirSync(path.join(dir, 'home-11-field'), { recursive: true }); fs.writeFileSync(path.join(dir, 'home-11-field', file), html); };

const top = `<header class="top wrap"><a class="name" href="./">Юра Матюхин</a><nav>${nav.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav></header>`;
const foot = `<footer><div class="wrap"><span>Брянская область, 2015–${year}</span><nav>${contacts.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav></div></footer>`;

const noteItem = (p) => `<li><a class="t" href="${p.url}">${esc(p.title)}</a><span class="m"><time datetime="${iso(p)}">${dateRu(p)}</time>${p.tags.length ? `, ${tagLinks(p)}` : ''}</span></li>`;

/* ---- главная ---- */
write('index.html', page('Юра Матюхин, фронтенд-разработчик', `
<div class="field">
  ${top}
  <section class="hero wrap">
    <h1>Фронтенд-лид в <a href="https://lifehacker.ru/">Лайфхакере</a> и&nbsp;<a href="https://burninghut.ru">Горящей избе</a>. Пишу, когда нахожу <span class="nb">что-то</span> стоящее.</h1>
    <p>Чаще всего это CSS, JavaScript и то, что попадается в работе. Иногда книги, привычки и всё подряд. <span>Живу в Брянской области, смотрю аниме и люблю делать что-то руками.</span></p>
  </section>
</div>
<main class="wrap">
  <section class="sec" id="notes">
    <h2>Заметки <span>${notes(posts.length)} с 2015 года</span></h2>
    <ul class="notes">${fresh.map(noteItem).join('')}</ul>
    <p class="more">Ещё ${notes(old.length)} за ${oldYears[0]}–${oldYears[oldYears.length - 1]} годы лежат <a href="/posts/">в архиве</a>.</p>
  </section>
  <section class="sec" id="projects">
    <h2>Проекты <span>сделаны руками в свободное время</span></h2>
    <ul class="projects">${projectList.map((p) => `<li><a class="t" href="${p.link}">${esc(p.name)}</a><p>${esc(p.summary)}</p><a class="d" href="${p.link}">${domain(p.link)}</a></li>`).join('')}</ul>
  </section>
</main>
${foot}`));

/* ---- заметка ---- */
write('post.html', page(`${sp.meta.title} — Юра Матюхин`, `
<div class="field">${top}</div>
<main class="wrap">
  <article class="post">
    <header>
      <h1>${esc(sp.meta.title)}</h1>
      <p class="meta"><time datetime="${iso(sp.meta)}">${dateRu(sp.meta)}</time>, ${sp.minutes} мин чтения. Теги: ${tagLinks(sp.meta, 5)}</p>
    </header>
    <div class="body">${sp.bodyHtml}</div>
    <aside class="rel" aria-label="Похожие заметки">
      <h2>Заметки с такими же тегами</h2>
      <ul class="notes">${sp.related.map(noteItem).join('')}</ul>
    </aside>
    <nav class="turn" aria-label="Соседние заметки">
      <div class="p">${sp.prev ? `<span>Раньше</span><a href="${sp.prev.url}">${esc(sp.prev.title)}</a>` : ''}</div>
      <div class="n">${sp.next ? `<span>Позже</span><a href="${sp.next.url}">${esc(sp.next.title)}</a>` : ''}</div>
    </nav>
  </article>
</main>
${foot}`));

console.log('home-11-field: index.html, post.html');
