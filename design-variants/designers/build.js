// Главная «как сделал бы <дизайнер>» — по странице на каждого из 29 дизайнеров + галерея index.html.
// Данные — реальные src/posts и featuredProjects.json. Запуск: node design-variants/designers/build.js
import fs from 'node:fs';
import path from 'node:path';
import swiss from './swiss.js';
import modern from './modern.js';
import web from './web.js';
import ru from './ru.js';

const dir = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(dir, '../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const labels = JSON.parse(read('src/data/english-tag-label-map.json'));
const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const pad = (n) => String(n).padStart(2, '0');
const skipTags = new Set(['development', 'non-development', 'archive']);

const all = fs
  .readdirSync(path.join(root, 'src/posts'))
  .filter((f) => /^\d{4}-.*\.md$/.test(f))
  .sort()
  .map((f, i) => {
    const fm = read(`src/posts/${f}`).split('---')[1];
    const title = ((fm.match(/^title:\s*(.+)$/m) || [])[1] || f).trim().replace(/^['"]|['"]$/g, '').replace(/''/g, "'");
    let desc = ((fm.match(/^description:\s*>-?\s*\n((?:\s{2,}.+\n?)+)/m) || [])[1] || '').replace(/\s+/g, ' ').trim();
    if (!desc) desc = ((fm.match(/^description:\s*(.+)$/m) || [, ''])[1]).trim().replace(/^['"]|['"]$/g, '');
    const tags = [...(fm.match(/^tags:\n((?:\s+-\s+.+\n?)+)/m)?.[1] || '').matchAll(/-\s+(.+)/g)].map((m) => m[1].trim().toLowerCase());
    const [, y, m, d, slug] = f.match(/^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/);
    const topic = tags.filter((t) => !skipTags.has(t)).map((t) => labels[t] || t)[0] || 'разное';
    return { n: i + 1, title, desc, tags, topic, y: +y, m: +m, d: +d, url: `https://ymatuhin.ru/posts/${slug}/`, old: tags.includes('archive') };
  })
  .reverse();

const posts = all.filter((p) => !p.old);
const d = {
  esc,
  name: 'Юрий Матюхин',
  first: 'Юрий',
  last: 'Матюхин',
  role: 'Фронтенд-разработчик',
  lede: 'Веду фронтенд в <a href="https://lifehacker.ru/">Лайфхакере</a> и <a href="https://burninghut.ru">Burning Hut</a>. Здесь складываю приёмы, которые пригодились в работе, и грабли, на которые уже наступил.',
  ledeText: 'Веду фронтенд в Лайфхакере и Burning Hut. Здесь складываю приёмы, которые пригодились в работе, и грабли, на которые уже наступил.',
  nav: [['Заметки', '#'], ['Проекты', '#'], ['Обо мне', '#'], ['Телеграм', 'https://t.me/ymatuhin'], ['English', '#']],
  posts,
  total: all.length,
  projects: JSON.parse(read('src/data/featuredProjects.json')),
  span: `${all.at(-1).y}—${all[0].y}`,
  portrait: '../home-directions/portrait.jpg',
  dm: (p) => `${p.d} ${months[p.m - 1]}`,
  dmy: (p) => `${p.d} ${months[p.m - 1]} ${p.y}`,
  dots: (p) => `${pad(p.d)}.${pad(p.m)}.${p.y}`,
  iso: (p) => `${p.y}-${pad(p.m)}-${pad(p.d)}`,
  pad,
  plural: (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many),
};
d.navHtml = (sep = ' ') => d.nav.map(([t, h]) => `<a href="${h}">${t}</a>`).join(sep);

const groups = [
  ['Швейцарский стиль', swiss],
  ['Современная графика', modern],
  ['Веб', web],
  ['Русскоязычные', ru],
];

const page = (v) => `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${v.who} — ymatuhin.ru</title>
${v.fonts ? `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${v.fonts}&display=swap">` : ''}
<style>
*,*::before,*::after{box-sizing:border-box}
body{margin:0}
img{max-width:100%;display:block}
.who-tag{position:fixed;right:8px;bottom:8px;z-index:99;font:11px/1.3 system-ui,sans-serif;background:#fff;color:#000;border:1px solid #000;padding:4px 7px;text-decoration:none}
${v.css}
</style>
</head>
<body>
${v.html(d)}
<a class="who-tag" href="./">← ${v.who}</a>
</body>
</html>
`;

for (const [, list] of groups) for (const v of list) fs.writeFileSync(path.join(dir, `${v.slug}.html`), page(v));

const card = (v) => `<figure>
  <a href="${v.slug}.html"><div class="shot"><iframe src="${v.slug}.html" loading="lazy" tabindex="-1" scrolling="no"></iframe></div></a>
  <figcaption><a href="${v.slug}.html">${v.who}</a><span>${v.idea}</span></figcaption>
</figure>`;

fs.writeFileSync(
  path.join(dir, 'index.html'),
  `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Редизайн ymatuhin.ru глазами 29 дизайнеров</title>
<style>
body{margin:0;padding:40px 32px 80px;font:15px/1.45 -apple-system,"Helvetica Neue",Arial,sans-serif;color:#111;background:#f2f2f0}
h1{font-size:44px;line-height:1;letter-spacing:-.02em;margin:0 0 8px}
h1+p{margin:0 0 48px;color:#666;max-width:640px}
h2{font-size:13px;text-transform:uppercase;letter-spacing:.08em;margin:56px 0 16px;padding-top:12px;border-top:2px solid #111}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:32px 24px}
figure{margin:0}
.shot{aspect-ratio:4/3;overflow:hidden;background:#fff;outline:1px solid #ddd;position:relative}
.shot iframe{position:absolute;inset:0;width:400%;height:400%;border:0;transform:scale(.25);transform-origin:0 0;pointer-events:none}
figcaption{margin-top:10px;display:grid;gap:2px}
figcaption a{color:#111;font-weight:600;text-decoration:none}
figcaption span{color:#666;font-size:13px}
</style>
</head>
<body>
<h1>Редизайн ymatuhin.ru</h1>
<p>Главная страница сайта, как её могли бы сделать 29 дизайнеров, работающих в минимализме и брутализме с упором на типографику. Контент реальный: ${posts.length} актуальных заметок из ${all.length} и проекты.</p>
${groups.map(([title, list]) => `<h2>${title}</h2>\n<div class="grid">\n${list.map(card).join('\n')}\n</div>`).join('\n')}
</body>
</html>
`
);

console.log(`${groups.reduce((n, [, l]) => n + l.length, 0)} pages, ${posts.length} posts`);
