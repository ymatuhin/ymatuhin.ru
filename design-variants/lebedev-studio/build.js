// Шесть вариаций «Студии» (вариант Б из lebedev-redesign) в одном HTML.
// Данные — реальные src/posts и featuredProjects.json. Запуск: node design-variants/lebedev-studio/build.js
import fs from 'node:fs';
import path from 'node:path';

const dir = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(dir, '../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many);
const dm = (p) => `${p.d} ${months[p.m - 1]}`;

const groups = [
  { id: 'career', name: 'Карьера и привычки', glyph: '↗', tags: ['interviews', 'self-improvement', 'habits', 'education', 'conferences', 'books', 'english'] },
  { id: 'css', name: 'CSS и вёрстка', glyph: '{ }', tags: ['css', 'fonts', 'typography', 'svg', 'html', 'favicons', 'retina', 'images'] },
  { id: 'js', name: 'JavaScript', glyph: '( )', tags: ['javascript', 'jquery', 'api', 'architecture', 'frameworks', 'sessionstorage', 'amp', 'optimization'] },
  { id: 'tools', name: 'Инструменты', glyph: '$_', tags: ['tools', 'editors', 'git', 'atom', 'vscode', 'jekyll', 'build', 'devtools'] },
  { id: 'mac', name: 'Мак и железо', glyph: '⌘', tags: ['macos', 'ios', 'macbook', 'swiftbar'] },
  { id: 'misc', name: 'Разное', glyph: '※', tags: [] },
];

// Знак для плаката в варианте Б: по самому узкому тегу, иначе — знак группы
const glyphs = { 'claude ai': 'AI', swiftbar: 'ping', sessionstorage: '⇄', 'code-style': 'aB', scroll: '↕', links: 'a_', git: 'git', fonts: 'Aa', typography: '«»', svg: 'svg', favicons: 'ico', retina: '@2x', arrays: '[ ]', debugging: 'log', jquery: '$', amp: '⚡', adblock: 'Ad', images: 'img', interviews: '?', habits: '21', lifehacks: '!', vscode: '⌥', atom: '⚛', jekyll: 'jk', english: 'En', optimization: 'ms', css: '{ }' };

const posts = fs
  .readdirSync(path.join(root, 'src/posts'))
  .filter((f) => /^\d{4}-.*\.md$/.test(f))
  .sort()
  .map((f, i) => {
    const fm = read(`src/posts/${f}`).split('---')[1];
    const title = ((fm.match(/^title:\s*(.+)$/m) || [])[1] || f).trim().replace(/^['"]|['"]$/g, '').replace(/''/g, "'");
    const desc = ((fm.match(/^description:\s*>-?\s*\n((?:\s{2,}.+\n?)+)/m) || [])[1] || '').replace(/\s+/g, ' ').trim();
    const tags = [...(fm.match(/^tags:\n((?:\s+-\s+.+\n?)+)/m)?.[1] || '').matchAll(/-\s+(.+)/g)].map((m) => m[1].trim().toLowerCase());
    const [, y, m, d, slug] = f.match(/^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/);
    const group = groups.find((g) => g.tags.some((t) => tags.includes(t))) || groups.at(-1);
    return {
      n: i + 1, title, desc, tags, y: +y, m: +m, d: +d, group,
      url: `https://ymatuhin.ru/posts/${slug}/`,
      old: tags.includes('archive'),
      dev: tags.includes('development'),
      tool: group.id === 'tools' || tags.includes('tools'),
    };
  })
  .reverse();

const projects = JSON.parse(read('src/data/featuredProjects.json'));
const total = posts.length;
const fresh = posts.filter((p) => !p.old);
const old = total - fresh.length;
const portrait = '../home-directions/portrait.jpg';
const lede = 'Веду фронтенд в <a href="https://lifehacker.ru/">Лайфхакере</a> и <a href="https://burninghut.ru">Burning Hut</a>. Здесь складываю приёмы, которые пригодились в работе, и грабли, на которые уже наступил. Живу в Брянской области.';
const glyphOf = (p) => p.tags.map((t) => glyphs[t]).find(Boolean) || p.group.glyph;
const notesWord = (n) => plural(n, 'заметка', 'заметки', 'заметок');

const nav = `<nav><a href="#">заметки</a><a href="#">проекты</a><a href="#">обо мне</a><a href="https://t.me/ymatuhin">телеграм</a></nav>`;
const header = `<header><a class="logo" href="#">ЮМ</a>${nav}<a class="lang" href="#">en</a></header>`;
const footer = `<footer><span>© 2015—2026 Юрий Матюхин</span><span>Сайт сделан в студии Юрия Матюхина</span></footer>`;
const more = `<p class="more">И ещё ${old} ${plural(old, 'устаревшая заметка', 'устаревшие заметки', 'устаревших заметок')}. Их не стыдно показать, но и советовать уже нельзя — <a href="#">лежат в архиве</a>.</p>`;
const host = (p) => new URL(p.link).hostname.replace(/^www\./, '');
const kind = (p) => (p.category === 'game' ? 'игра' : 'сервис');
const projTile = (p) => `<a class="tile proj" href="${p.link}"><span class="art"><small>${kind(p)}</small><b>${esc(p.name)}</b><small>${host(p)}</small></span><span class="cap">${esc(p.summary)}</span></a>`;
const tile = (p, cls = '') => `<a class="tile${cls}" href="${p.url}" data-g="${p.group.id}"><span class="art"><small>${p.group.name}</small><b>${glyphOf(p)}</b></span><span class="cap">${esc(p.title)}</span><time>${p.y}</time></a>`;

// ---------- 1. Палитра: у рубрики свой цвет, сверху фильтр ----------
const used = groups.map((g) => ({ ...g, n: fresh.filter((p) => p.group.id === g.id).length })).filter((g) => g.n);
const v1 = `
<div class="v" id="v1">
  ${header}
  <p class="lede">${lede}</p>
  <h2>Заметки <a href="#">все ${total} →</a></h2>
  <div class="chips"><button class="on" data-g="all">Все <sup>${fresh.length}</sup></button>${used.map((g) => `<button data-g="${g.id}"><i></i>${g.name} <sup>${g.n}</sup></button>`).join('')}</div>
  <div class="grid notes">${fresh.map((p, i) => tile(p, i === 0 ? ' hero' : '')).join('')}</div>
  ${more}
  <h2>Проекты</h2>
  <div class="grid">${projects.map(projTile).join('')}</div>
  ${footer}
</div>`;

// ---------- 2. Ночь: фамилия во всю ширину, контурные знаки ----------
const tagCount = {};
posts.forEach((p) => p.tags.filter((t) => !['archive', 'development', 'non-development'].includes(t)).forEach((t) => (tagCount[t] = (tagCount[t] || 0) + 1)));
const tags = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 28);
const tickerRun = tags.map(([t, n]) => `<span>${esc(t)}<sup>${n}</sup></span>`).join('');
const v2 = `
<div class="v" id="v2">
  ${header}
  <h1 class="mark">Матюхин</h1>
  <p class="lede">${lede}</p>
  <div class="ticker" aria-hidden="true"><div>${tickerRun}${tickerRun}</div></div>
  <h2>Заметки <a href="#">все ${total} →</a></h2>
  <div class="grid">${fresh.map((p, i) => tile(p, i === 0 ? ' hero' : '')).join('')}</div>
  ${more}
  <h2>Проекты</h2>
  <div class="grid">${projects.map(projTile).join('')}</div>
  ${footer}
</div>`;

// ---------- 3. Полки: рубрика — горизонтальная полка ----------
const shelfTile = (p) => `<a class="tile${p.old ? ' old' : ''}" href="${p.url}"><span class="art"><small>${p.y}</small><b>${glyphOf(p)}</b>${p.old ? '<small>архив</small>' : ''}</span><span class="cap">${esc(p.title)}</span></a>`;
const shelf = (title, items, n) => `<section class="shelf"><h2>${title} <sup>${n}</sup><span class="arr"><button data-d="-1" aria-label="Назад">←</button><button data-d="1" aria-label="Вперёд">→</button></span></h2><div class="track">${items}</div></section>`;
const byFresh = [...groups].map((g) => ({ g, list: posts.filter((p) => p.group.id === g.id) })).sort((a, b) => b.list.filter((p) => !p.old).length - a.list.filter((p) => !p.old).length);
const v3 = `
<div class="v" id="v3">
  ${header}
  <section class="intro">
    <img src="${portrait}" alt="Юрий Матюхин">
    <div><h1>Юрий Матюхин, фронтендер обыкновенный</h1><p class="lede">${lede}</p></div>
  </section>
  <div class="latest">${fresh.slice(0, 3).map((p, i) => `<a class="tile${i === 0 ? ' hero' : ''}" href="${p.url}"><span class="art"><small>${dm(p)} ${p.y}</small><b>${glyphOf(p)}</b></span><span class="cap">${esc(p.title)}</span>${p.desc ? `<p>${esc(p.desc)}</p>` : ''}</a>`).join('')}</div>
  ${byFresh.map(({ g, list }) => shelf(g.name, list.map(shelfTile).join(''), list.length)).join('')}
  ${shelf('Проекты', projects.map(projTile).join(''), projects.length)}
  ${footer}
</div>`;

// ---------- 4. Номера: у заметки есть номер, год — тоже клетка ----------
let prevY;
const cells = fresh.map((p, i) => {
  const yc = p.y !== prevY ? `<div class="yr"><b>${p.y}</b><small>${fresh.filter((q) => q.y === p.y).length} ${notesWord(fresh.filter((q) => q.y === p.y).length)}</small></div>` : '';
  prevY = p.y;
  return `${yc}<a class="cell${i === 0 ? ' hero' : ''}" href="${p.url}"><span class="no">№&nbsp;${p.n}</span><span class="g" aria-hidden="true">${glyphOf(p)}</span><span class="cap">${esc(p.title)}</span>${i === 0 && p.desc ? `<p>${esc(p.desc)}</p>` : ''}<small>${p.group.name}</small></a>`;
}).join('');
const v4 = `
<div class="v" id="v4">
  ${header}
  <p class="lede">${lede}</p>
  <h2>Заметки <a href="#">все ${total} →</a></h2>
  <div class="cells">${cells}<a class="cell arch" href="#"><span class="no">№&nbsp;1—${posts.find((p) => p.old).n}</span><span class="g" aria-hidden="true">…</span><span class="cap">Ещё ${old} в архиве</span><small>устаревшие</small></a></div>
  <h2>Проекты</h2>
  <div class="cells">${projects.map((p, i) => `<a class="cell proj" href="${p.link}"><span class="no">П&nbsp;${i + 1}</span><span class="cap">${esc(p.name)}</span><p>${esc(p.summary)}</p><small>${host(p)}</small></a>`).join('')}</div>
  ${footer}
</div>`;

// ---------- 5. Бенто: автор, «сейчас», цифры и подписка — клетки той же сетки ----------
const [hero, ...rest] = fresh;
const b = (cls, inner, href) => (href ? `<a class="b ${cls}" href="${href}">${inner}</a>` : `<div class="b ${cls}">${inner}</div>`);
const noteB = (p) => b(`note${p.desc && p.y > 2020 ? ' wide' : ''}`, `<small>${p.group.name}</small><b>${glyphOf(p)}</b><span class="cap">${esc(p.title)}</span>${p.desc && p.y > 2020 ? `<p>${esc(p.desc)}</p>` : ''}<time>${p.y}</time>`, p.url);
const v5 = `
<div class="v" id="v5">
  ${header}
  <div class="bento">
    ${b('hero', `<small>Новое · ${dm(hero)}</small><b>${glyphOf(hero)}</b><span class="cap">${esc(hero.title)}</span>${hero.desc ? `<p>${esc(hero.desc)}</p>` : ''}`, hero.url)}
    ${b('me', `<img src="${portrait}" alt="Юрий Матюхин"><span>Юрий Матюхин</span>`, '#')}
    ${b('now', `<small>Сейчас</small><p>${lede}</p>`)}
    ${b('stats', `<b>${total}</b><span>${notesWord(total)} с 2015 года, ${fresh.length} ещё актуальны</span>`)}
    ${rest.slice(0, 4).map(noteB).join('')}
    ${b('rnd', `<small>Наугад</small><button type="button" aria-label="Другая заметка">↻</button><a class="cap" href="#"></a>`)}
    ${rest.slice(4, 10).map(noteB).join('')}
    ${b('tg', `<small>Подписаться</small><span class="cap">Телеграм-канал</span><span>@ymatuhin →</span>`, 'https://t.me/ymatuhin')}
    ${rest.slice(10).map(noteB).join('')}
    ${b('arch', `<small>Архив</small><b>+${old}</b><span>${plural(old, 'устаревшая', 'устаревшие', 'устаревших')}</span>`, '#')}
    ${projects.map((p) => b('proj', `<small>${kind(p)} · ${host(p)}</small><span class="cap">${esc(p.name)}</span><p>${esc(p.summary)}</p>`, p.link)).join('')}
  </div>
  ${footer}
</div>`;

// ---------- 6. Указатель: плитка или список, внизу — просьба написать ----------
const listTile = (p, i) => `<a class="tile${p.old ? ' old' : ''}${i === 0 ? ' hero' : ''}" href="${p.url}"><span class="art"><small>${p.group.name}</small><b>${glyphOf(p)}</b></span><span class="cap">${esc(p.title)}</span><span class="grp">${p.group.name}</span><time>${p.y}</time></a>`;
const v6 = `
<div class="v" id="v6">
  ${header}
  <h1 class="claim">Фронтендер обыкновенный. Пишу о вёрстке, джаваскрипте и инструментах с 2015 года.</h1>
  <p class="lede">${lede}</p>
  <h2>Заметки <span class="view" role="group" aria-label="Вид"><button class="on" data-view="grid">▦ плитка</button><button data-view="list">☰ список, все ${total}</button></span></h2>
  <div class="grid notes" data-view="grid">${posts.map(listTile).join('')}</div>
  ${more}
  <h2>Проекты</h2>
  <div class="grid">${projects.map(projTile).join('')}</div>
  <section class="cta">
    <p>Нашли ошибку, не согласны или знаете тему для заметки?</p>
    <a href="https://t.me/ymatuhin">Напишите в телеграм →</a>
  </section>
  <ul class="follow"><li><a href="/feed.xml">RSS</a></li><li><a href="https://t.me/ymatuhin">Телеграм</a></li><li><a href="https://github.com/ymatuhin">Гитхаб</a></li></ul>
  ${footer}
</div>`;

const variants = [
  ['1', 'Палитра', 'Шесть рубрик — шесть цветов. Цвет запоминается быстрее названия: жёлтое — джаваскрипт, синее — вёрстка. Красный остался один, для самой свежей заметки. Фильтр сверху раскрашен так же, легенда не нужна.'],
  ['2', 'Ночь', 'Фамилия во всю ширину экрана и есть логотип, другой не нужен. Знаки нарисованы контуром и заливаются только под курсором: сплошной цвет на чёрном утомляет. Бегущая строка тегов — единственное, что движется, и она стоит, если читатель просил без анимации.'],
  ['3', 'Полки', 'Девяносто две заметки в одной сетке в голову не помещаются. Разложили по полкам, как в магазине: полка — рубрика, листается вбок. Устаревшее стоит на тех же полках, но серое: его находят по соседству со свежим.'],
  ['4', 'Номера', 'У каждой заметки есть номер — так её проще назвать в разговоре: «посмотри девяносто вторую». Знак обрезан краем клетки, он фон, а не картинка. Год — тоже клетка, красная: хронология читается без заголовков.'],
  ['5', 'Бенто', 'Главная — не только список. Кто автор, чем занят сейчас, сколько написано, куда подписаться — всё это клетки той же сетки. Кнопка «наугад» — для тех, кто пришёл без вопроса.'],
  ['6', 'Указатель', 'Одному удобнее плитка, другому список. Переключатель стоит над заметками, а не в настройках. В плитке только живые заметки, в списке все девяносто две. Внизу — красная просьба написать: сайт без обратной связи — монолог.'],
];

const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Юрий Матюхин — вариации «Студии»</title>
<style>${fs.readFileSync(path.join(dir, 'style.css'), 'utf8')}</style>
</head>
<body data-v="1">
${v1}${v2}${v3}${v4}${v5}${v6}
<div class="sw">
  <a href="../lebedev-redesign/index.html#b" title="Исходная «Студия»">Б</a>${variants.map(([k, name]) => `<button data-v="${k}">${k} · ${name}</button>`).join('')}<button class="why" aria-expanded="false">?</button>
  <p class="note" hidden></p>
</div>
<script>
const notes = ${JSON.stringify(Object.fromEntries(variants.map(([k, , n]) => [k, n])))};
const posts = ${JSON.stringify(posts.map((p) => ({ t: p.title, u: p.url, o: p.old })))};
const sw = document.querySelector('.sw'), note = sw.querySelector('.note');
const set = (v) => {
  document.body.dataset.v = v;
  sw.querySelectorAll('[data-v]').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
  note.textContent = notes[v] + ' — А. Л.';
  history.replaceState(null, '', '#' + v);
};
sw.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.v) { set(b.dataset.v); scrollTo(0, 0); }
  else { note.hidden = !note.hidden; b.setAttribute('aria-expanded', !note.hidden); }
});
const fromHash = () => set(notes[location.hash.slice(1)] ? location.hash.slice(1) : '1');
addEventListener('hashchange', fromHash);
fromHash();

