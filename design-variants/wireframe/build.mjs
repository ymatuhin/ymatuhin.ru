// Вариант по вайрфрейму дизайнера (Group 86) и мудборду (Group 85): структура страниц из вайрфрейма,
// coding-стиль, цветные глифы и моно-шрифт — из мудборда.
// Сборка: node design-variants/wireframe/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dir, '../..');
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const site = 'https://ymatuhin.ru';

// Картинки берём из public и кладём рядом: превью раздаётся из design-variants.
fs.mkdirSync(path.join(dir, 'img'), { recursive: true });
const img = src => {
  const name = src.replaceAll('/', '-');
  fs.copyFileSync(path.join(root, 'public/assets/img', src), path.join(dir, 'img', name));
  return `img/${name}`;
};

function frontMatter(slug) {
  const raw = fs.readFileSync(path.join(root, `src/posts/${slug}.md`), 'utf8');
  const [, head, ...rest] = raw.split(/^---$/m);
  const title = head.match(/^title: '?(.*?)'?$/m)[1];
  const description = head.match(/^description: >-\n((?: {2}.*\n)+)/m)[1].replace(/\s+/g, ' ').trim();
  return { title, description, body: rest.join('---') };
}

const posts = [
  ['2026-06-15-session-storage-use-cases', 'JavaScript', 'session-storage-use-cases.png'],
  ['2026-02-26-claude-ai-easier-to-sign-up', 'Инструменты', 'claude.png'],
  ['2026-02-21-pingometr-swiftbar', 'Проекты', 'swiftbar-pingometr.png'],
  ['2017-11-24-contenteditable-placeholder', 'CSS', 'contenteditable.jpg'],
  ['2017-08-07-how-to-name-variables', 'JavaScript', 'variables/variables.jpg'],
  ['2017-08-05-smooth-native-scroll', 'JavaScript', 'scroll/scrollbar-windows.jpg'],
  ['2017-07-15-text-decoration-skip', 'CSS', 'text-decoration/preview.png'],
  ['2017-04-19-git-default-editor', 'Инструменты', null],
  ['2017-03-15-migrate-to-vs-studio-code', 'Инструменты', 'vscode/icon-dribbble.png'],
  ['2016-12-08-detect-page-lang-in-css', 'CSS', null],
  ['2016-11-30-remove-duplicates-from-array', 'JavaScript', 'tips/array_uniq.jpg'],
].map(([slug, topic, cover]) => ({
  kind: 'post', slug, topic, date: slug.slice(0, 10), cover: cover && img(cover), ...frontMatter(slug),
  url: slug.startsWith('2026-06-15') ? 'post.html' : `${site}/posts/${slug.slice(11)}/`,
}));

// Тексты для Телеграма — временные, собраны из существующих заметок и проектов.
const telegram = [
  { date: '2026-06-15', text: 'Нашёл хорошее применение sessionStorage: отложенное действие после авторизации через редирект. Разобрал в заметке.' },
  { date: '2026-03-04', text: 'Сделал солвер замков для Gothic 1 Remake: подбирает последовательность поворотов отмычки. gothic-lockpick.com' },
  { date: '2026-02-21', text: 'Pingometr для SwiftBar показывает задержку, потери пакетов и стабильность сети прямо в меню-баре macOS. Работает и под VPN.' },
].map(t => ({ kind: 'tg', topic: 'Telegram', url: 'https://t.me/ymatuhin', ...t }));

const projects = JSON.parse(fs.readFileSync(path.join(root, 'src/data/featuredProjects.json'), 'utf8'));
const projectCover = { 'Pingometr для SwiftBar': 'swiftbar-pingometr.png' };
const topics = ['JavaScript', 'CSS', 'Инструменты', 'Проекты'];
const date = d => new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).replace(' г.', '');

