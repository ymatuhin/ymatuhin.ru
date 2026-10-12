const variants = [
  { id: 'jetset', name: 'Experimental Jetset', note: 'Чёрно-белый текстовый плакат. Имя и профессия образуют один крупный блок; заметки собраны в компактный двухколоночный каталог.' },
  { id: 'spin', name: 'Tony Brook / SPIN', note: 'Монограмма ЮМ становится главным изображением. Синий, свободное поле и один крупный материал рядом с вертикальным списком остальных.' },
  { id: 'borsche', name: 'Bureau Borsche', note: 'Плотная афиша: предельно крупное имя, красный, контраст сжатого заголовка и мелкого служебного текста. Заметки образуют полосу анонсов.' },
  { id: 'north', name: 'North', note: 'Блог как культурная институция: жёлтый титульный блок, крупные рубрики-навигация и контрастные цветовые поля с чёткой иерархией.' },
  { id: 'muller', name: 'Josef Müller-Brockmann', note: 'Асимметричная швейцарская сетка. Круг и типографика уравновешены по двум осям, даты вынесены в отдельную колонку.' },
  { id: 'crouwel', name: 'Wim Crouwel', note: 'Экранный каталог: модульная монограмма, техническая сетка, моноширинные подписи и индекс материалов. Буквы построены из одной квадратной ячейки.' },
  { id: 'vignelli', name: 'Massimo Vignelli', note: 'Редакционная система: красный логотип, сильные горизонтальные линии, антиква в тексте и спокойный ритм публикаций. Иерархия строится размером и пространством.' },
];
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const { posts, projects } = DATA;
const date = value => new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(value));
const bio = `Веду фронтенд в <a href="https://lifehacker.ru/">Лайфхакере</a> и <a href="https://burninghut.ru/">Горящей избе</a>. Здесь складываю приёмы, которые пригодились в работе, и грабли, на которые уже наступил.`;
const nav = () => `<nav aria-label="Разделы сайта"><a href="#notes">Заметки</a><a href="#projects">Проекты</a><a href="https://ymatuhin.ru/resume/">Обо мне</a></nav>`;
const social = () => `<div class="social"><a href="https://github.com/ymatuhin">GitHub</a><a href="https://t.me/ymatuhin">Telegram</a><a href="mailto:ym@ymatuhin.ru">Почта</a><a href="https://ymatuhin.ru/feed.xml">RSS</a></div>`;
const footer = () => `<footer><span>Юрий Матюхин<br>Брянская область, Россия</span>${social()}<span>Пишу с 2013 года</span></footer>`;
const meta = p => `<time datetime="${p.date}">${date(p.date)}</time>`;
const entry = (p, desc = true) => `<article class="entry">${meta(p)}<h3><a href="${p.url}">${esc(p.title)}</a></h3>${desc ? `<p>${esc(p.description)}</p>` : ''}</article>`;
const projectList = () => `<section class="projects" id="projects"><div class="section-head"><h2>Проекты</h2><p>Небольшие сервисы и игры,<br>которые живут сами по себе.</p></div><div class="project-list">${projects.map(p => `<article><h3><a href="${p.link}">${esc(p.name)}</a></h3><p>${esc(p.summary)}</p></article>`).join('')}</div></section>`;
const archive = () => `<a class="archive" href="https://ymatuhin.ru/posts/">Все заметки</a>`;