// 1. Фильтр по рубрике
const v1 = document.getElementById('v1');
v1.querySelector('.chips').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const g = b.dataset.g;
  v1.querySelectorAll('.chips button').forEach((x) => x.classList.toggle('on', x === b));
  v1.querySelector('.notes').classList.toggle('filtered', g !== 'all');
  v1.querySelectorAll('.notes .tile').forEach((t) => (t.hidden = g !== 'all' && t.dataset.g !== g));
});

// 3. Полки листаются стрелками
document.querySelectorAll('#v3 .shelf').forEach((s) => s.querySelector('.arr').addEventListener('click', (e) => {
  const d = +e.target.dataset.d; if (!d) return;
  const t = s.querySelector('.track');
  t.scrollBy({ left: d * t.clientWidth * 0.8, behavior: 'smooth' });
}));

// 5. Заметка наугад
const rnd = document.querySelector('#v5 .rnd');
const shuffle = () => { const p = posts.filter((p) => !p.o)[Math.floor(Math.random() * posts.filter((p) => !p.o).length)]; const a = rnd.querySelector('a'); a.href = p.u; a.textContent = p.t; };
rnd.querySelector('button').addEventListener('click', shuffle);
shuffle();

// 6. Плитка или список
const v6 = document.getElementById('v6');
v6.querySelector('.view').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  v6.querySelectorAll('.view button').forEach((x) => x.classList.toggle('on', x === b));
  v6.querySelector('.notes').dataset.view = b.dataset.view;
  v6.querySelector('.more').hidden = b.dataset.view === 'list';
});

// Типограф: короткие слова и тире не отрываются от соседних
const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
for (let n; (n = w.nextNode()); ) {
  if (n.parentElement.closest('script,style')) continue;
  n.nodeValue = n.nodeValue
    .replace(/(^|[\\s«(])([а-яёa-z]{1,2})\\s+/gi, '$1$2\\u00a0')
    .replace(/(^|[\\s«(])([а-яёa-z]{1,2})\\s+/gi, '$1$2\\u00a0')
    .replace(/\\s+—/g, '\\u00a0—');
}
</script>
</body>
</html>
`;

fs.writeFileSync(path.join(dir, 'index.html'), html);
console.log(`index.html: ${variants.length} вариантов, ${total} заметок, ${fresh.length} актуальных`);
