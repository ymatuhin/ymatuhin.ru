// Прототип «школа Лебедева»: шапка Бирмана, архив «Ководства» с §, сдержанность leerob.
// Генерирует index.html и post.html из реальных src/posts и featuredProjects.json
import fs from 'node:fs';
import path from 'node:path';
import MarkdownIt from 'markdown-it';

const dir = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(dir, '../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const md = new MarkdownIt({ html: true });

const monthsGen = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const fmtDate = (p) => `${p.d} ${monthsGen[p.m - 1]} ${p.y}`;

const posts = fs
  .readdirSync(path.join(root, 'src/posts'))
  .filter((f) => f.endsWith('.md'))
  .sort()
  .map((f, i) => {
    const src = read(`src/posts/${f}`);
    const [, fm, ...rest] = src.split('---');
    let title = (fm.match(/^title:\s*(.+)$/m) || [])[1] || f;
    title = title.trim().replace(/^['"]|['"]$/g, '').replace(/''/g, "'");
    const description = ((fm.match(/^description:\s*>-?\s*\n((?:\s{2,}.+\n?)+)/m) || [])[1] || '').replace(/\s+/g, ' ').trim();
    const tags = [];
    const m = fm.match(/^tags:\n((?:\s+-\s+.+\n?)+)/m);
    if (m) for (const l of m[1].split('\n')) { const t = l.replace(/^\s+-\s+/, '').trim().toLowerCase(); if (t) tags.push(t); }
    const [, y, mo, d] = f.match(/^(\d{4})-(\d{2})-(\d{2})/);
    return { n: i + 1, title, description, tags, body: rest.join('---'), y: +y, m: +mo, d: +d, file: f };
  })
  .reverse();

const projects = JSON.parse(read('src/data/featuredProjects.json'));
const kind = (p) => (p.tags.includes('development') ? 'dev' : '') + (p.tags.some((t) => ['tools', 'editors', 'macos', 'swiftbar', 'vscode', 'git'].includes(t)) ? ' tools' : '');

const header = (current) => `
<header class="top">
  <a class="me" href="index.html"><img src="../home-directions/portrait.jpg" alt=""><b>Юрий Матюхин</b></a>
  <nav>
    <a href="index.html"${current === 'notes' ? ' class="current"' : ''}>Заметки</a>
    <a href="#">Проекты</a>
    <a href="#">Обо мне</a>
  </nav>
  <nav class="aside"><a href="https://t.me/ymatuhin">Телеграм</a><a href="#">EN</a></nav>
</header>`;

const footer = `
<footer class="bottom">
  <p>Пишите: <a href="mailto:ym@ymatuhin.ru">ym@ymatuhin.ru</a>, <a href="https://t.me/ymatuhin">Телеграм</a>, <a href="https://github.com/ymatuhin">Гитхаб</a>. Новые заметки — по <a href="#">RSS</a>.</p>
  <p class="muted">© 2015–2026 Юрий Матюхин</p>
</footer>`;

const page = (title, body) => `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
${body}
</body>
</html>
`;

// Главная
const latest = posts.slice(0, 3);
const years = [...new Set(posts.map((p) => p.y))];
const row = (p) => `<li class="${kind(p)}"><span class="num">§ ${p.n}.</span> <a href="post.html">${esc(p.title)}</a></li>`;

const index = page('Юрий Матюхин — заметки', `
${header('notes')}
<main class="wrap">
  <section class="intro">
    <p>Фронтенд-разработчик. Пишу короткие заметки о вебе, инструментах и мелочах, которые упрощают работу.</p>
    <img src="../home-directions/portrait.jpg" alt="Юрий Матюхин">
  </section>

  <section class="latest">
    <h2>Свежее</h2>
    ${latest.map((p) => `
    <article>
      <h3><a href="post.html">${esc(p.title)}</a></h3>
      <p>${esc(p.description)}</p>
      <time>${fmtDate(p)}</time>
    </article>`).join('')}
  </section>

  <section class="archive">
    <div class="archive-head">
      <h2>Все заметки</h2>
      <nav class="filter">
        <a href="#" data-f="" class="on">Всё</a>
        <a href="#" data-f="dev">Разработка</a>
        <a href="#" data-f="tools">Инструменты</a>
      </nav>
    </div>
    ${years.map((y) => `
    <div class="year">
      <h3>${y}</h3>
      <ul>${posts.filter((p) => p.y === y).map(row).join('')}</ul>
    </div>`).join('')}
  </section>

  <section class="projects">
    <h2>Проекты</h2>
    <ul>${projects.map((p) => `<li><a href="${p.link}">${esc(p.name)}</a> — ${esc(p.summary)}</li>`).join('')}</ul>
  </section>
</main>
<div class="wrap">${footer}</div>
<script>
document.querySelector('.filter').addEventListener('click', (e) => {
  const a = e.target.closest('a'); if (!a) return; e.preventDefault();
  document.querySelectorAll('.filter a').forEach((x) => x.classList.toggle('on', x === a));
  const f = a.dataset.f;
  document.querySelectorAll('.year').forEach((y) => {
    let any = false;
    y.querySelectorAll('li').forEach((li) => { const show = !f || li.classList.contains(f); li.hidden = !show; any ||= show; });
    y.hidden = !any;
  });
});
</script>`);

// Заметка
const post = posts.find((p) => p.file.includes('session-storage'));
const prev = posts.find((p) => p.n === post.n - 1);
const related = posts.filter((p) => p !== post && p.tags.includes('development')).slice(0, 4);
const body = md.render(
  post.body
    .replace('{{ description }}', post.description)
    .replace(/\{%\s*mediaImage[^%]*%\}/, `<figure><img src="session-storage-use-cases.png" alt=""></figure>`),
);

const postHtml = page(post.title, `
${header('notes')}
<main class="wrap">
  <nav class="pager">
    <a href="post.html">← § ${prev.n}</a>
    <span></span>
  </nav>
  <article class="post">
    <p class="num">§ ${post.n}</p>
    <h1>${esc(post.title)}</h1>
    <time>${fmtDate(post)}</time>
    <div class="text">${body}</div>
  </article>

  <section class="respond">
    <button type="button" class="useful">Было полезно</button>
    <p>Есть что добавить или возразить — <a href="#">ответьте в Телеграме</a> или <a href="mailto:ym@ymatuhin.ru">напишите на почту</a>. Отвечаю на всё.</p>
  </section>

  <section class="related">
    <h2>Ещё о разработке</h2>
    <ul>${related.map(row).join('')}</ul>
  </section>
</main>
<div class="wrap">${footer}</div>`);

fs.copyFileSync(path.join(root, 'public/assets/img/session-storage-use-cases.png'), path.join(dir, 'session-storage-use-cases.png'));
fs.writeFileSync(path.join(dir, 'index.html'), index);
fs.writeFileSync(path.join(dir, 'post.html'), postHtml);
console.log(`index.html: ${posts.length} заметок; post.html: § ${post.n}`);