function VariantJetset() {
  return `<header class="topbar"><a href="https://ymatuhin.ru/">ymatuhin.ru</a>${nav()}</header><main id="content"><section class="jet-hero"><h1>Юрий<br>Матюхин<span class="amp">&</span><span class="occupation">фронтендер<br>обыкновенный.</span></h1><div class="jet-intro"><p>${bio}</p><p>Заметки о разработке,<br>инструментах и жизни.</p>${social()}</div></section><section id="notes" class="jet-notes"><div class="section-head"><h2>Написано<br>по делу.</h2>${archive()}</div><div class="entries">${posts.map(p => entry(p, false)).join('')}</div></section>${projectList()}</main>${footer()}`;
}
function VariantSpin() {
  return `<header class="topbar"><a href="https://ymatuhin.ru/">Юрий Матюхин</a>${nav()}</header><main id="content"><section class="spin-hero"><div class="spin-mark" aria-hidden="true"><span>Ю</span><span>М</span></div><div class="spin-intro"><h1>Делаю сайты.<br>Пишу заметки.</h1><p>${bio}</p><a href="#notes">Читать заметки ↓</a></div></section><section id="notes" class="spin-notes"><div class="section-head"><h2>В работе<br>пригодилось.</h2>${archive()}</div><div class="spin-feed"><div class="spin-feature">${entry(posts[0])}</div><div>${posts.slice(1).map(p => entry(p, false)).join('')}</div></div></section>${projectList()}</main>${footer()}`;
}
function VariantBorsche() {
  return `<header class="topbar"><a href="https://ymatuhin.ru/">ymatuhin.ru</a><span>Личный блог о разработке</span>${nav()}</header><main id="content"><section class="borsche-hero"><h1><span>ЮРИЙ</span><span>МАТЮХИН</span></h1><div class="borsche-sub"><strong>ФРОНТЕНДЕР<br>ОБЫКНОВЕННЫЙ</strong><p>${bio}</p><span class="borsche-stamp">ПИШУ<br>С 2013</span></div></section><section id="notes" class="borsche-notes"><div class="section-head"><h2>Заметки</h2>${archive()}</div><div class="borsche-feed">${posts.map((p, i) => `<article class="poster">${meta(p)}<h3><a href="${p.url}">${esc(p.title)}</a></h3><span class="poster-topic">${['JavaScript', 'Инструменты', 'macOS', 'Код', 'Браузер', 'CSS'][i]}</span></article>`).join('')}</div></section>${projectList()}</main>${footer()}`;
}
function VariantNorth() {
  return `<header class="north-header"><a class="north-logo" href="https://ymatuhin.ru/">Юрий<br>Матюхин</a>${social()}</header><main id="content"><section class="north-hero"><h1>Фронтенд.<br>И всё, что<br>рядом.</h1><div><p>${bio}</p><p>Фронтендер обыкновенный.<br>Брянская область.</p></div></section><nav class="north-nav" aria-label="Разделы сайта"><a href="#notes">Заметки <span>↓</span></a><a href="#projects">Проекты <span>↓</span></a><a href="https://ymatuhin.ru/resume/">Обо мне <span>↗</span></a></nav><section class="north-notes" id="notes"><div class="section-head"><h2>Из практики</h2>${archive()}</div><div class="north-feed">${posts.map(p => entry(p)).join('')}</div></section>${projectList()}</main>${footer()}`;
}
function VariantMuller() {
  return `<header class="topbar"><a href="https://ymatuhin.ru/">Юрий Матюхин<br>фронтенд-разработчик</a>${nav()}</header><main id="content"><section class="muller-hero"><div class="muller-disc" aria-hidden="true"></div><h1>Заметки<br>о фронтенде<br>и не только.</h1><p>${bio}</p><span class="muller-caption">Личный опыт<br>с 2013 года</span></section><section id="notes" class="muller-notes"><div class="section-head"><h2>Избранные<br>заметки</h2>${archive()}</div><div>${posts.map(p => entry(p, false)).join('')}</div></section>${projectList()}</main>${footer()}`;
}
function modularMark() {
  const rows = ['1000111001000001','1001000101100011','1001000101010101','1111000101001001','1001000101000001','1001000101000001','1000111001000001'];
  return `<div class="pixel-mark" aria-hidden="true">${rows.join('').split('').map(n => `<i${n === '1' ? ' class="lit"' : ''}></i>`).join('')}</div>`;
}
function VariantCrouwel() {
  return `<header class="crouwel-header"><a href="https://ymatuhin.ru/">ymatuhin.ru</a><span>Разработка / Заметки / Инструменты</span><a href="https://ymatuhin.ru/feed.xml">RSS</a></header><main id="content"><section class="crouwel-hero"><div class="crouwel-identity">${modularMark()}<h1>Юрий Матюхин</h1><p>Фронтендер обыкновенный</p></div><div class="crouwel-info"><span>Личный сайт</span><p>${bio}</p>${nav()}${social()}</div></section><section id="notes" class="crouwel-notes"><div class="section-head"><h2>Каталог заметок</h2>${archive()}</div><div class="crouwel-feed">${posts.map((p, i) => `<article class="entry"><span class="catalog-number">${String(i + 1).padStart(2, '0')}</span>${meta(p)}<h3><a href="${p.url}">${esc(p.title)}</a></h3><p>${esc(p.description)}</p></article>`).join('')}</div></section>${projectList()}</main>${footer()}`;
}
function VariantVignelli() {
  return `<header class="vignelli-header"><a href="https://ymatuhin.ru/">Юрий Матюхин.</a><span>Личный сайт<br>фронтенд-разработчика</span></header><div class="vignelli-nav">${nav()}${social()}</div><main id="content"><section class="vignelli-hero"><h1>Фронтендер<br>обыкновенный.</h1><div><p>${bio}</p><p>Пишу с 2013 года.<br>Живу в Брянской области.</p></div></section><section class="vignelli-notes" id="notes"><div class="section-head"><h2>Заметки</h2>${archive()}</div><div class="vignelli-feed"><div class="vignelli-feature">${entry(posts[0])}</div><div>${posts.slice(1).map(p => entry(p)).join('')}</div></div></section>${projectList()}</main>${footer()}`;
}
const renderers = { jetset: VariantJetset, spin: VariantSpin, borsche: VariantBorsche, north: VariantNorth, muller: VariantMuller, crouwel: VariantCrouwel, vignelli: VariantVignelli };
const select = document.querySelector('#variant');
select.innerHTML = variants.map((v, i) => `<option value="${v.id}">${i + 1} / 7 — ${v.name}</option>`).join('');
let current;
function render(id, updateUrl = true) {
  current = variants.find(v => v.id === id) || variants[0];
  document.body.dataset.variant = current.id;
  document.querySelector('#page').innerHTML = renderers[current.id]();
  document.title = `${current.name} — Юрий Матюхин`;
  select.value = current.id;
  document.querySelector('#concept-title').textContent = current.name;
  document.querySelector('#concept-text').textContent = current.note;
  if (updateUrl) {
    const url = new URL(location.href);
    url.searchParams.set('variant', current.id);
    url.hash = '';
    history.pushState(null, '', url);
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function cycle(direction) { render(variants[(variants.indexOf(current) + direction + variants.length) % variants.length].id); }
document.querySelector('#previous').addEventListener('click', () => cycle(-1));
document.querySelector('#next').addEventListener('click', () => cycle(1));
select.addEventListener('change', () => render(select.value));
document.querySelector('#details').addEventListener('click', event => {
  const panel = document.querySelector('#concept');
  panel.hidden = !panel.hidden;
  event.currentTarget.setAttribute('aria-expanded', String(!panel.hidden));
});
document.addEventListener('keydown', event => {
  if (event.target.closest('input, textarea, select, [contenteditable]') || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); cycle(event.key === 'ArrowLeft' ? -1 : 1); }
  if (event.key === 'Escape') { document.querySelector('#concept').hidden = true; document.querySelector('#details').setAttribute('aria-expanded', 'false'); }
});
window.addEventListener('popstate', () => render(new URLSearchParams(location.search).get('variant'), false));
render(new URLSearchParams(location.search).get('variant'), false);
