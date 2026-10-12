// Три варианта главной «как сделал бы Лебедев» в одном HTML: А — Ководство, Б — Студия, В — Справочник.
// Данные — реальные src/posts и featuredProjects.json. Запуск: node design-variants/lebedev-redesign/build.js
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
const years = [...new Set(posts.map((p) => p.y))];
const portrait = '../home-directions/portrait.jpg';
const lede = 'Веду фронтенд в <a href="https://lifehacker.ru/">Лайфхакере</a> и <a href="https://burninghut.ru">Burning Hut</a>. Здесь складываю приёмы, которые пригодились в работе, и грабли, на которые уже наступил. Живу в Брянской области.';

// ---------- А. Ководство ----------
const aRow = (p) => `<li${p.old ? ' class="old"' : ''}><span class="n">§ ${p.n}</span><a href="${p.url}">${esc(p.title)}</a><time>${dm(p)}</time>${p.y > 2020 && p.desc ? `<p>${esc(p.desc)}</p>` : ''}</li>`;
const aYear = (y) => {
  const all = posts.filter((p) => p.y === y);
  const live = all.filter((p) => !p.old);
  const old = all.filter((p) => p.old);
  const gap = y === 2017 ? `<section class="gap"><h3>2018—2025</h3><p>Восемь лет без записей. Оглавление не прячет пропуск: так честнее.</p></section>` : '';
  return `${gap}<section><h3>${y}</h3><ol>${live.map(aRow).join('')}</ol>${old.length ? `<details><summary>и ещё ${old.length} ${plural(old.length, 'устаревшая', 'устаревшие', 'устаревших')}</summary><ol>${old.map(aRow).join('')}</ol></details>` : ''}</section>`;
};
const variantA = `
<div class="v" id="va">
  <header>
    <img src="${portrait}" alt="Юрий Матюхин">
    <div>
      <h1>Юрий Матюхин</h1>
      <p class="sub">фронтендер обыкновенный</p>
      <p>${lede}</p>
      <nav><a href="#">Заметки</a> <a href="#">Проекты</a> <a href="#">Обо мне</a> <a href="https://t.me/ymatuhin">Телеграм</a> <a href="#">English</a></nav>
    </div>
  </header>
  <h2>Оглавление</h2>
  ${years.map(aYear).join('')}
  <h2>Приложение. Проекты</h2>
  <section><h3>&nbsp;</h3><ol>${projects.map((p) => `<li><a href="${p.link}">${esc(p.name)}</a><p>${esc(p.summary)}</p></li>`).join('')}</ol></section>
  <footer><span>© 2015—2026</span><p>Юрий Матюхин. Текст набран с соблюдением правил русской типографики, ссылки подчёркнуты, потому что это ссылки.</p></footer>
</div>`;

// ---------- Б. Студия ----------
const bTile = (p, i) => `<a class="tile${i === 0 ? ' hero' : ''}" href="${p.url}"><span class="art"><small>${p.group.name}</small><b>${p.tags.map((t) => glyphs[t]).find(Boolean) || p.group.glyph}</b></span><span class="cap">${esc(p.title)}</span><time>${p.y}</time></a>`;
const variantB = `
<div class="v" id="vb">
  <header><a class="logo" href="#">ЮМ</a><nav><a href="#">заметки</a><a href="#">проекты</a><a href="#">обо мне</a><a href="https://t.me/ymatuhin">телеграм</a></nav><a class="lang" href="#">en</a></header>
  <p class="lede">${lede}</p>
  <h2>Заметки <a href="#">все ${total} →</a></h2>
  <div class="grid">${fresh.map(bTile).join('')}</div>
  <p class="more">И ещё ${total - fresh.length} ${plural(total - fresh.length, 'устаревшая заметка', 'устаревшие заметки', 'устаревших заметок')}. Их не стыдно показать, но и советовать уже нельзя — <a href="#">лежат в архиве</a>.</p>
  <h2>Проекты</h2>
  <div class="grid">${projects.map((p) => `<a class="tile proj" href="${p.link}"><span class="art"><small>${p.category === 'game' ? 'игра' : 'сервис'}</small><b>${esc(p.name)}</b><small>${new URL(p.link).hostname}</small></span><span class="cap">${esc(p.summary)}</span></a>`).join('')}</div>
  <footer><span>© 2015—2026 Юрий Матюхин</span><span>Сайт сделан в студии Юрия Матюхина</span></footer>
</div>`;