const icon = {
  telegram: '<path d="M21.5 4.5 2.8 11.7c-.8.3-.8 1.4 0 1.6l4.7 1.5 1.8 5.6c.2.7 1.1.9 1.6.4l2.7-2.6 4.6 3.4c.6.4 1.4.1 1.6-.6L22.9 5.7c.2-.8-.6-1.5-1.4-1.2Z"/><path d="m7.5 14.8 9.8-6.6-7.4 7.9"/>',
  x: '<path d="M4 4h4.5L20 20h-4.5zM19.5 4l-6.4 7M4.5 20l6.4-7"/>',
  rss: '<path d="M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14"/><circle cx="6" cy="18" r="1.2"/>',
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.1-1.3-.3-2.5-1-3.5.3-1.2.3-2.4 0-3.5 0 0-1 0-3 1.5a12 12 0 0 0-8 0C6 2 5 2 5 2c-.3 1.2-.3 2.4 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.4.5-.7 1-.9 1.7-.2.6-.2 1.2-.1 1.8v4M9 18c-4.5 2-5-2-7-2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  vk: '<path d="M3 7c.2 6 3.6 10 9 10h.5v-3.5c2 .2 3.4 1.6 4 3.5H20c-.8-2.8-2.8-4.3-4-4.9 1.2-.7 3-2.5 3.4-5.1h-2.7c-.6 2.1-2.3 4-4.2 4.2V7H10v7.2C8.4 13.8 6.4 11.8 6.3 7Z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.8 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.2L4 20.5l1.3-4.7A8 8 0 1 1 21 12Z"/>',
  heart: '<path d="M12 20s-7.5-4.6-9.2-9.3C1.7 7.5 3.8 4.5 7 4.5c2 0 3.6 1.2 5 3 1.4-1.8 3-3 5-3 3.2 0 5.3 3 4.2 6.2C19.5 15.4 12 20 12 20Z"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
};
const svg = (name, label = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"${label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'}>${icon[name]}</svg>`;

const logo = '<a class="logo" href="index.html" aria-label="Юрий Матюхин — главная"><span class="g-v">&gt;</span>ym<span class="caret" aria-hidden="true">_</span></a>';

function header(active) {
  const cur = name => (active === name ? ' aria-current="page"' : '');
  return `<header class="site-header">
${logo}
<nav class="main-nav" aria-label="Разделы">
  <button class="nav-item" popovertarget="menu-posts"${cur('posts')}>заметки ${svg('down')}</button>
  <div class="menu" id="menu-posts" popover><a href="posts.html">все заметки</a>${topics.map(t => `<a href="posts.html?topic=${encodeURIComponent(t)}">${t.toLowerCase()}</a>`).join('')}<a href="posts.html?topic=Telegram">из телеграма</a></div>
  <button class="nav-item" popovertarget="menu-projects">проекты ${svg('down')}</button>
  <div class="menu" id="menu-projects" popover>${projects.map(p => `<a href="${esc(p.link)}">${esc(p.name)} ↗</a>`).join('')}<a href="index.html#projects">все проекты</a></div>
  <a class="nav-item" href="about.html"${cur('about')}>обо мне</a>
  <a class="nav-item" href="contact.html"${cur('contact')}>контакты</a>
</nav>
<div class="tools">
  <a class="icon-btn" href="https://t.me/ymatuhin">${svg('telegram', 'Телеграм')}</a>
  <a class="icon-btn" href="https://twitter.com/ymatuhin">${svg('x', 'X (Твиттер)')}</a>
  <a class="icon-btn" href="${site}/feed.xml">${svg('rss', 'RSS')}</a>
  <a class="icon-btn" href="https://github.com/ymatuhin">${svg('github', 'GitHub')}</a>
  <button class="nav-item lang" popovertarget="menu-lang" aria-label="Язык: русский">ru ${svg('down')}</button>
  <div class="menu" id="menu-lang" popover><a href="index.html" aria-current="true">русский</a><a href="${site}/en/" hreflang="en" lang="en">english</a></div>
  <button class="icon-btn theme-toggle" type="button" aria-label="Тёмная тема" aria-pressed="false">${svg('moon')}${svg('sun')}</button>
</div>
</header>`;
}

function footer() {
  return `<footer class="site-footer">
<div class="footer-grid">
  <div class="footer-about">${logo}<p>Заметки о фронтенде, инструментах и небольших проектах. С 2013 года.</p>
    <div class="footer-social"><a class="icon-btn" href="https://t.me/ymatuhin">${svg('telegram', 'Телеграм')}</a><a class="icon-btn" href="https://twitter.com/ymatuhin">${svg('x', 'X (Твиттер)')}</a><a class="icon-btn" href="https://github.com/ymatuhin">${svg('github', 'GitHub')}</a><a class="icon-btn" href="mailto:ym@ymatuhin.ru">${svg('mail', 'Почта')}</a></div></div>
  <nav aria-label="Заметки"><h2>заметки</h2>${topics.map(t => `<a href="posts.html?topic=${encodeURIComponent(t)}">${t}</a>`).join('')}</nav>
  <nav aria-label="Проекты"><h2>проекты</h2>${projects.slice(0, 4).map(p => `<a href="${esc(p.link)}">${esc(p.name)}</a>`).join('')}</nav>
  <nav aria-label="Страницы"><h2>страницы</h2><a href="about.html">Обо мне</a><a href="contact.html">Контакты</a><a href="${site}/feed.xml">RSS</a></nav>
</div>
<div class="footer-bottom"><span>© 2013–2026 Юрий Матюхин</span><span class="mono muted">// ymatuhin.ru</span><a href="${site}/en/" hreflang="en">english ↗</a></div>
</footer>`;
}

function page(file, title, body, active = '') {
  fs.writeFileSync(path.join(dir, file), `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${title}</title>
<script>{const t=localStorage.getItem('wf-theme');if(t)document.documentElement.dataset.theme=t}</script>
<link rel="stylesheet" href="style.css">
<script src="script.js" defer></script>
</head>
<body>
<a class="skip" href="#main">К содержимому</a>
${header(active)}
<main id="main">
${body}
</main>
${footer()}
</body>
</html>
`);
}

function card(p, { lead = false, tall = false, plain = false } = {}) {
  if (p.kind === 'tg') return `<article class="card tg" data-topic="Telegram">
  <div class="card-meta"><span class="tg-badge">${svg('telegram')}telegram</span><time datetime="${p.date}">${date(p.date)}</time></div>
  <p class="tg-text">${esc(p.text)}</p>
  <a class="card-link more" href="${p.url}">открыть в телеграме ↗</a>
</article>`;
  const media = p.cover && !plain ? `<img class="card-img" src="${p.cover}" alt="" loading="lazy">` : '';
  return `<article class="card${lead ? ' lead' : ''}${tall ? ' tall' : ''}${media ? '' : ' text-only'}" data-topic="${p.topic}">
  ${media}<div class="card-meta"><time datetime="${p.date}">${date(p.date)}</time><span class="topic">${p.topic.toLowerCase()}</span></div>
  <h3><a class="card-link" href="${p.url}">${esc(p.title)}</a></h3>
  <p>${esc(p.description)}</p>
  <span class="more" aria-hidden="true">читать →</span>
</article>`;
}

const heading = (num, text, extra = '') => `<div class="section-head"><h2><span class="num">${num}</span>${text}</h2>${extra}</div>`;

// Главная
const projectArt = ['', '', '<span class="art-balls">● <span class="g-o">●</span> <span class="g-g">●</span><br><span class="g-v">●</span> ○ ●</span>', ''];
page('index.html', 'Юрий Матюхин — фронтенд-разработчик', `
<section class="hero">
  <h1 class="hero-title"><span class="g-o">=&gt;</span>юрий матюхин<span class="g-g">==</span><span class="g-v">{</span><br>делаю <img class="hero-photo" src="${img('me.jpg')}" alt="" width="640" height="960"> интерфейсы<span class="g-v">}</span><span class="g-p">..</span><br>пишу про <a href="posts.html?topic=JavaScript">javascript</a><span class="g-g">~=</span><a href="posts.html?topic=CSS">css</a><span class="g-p">*</span><br>и <a href="posts.html?topic=${encodeURIComponent('Инструменты')}">инструменты</a><span class="g-o">;</span></h1>
  <p class="hero-note">Веду фронтенд в <a href="https://lifehacker.ru/">Лайфхакере</a> и <a href="https://burninghut.ru/">Burning Hut</a>. Записываю, что пригодилось в работе. <span class="mono muted">// с 2013 года</span></p>
</section>

<section class="block" aria-labelledby="latest-title">
  ${heading('01', '<span id="latest-title">свежие заметки</span>')}
  <div class="latest">
    ${card(posts[0], { lead: true })}
    <div class="latest-col">${card(posts[1])}${card(posts[2])}</div>
    <div class="latest-col tg-col" aria-label="Посты из Телеграма">${telegram.map(t => card(t)).join('')}</div>
  </div>
  <a class="see-all" href="posts.html">все заметки <span aria-hidden="true">→</span></a>
</section>

<section class="block" id="projects" aria-labelledby="projects-title">
  ${heading('02', '<span id="projects-title">проекты</span>', '<span class="mono muted">// сделал и пользуюсь</span>')}
  <div class="projects">${projects.slice(0, 4).map((p, i) => {
    const cover = p.cover ? img(p.cover) : projectCover[p.name] && img(projectCover[p.name]);
    return `<article class="card project">${cover ? `<img class="card-img" src="${cover}" alt="" loading="lazy">` : `<div class="card-img art" aria-hidden="true">${projectArt[i]}</div>`}
    <h3><a class="card-link" href="${esc(p.link)}">${esc(p.name)}</a></h3><p>${esc(p.summary)}</p><span class="more" aria-hidden="true">открыть ↗</span></article>`;
  }).join('')}</div>
  <a class="see-all" href="https://github.com/ymatuhin">все проекты <span aria-hidden="true">→</span></a>
</section>

<section class="subscribe" aria-labelledby="sub-title">
  <div class="subscribe-inner">
    ${heading('03', '<span id="sub-title">подписка</span>')}
    <div class="sub-half sub-tg">
      <span class="tg-badge">${svg('telegram')}telegram</span>
      <h3>Короткие мысли и находки — в телеграм-канале</h3>
      <a class="button tg-button" href="https://t.me/ymatuhin">${svg('telegram')}подписаться на @ymatuhin</a>
    </div>
    <form class="sub-half sub-mail" action="#" novalidate>
      <span class="mono muted">// почта</span>
      <h3>Новые заметки — письмом, без рекламы</h3>
      <label class="field">${svg('mail')}<span class="visually-hidden">Почта</span><input type="email" name="email" placeholder="почта@пример.ru" autocomplete="email" required><button class="send" type="submit">отправить</button></label>
      <p class="form-status" role="status"></p>
    </form>
  </div>
</section>`);

// Все заметки
const feed = [...posts, ...telegram].sort((a, b) => b.date.localeCompare(a.date));
const tallAt = new Set([1, 6, 9]);
page('posts.html', 'Заметки — Юрий Матюхин', `
<section class="page-head">
  <h1>заметки<span class="g-v">[</span><span class="count">${feed.length}</span><span class="g-v">]</span></h1>
  <div class="filters" role="group" aria-label="Темы" hidden>${['Все', ...topics, 'Telegram'].map((t, i) => `<button type="button" data-filter="${t}" aria-pressed="${i === 0}">${t === 'Telegram' ? `${svg('telegram')}telegram` : t.toLowerCase()}</button>`).join('')}</div>
</section>
<section class="block feed-block">
  <h2 class="feed-title"><span class="g-o">//</span> <span class="feed-name">все категории</span></h2>
  <div class="feed">${feed.map((p, i) => card(p, { tall: tallAt.has(i), plain: i === 4 })).join('')}</div>
  <p class="empty" hidden>В этой теме пока пусто.</p>
  <nav class="pager" aria-label="Страницы списка"><a href="posts.html" aria-current="page">1</a><a href="${site}/posts/">2</a><a href="${site}/posts/">3</a><span aria-hidden="true">…</span><a href="${site}/posts/">8</a><a class="next" href="${site}/posts/">дальше →</a></nav>
</section>`, 'posts');

// Заметка
const lead = posts[0];
let body = lead.body
  .replace('{{ description }}', lead.description)
  .replace(/{% mediaImage[^%]*%}\n?/, '');
let html = new MarkdownIt().render(body);
const toc = [];
html = html
  .replace(/<h2>(.*?)<\/h2>/g, (_, text) => {
    const id = `part-${toc.length + 1}`;
    toc.push([id, text]);
    return `<h2 id="${id}">${text}<a class="anchor" href="#${id}" aria-label="Ссылка на раздел">#</a></h2>`;
  })
  .replace(/<pre><code class="language-(\w+)">/, '<div class="code"><div class="code-bar"><span>$1</span><button class="copy" type="button" hidden>копировать</button></div><pre><code>')
  .replace('</code></pre>', '</code></pre></div>');
// Вставка перед n-м абзацем: сноска с position: absolute встаёт на поле вровень с его началом.
const beforeParagraph = (source, n, insert) => {
  let at = -1;
  for (let k = 0; k < n; k++) at = source.indexOf('<p>', at + 1);
  return source.slice(0, at) + insert + source.slice(at);
};
// Сноски — пояснения к терминам. Их текст — заготовка для проверки автором; цитата — из самой заметки.
html = beforeParagraph(html, 4, '<blockquote class="pull"><p>«Нам не нужно, чтобы это утекало в другие вкладки».</p></blockquote>');
html = beforeParagraph(html, 3, '<aside class="sidenote"><span class="g-v">*</span> Данные в <code>sessionStorage</code> переживают перезагрузку и редирект, но другие вкладки их не видят.</aside>');
html = beforeParagraph(html, 2, '<aside class="sidenote"><span class="g-v">*</span> <code>postMessage</code> передаёт данные между окнами, в том числе открытыми с разных доменов.</aside>');
const related = [posts[3], posts[5], posts[6]];
page('post.html', `${lead.title} — Юрий Матюхин`, `
<article class="article">
  <header class="article-head">
    <a class="topic-link" href="posts.html?topic=JavaScript"><span class="g-o">#</span>javascript</a>
    <h1>${esc(lead.title)}</h1>
    <div class="article-meta"><span>${svg('clock')}<time datetime="${lead.date}">${date(lead.date)}</time></span><a href="#discuss">${svg('chat')}обсудить</a><span>2 минуты чтения</span></div>
  </header>
  <figure class="article-cover"><img src="${lead.cover}" alt="Обложка заметки про sessionStorage" width="1672" height="941"><figcaption><span class="g-v">↗</span> У каждой вкладки своё хранилище: закрыли вкладку — данные исчезли.</figcaption></figure>
  <div class="article-body">
    <nav class="toc" aria-label="Содержание"><span class="toc-label">// содержание</span><a href="#intro"><span class="num">01</span>Вступление</a>${toc.map(([id, t], i) => `<a href="#${id}"><span class="num">0${i + 2}</span>${t}</a>`).join('')}<a href="#discuss"><span class="num">0${toc.length + 2}</span>Обсуждение</a></nav>
    <div class="prose" id="intro">${html}</div>
    <div class="article-actions">
      <button class="like" type="button" aria-label="Нравится, можно нажать несколько раз">${svg('heart')}<span class="like-count">0</span><span class="like-plus" aria-hidden="true">+1</span></button>
      <span class="share-label">поделиться</span>
      <a class="icon-btn" href="https://t.me/share/url?url=${encodeURIComponent(`${site}/posts/session-storage-use-cases/`)}">${svg('telegram', 'Поделиться в Телеграме')}</a>
      <a class="icon-btn" href="https://twitter.com/intent/tweet?url=${encodeURIComponent(`${site}/posts/session-storage-use-cases/`)}">${svg('x', 'Поделиться в X')}</a>
      <a class="icon-btn" href="https://vk.com/share.php?url=${encodeURIComponent(`${site}/posts/session-storage-use-cases/`)}">${svg('vk', 'Поделиться во ВКонтакте')}</a>
      <button class="icon-btn copy-link" type="button" hidden>${svg('link', 'Скопировать ссылку')}</button>
      <span class="copy-status" role="status"></span>
    </div>
    <aside class="cta-small"><span class="tg-badge">${svg('telegram')}</span><p>Новые заметки и короткие посты — в телеграм-канале.</p><a href="https://t.me/ymatuhin">подписаться ↗</a></aside>
    <section class="discuss" id="discuss" aria-labelledby="discuss-title">
      <h2 id="discuss-title"><span class="num">//</span>обсуждение</h2>
      <div class="giscus-mock">
        <div class="reactions" aria-label="Реакции">${['👍', '❤️', '🚀', '👀'].map(e => `<button type="button" aria-pressed="false">${e}</button>`).join('')}</div>
        <p class="muted">Комментариев пока нет. Можно начать — через GitHub, без отдельной регистрации на сайте.</p>
        <label class="comment-box"><span class="visually-hidden">Комментарий</span><textarea rows="4" placeholder="Что думаете?"></textarea></label>
        <div class="comment-foot"><span class="mono muted">giscus · github discussions</span><button class="button" type="button">${svg('github')}войти через github</button></div>
      </div>
    </section>
  </div>
</article>
<section class="block related" aria-labelledby="related-title">
  ${heading('→', '<span id="related-title">может быть интересно</span>')}
  <div class="related-grid">${related.map(p => card(p)).join('')}</div>
</section>`, 'posts');

// Обо мне
page('about.html', 'Обо мне — Юрий Матюхин', `
<section class="about">
  <div class="about-text">
    <span class="mono muted">// привет</span>
    <h1>я юра<span class="g-p">.</span> делаю интерфейсы<span class="g-v">;</span></h1>
    <p>Веду фронтенд в <a href="https://lifehacker.ru/">Лайфхакере</a> и <a href="https://burninghut.ru/">Burning Hut</a>. Пишу про разработку, делюсь кодом и мыслями.</p>
    <p>Живу в Брянской области. Этот сайт — моя записная книжка с 2013 года: приёмы, которые пригодились в работе, и грабли, на которые уже наступил.</p>
    <ol class="numbered"><li><a href="posts.html">Заметки</a> о JavaScript, CSS и инструментах</li><li><a href="index.html#projects">Небольшие проекты</a>, которыми пользуюсь сам</li><li><a href="contact.html">Контакты</a>, если хочется обсудить</li></ol>
  </div>
  <figure class="about-photo"><img src="${img('me.jpg')}" alt="Юрий Матюхин" width="640" height="960"><figcaption class="mono muted">// юрий матюхин, фронтенд-разработчик</figcaption></figure>
</section>`, 'about');

// Контакты
const contacts = [
  ['написать', [['Телеграм', '@ymatuhin', 'https://t.me/ymatuhin'], ['Почта', 'ym@ymatuhin.ru', 'mailto:ym@ymatuhin.ru']]],
  ['код', [['GitHub', 'ymatuhin', 'https://github.com/ymatuhin']]],
  ['соцсети', [['X (Твиттер)', '@ymatuhin', 'https://twitter.com/ymatuhin']]],
  ['подписка', [['Телеграм-канал', 't.me/ymatuhin', 'https://t.me/ymatuhin'], ['RSS', 'ymatuhin.ru/feed.xml', `${site}/feed.xml`]]],
];
page('contact.html', 'Контакты — Юрий Матюхин', `
<section class="contact">
  <div><span class="mono muted">// на связи</span><h1>контакты<span class="g-o">;</span></h1><p>О коде, совместном проекте или хорошей идее.</p></div>
  <dl class="contact-types">${contacts.map(([type, items], i) => `<div><dt><span class="num">0${i + 1}</span>${type}</dt>${items.map(([name, value, href]) => `<dd><span class="muted">${name}</span><a href="${href}">${value}</a></dd>`).join('')}</div>`).join('')}</dl>
</section>`, 'contact');

// 404
page('404.html', 'Страница не найдена — Юрий Матюхин', `
<section class="not-found">
  <p class="glitch" data-text="404" aria-hidden="true">404</p>
  <p class="glyph-face" aria-hidden="true">(⊙_⊙)<span class="g-o">⚠</span></p>
  <h1>Такой страницы нет<span class="g-p">.</span></h1>
  <pre class="error-log" aria-label="Сообщение об ошибке"><span class="g-p">✗</span> GET <span class="g-g">/эта-страница</span> → 404
  <span class="muted">at ymatuhin.ru</span>
  <span class="muted">// переехала или её никогда не было</span></pre>
  <p class="nf-links"><a class="button" href="index.html">на главную</a><a href="posts.html">все заметки →</a></p>
</section>`);

console.log(`wireframe: 6 страниц, ${posts.length} заметок, ${telegram.length} поста из Телеграма`);
