import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const source = fs.readFileSync(path.join(dir, '../studio-variants/author.html'), 'utf8');
const posts = [...source.matchAll(/<article class="note-card [^"]*" data-topic="([^"]+)">[\s\S]*?<time>(.*?)<\/time>[\s\S]*?<a class="card-link" href="([^"]+)">(.*?)<\/a><\/h3><p>(.*?)<\/p>/g)].map(m => ({topic:m[1], year:m[2], url:m[3], title:m[4], description:m[5]}));
posts.unshift({topic:'JavaScript', year:'2026', url:'https://ymatuhin.ru/posts/session-storage-use-cases/', title:'Хороший случай для использования sessionStorage', description:'Когда данные нужны одной вкладке и должны исчезнуть вместе с ней.'});
if (posts.length !== 7) throw new Error(`Expected 7 source posts, got ${posts.length}`);
const projects = JSON.parse(fs.readFileSync(path.join(dir, '../../src/data/featuredProjects.json'), 'utf8'));
const variants = [
  {file:'index.html', id:'syntax', name:'Синтаксис', description:'Крупная типографика, цветные скобки и спокойная журнальная сетка.'},
  {file:'atelier.html', id:'atelier', name:'Свободная сетка', description:'Личная подача, портрет в заголовке и свободная композиция обложек.'},
  {file:'margins.html', id:'margins', name:'Поля', description:'Боковая навигация, моноширинный заголовок и заметки на полях.'},
];
const intro = 'Веду фронтенд в <a href="https://lifehacker.ru/">Лайфхакере</a> и <a href="https://burninghut.ru/">Burning Hut</a>. Пишу о коде, инструментах и деталях, из которых складывается хороший интерфейс.';
const art = [
  '<div class="storage-tabs"><span>вкладка 1</span><span>вкладка 2</span></div><div class="storage-code"><span class="violet">session</span><br>Storage<span class="coral">.</span><br><span class="storage-braces">{ <span>своё</span> }</span></div><span class="art-caption">Закрыли вкладку — начали с чистого листа.</span>',
  '<span class="ai-star">✳</span><span class="ai-caption">Чуть меньше<br>формальностей.</span><span class="art-caption">Claude AI / регистрация</span>',
  '<div class="ping-reading">12<span>ms</span></div><div class="signal">▂▃▂▅▃▂▂▃▆▂▃▂▂▅▃▂</div><span class="art-caption">Всё спокойно. Сеть под наблюдением.</span>',
  '<span class="editable">[<span>ваш текст<span class="coral">|</span></span>]</span><span class="art-caption">:empty::before</span>',
  '<span class="variable"><s>data</s><br><span class="green">userName</span></span><span class="art-caption">Хорошее имя объясняет код.</span>',
  '<span class="scroll-glyph">↓</span><span class="art-caption">behavior: <span class="violet">"smooth"</span></span>',
  '<span class="underline-word">Аа</span><span class="art-caption">Детали имеют значение.</span>',
];
function card(p, i) {
  return `<article class="note note-${i}" data-topic="${esc(p.topic)}">
    <div class="art art-${i}" aria-hidden="true">${art[i]}</div>
    <div class="note-copy"><div class="meta"><span>${p.topic}</span><time datetime="${p.year}">${p.year}</time></div>
    <h3><a href="${p.url}">${p.title}</a></h3><p>${p.description}</p></div>
  </article>`;
}
function header() {
  return `<header class="header"><a class="wordmark" href="#about" aria-label="Юрий Матюхин, обо мне">ю<span class="violet">/</span>м<span class="coral">.</span></a>
  <nav aria-label="Основная навигация"><a href="#notes">Заметки</a><a href="#projects">Проекты</a><a href="#about">Обо мне</a></nav>
  <a class="social" href="https://t.me/ymatuhin">Телеграм ↗</a></header>`;
}
function hero(id) {
  if (id === 'syntax') return `<section class="hero" id="about"><h1>Юрий Матюхин<br><span class="role"><span class="violet">&lt;</span>фронтенд<span class="violet">/&gt;</span><br class="mobile-break"> разработчик<span class="coral">.</span></span></h1><div class="hero-bottom"><p>${intro}</p><span class="hero-aside">Код, который пригодился.<br>Мысли, которые хочется сохранить.</span></div></section>`;
  if (id === 'atelier') return `<section class="hero" id="about"><h1>Юрий <img src="../home-directions/portrait.jpg" width="120" height="120" alt=""> Матюхин<span class="violet">*</span><br>Делаю. Разбираюсь.<br>Делюсь.</h1><div class="hero-bottom"><span class="hero-aside">* Фронтендер.<br>Люблю, когда всё работает.</span><p>${intro}</p></div></section>`;
  return `<section class="hero" id="about"><p class="hello">Привет, я Юра.</p><h1>Делаю интерфейсы<span class="violet">;</span><br>пишу о том,<br>как они устроены<span class="coral">.</span></h1><p class="bio">${intro}</p></section>`;
}
function notes(id) {
  const topics = ['Все', 'JavaScript', 'CSS и вёрстка', 'Мак и железо', 'Разное'];
  return `<section class="notes-section" id="notes"><div class="section-heading"><h2>${id === 'atelier' ? 'Из записной книжки' : 'Свежие заметки'}<span class="violet"> /</span></h2><a href="#archive">Архив</a></div>
  <div class="filters" role="group" aria-label="Темы заметок" hidden>${topics.map((t,i)=>`<button type="button" data-filter="${esc(t)}" aria-pressed="${i===0}">${t}</button>`).join('')}</div><p class="sr-only" role="status" id="result-count"></p>
  <div class="notes-grid">${posts.map(card).join('\n')}</div></section>`;
}
function projectSection() {
  const glyphs = ['<span class="green">▂▃▂▆▃▂</span>', 'чёт<span class="violet">/</span>нечет', '<span class="game-dots">● ● ●</span>', '<span class="coral">-webkit-</span>', '<span class="violet">← → ←</span>'];
  return `<section id="projects" class="projects-section"><div class="section-heading"><h2>Небольшие проекты<span class="green"> /</span></h2><span>Сделал и пользуюсь</span></div><div class="projects-grid">${projects.map((p,i)=>`<article class="project"><div class="project-art" aria-hidden="true">${glyphs[i]}</div><h3><a href="${esc(p.link)}">${esc(p.name)}</a></h3><p>${esc(p.summary)}</p></article>`).join('\n')}</div></section>`;
}
function archive() {
  const links = source.match(/<div class="archive-list">([\s\S]*?)<\/div>/)?.[1];
  if (!links) throw new Error('Source archive not found');
  return `<section class="archive-section" id="archive"><details><summary>Ещё заметки из архива <span class="violet">+</span></summary><div class="archive-list">${links}</div></details></section>`;
}
function footer() {
  return `<aside class="subscribe"><span class="subscribe-mark" aria-hidden="true">//</span><div><h2>Продолжим в Телеграме?</h2><p>Там тоже пишу о фронтенде и делюсь находками.</p></div><a href="https://t.me/ymatuhin">Читать @ymatuhin ↗</a></aside><footer><a class="wordmark" href="#top">ю<span class="violet">/</span>м<span class="coral">.</span></a><span>Юрий Матюхин © 2026</span><a href="https://github.com/ymatuhin">GitHub</a><a href="#top">Наверх ↑</a></footer>`;
}
for (const v of variants) {
  const side = v.id === 'margins' ? `<aside class="margin-note"><img src="../home-directions/portrait.jpg" width="72" height="72" alt="Юрий Матюхин"><p>Юрий Матюхин</p><span>Фронтенд и всё рядом.</span><nav aria-label="Разделы"><a href="#notes">Заметки</a><a href="#projects">Проекты</a><a href="#archive">Архив</a></nav><span class="aside-comment">// Записываю,<br>// чтобы не забыть.</span></aside>` : '';
  fs.writeFileSync(path.join(dir,v.file), `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${v.name} — Юрий Матюхин</title><meta name="description" content="${v.description}"><link rel="stylesheet" href="style.css"><script src="script.js" defer></script></head>
<body class="${v.id}" id="top"><a class="skip" href="#notes">К заметкам</a><div class="page">${header()}<div class="layout">${side}<main>${hero(v.id)}${notes(v.id)}${projectSection()}${archive()}</main></div>${footer()}</div>
<nav class="variant-nav" aria-label="Варианты дизайна"><span>По наброскам</span>${variants.map(x=>`<a href="${x.file}"${x.id===v.id?' aria-current="page"':''}>${x.name}</a>`).join('')}</nav></body></html>\n`);
}
console.log(`Built ${variants.length} designer-sketch variants, ${posts.length} featured notes and ${projects.length} projects each.`);