// ---------- В. Справочник ----------
const cLink = (p) => `<li class="${p.old ? 'old' : ''}" data-dev="${+p.dev}" data-tool="${+p.tool}"><a href="${p.url}">${esc(p.title)}</a> <small>${p.y}</small></li>`;
const variantC = `
<div class="v" id="vc">
  <header>
    <a class="name" href="#">Юрий Матюхин</a>
    <nav><a href="#">Заметки</a><a href="#">Проекты</a><a href="#">Обо мне</a><a href="#">English</a></nav>
  </header>
  <div class="cols">
    <main>
      <input class="q" type="search" placeholder="Поиск по ${total} заметкам" aria-label="Поиск по заметкам">
      <div class="bar">
        <span class="tabs"><button class="on" data-f="all">Всё</button><button data-f="dev">Разработка</button><button data-f="tool">Инструменты</button></span>
        <label><input type="checkbox" class="showold"> показывать устаревшие (${total - fresh.length})</label>
      </div>
      <section class="fresh">
        ${posts.slice(0, 3).map((p) => `<article data-dev="${+p.dev}" data-tool="${+p.tool}"><a href="${p.url}">${esc(p.title)}</a>${p.desc ? `<p>${esc(p.desc)}</p>` : ''}<time>${dm(p)} ${p.y}</time></article>`).join('')}
      </section>
      <section class="cat">
        ${groups.map((g) => { const list = posts.slice(3).filter((p) => p.group === g); return `<div class="grp"><h3>${g.name} <small>${list.length}</small></h3><ul>${list.map(cLink).join('')}</ul></div>`; }).join('')}
      </section>
      <p class="empty" hidden>Ничего не нашлось. <a href="https://t.me/ymatuhin">Напишите мне</a> — возможно, это тема для следующей заметки.</p>
      <section class="proj"><h3>Проекты</h3><ul>${projects.map((p) => `<li><a href="${p.link}">${esc(p.name)}</a> — ${esc(p.summary)}</li>`).join('')}</ul></section>
    </main>
    <aside>
      <img src="${portrait}" alt="Юрий Матюхин">
      <p><b>Фронтендер обыкновенный.</b> ${lede}</p>
      <h4>Связаться</h4>
      <ul><li><a href="https://t.me/ymatuhin">Телеграм</a></li><li><a href="https://github.com/ymatuhin">Гитхаб</a></li></ul>
      <h4>Следить</h4>
      <ul><li><a href="/feed.xml">RSS</a></li><li><a href="https://t.me/ymatuhin">Канал в Телеграме</a></li></ul>
    </aside>
  </div>
  <footer>© 2015—2026 Юрий Матюхин</footer>
</div>`;

const notes = {
  a: 'Девяносто две заметки — это уже книга. У книги есть оглавление, поля и нумерация параграфов. Всё остальное мы выкинули. Пропуск в восемь лет оставили на полях: читатель всё равно заметит, лучше сказать первым. Красный цвет — только для служебного.',
  b: 'Заметок много, картинок к ним нет. Рисовать обложки ради обложек — пошлость. У фронтендера есть скобки, решётки и командная клавиша, из них и сделаны плакаты. Свежая заметка — красная, остальные — чёрные.',
  c: 'Человек приходит из поиска за одной вещью. Покажите ему все вещи сразу, синим и подчёркнутым, а поиск поставьте на самое видное место. Ссылка, которая не похожа на ссылку, — не ссылка. Устаревшее спрятано, но не удалено: за ним тоже ходят из поиска.',
};

const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Юрий Матюхин — три варианта редизайна</title>
<style>${fs.readFileSync(path.join(dir, 'style.css'), 'utf8')}</style>
</head>
<body data-v="a">
${variantA}
${variantB}
${variantC}
<div class="sw">
  <button data-v="a">А · Ководство</button><button data-v="b">Б · Студия</button><button data-v="c">В · Справочник</button><button class="why" aria-expanded="false">?</button>
  <p class="note" hidden></p>
</div>
<script>
const notes = ${JSON.stringify(notes)};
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
const fromHash = () => set(['a', 'b', 'c'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'a');
addEventListener('hashchange', fromHash);
fromHash();

// Справочник: поиск, фильтр, устаревшие
const c = document.getElementById('vc');
let f = 'all';
const apply = () => {
  const q = c.querySelector('.q').value.trim().toLowerCase(), old = c.querySelector('.showold').checked;
  let shown = 0;
  c.querySelectorAll('.cat li, .fresh article').forEach((el) => {
    const ok = (f === 'all' || el.dataset[f] === '1') && (old || !el.classList.contains('old')) && el.textContent.toLowerCase().includes(q);
    el.hidden = !ok; shown += ok;
  });
  c.querySelectorAll('.grp').forEach((g) => { const n = g.querySelectorAll('li:not([hidden])').length; g.hidden = !n; g.querySelector('h3 small').textContent = n; });
  c.querySelector('.fresh').hidden = !c.querySelector('.fresh article:not([hidden])');
  c.querySelector('.empty').hidden = shown > 0;
};
c.querySelector('.tabs').addEventListener('click', (e) => {
  if (!e.target.dataset.f) return;
  f = e.target.dataset.f;
  c.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b === e.target));
  apply();
});
c.querySelector('.q').addEventListener('input', apply);
c.querySelector('.showold').addEventListener('change', apply);
apply();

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
console.log(`index.html: ${total} заметок, ${fresh.length} актуальных, ${projects.length} проектов`);
