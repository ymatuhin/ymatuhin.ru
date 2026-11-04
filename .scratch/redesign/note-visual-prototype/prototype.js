// Local, disposable interactions. There is no publication, account or remote write.
// Stage 06: the note and the list of notes are separate history entries, so Back returns to the list.
const params = new URLSearchParams(location.search);
// Disposable list study: three card compositions, the rail-only list, and the original.
const listLayouts = {
  cards: 'А: дата сверху; темы мини-заметок сверху, статей — под анонсом. Источники и внешние обсуждения — демонстрация.',
  contrast: 'Б: те же карточки; у статей добавлены миниатюры изображений.',
  grid: 'В: две колонки карточек; на узком экране — одна.',
  rail: 'Прежний список с темами справа — для сравнения.',
  original: 'Исходный список без правой колонки — для сравнения.',
};
const listLayout = value => Object.hasOwn(listLayouts, value) ? value : ['feed', 'dates'].includes(value) ? 'cards' : 'rail';
const discussionStyle = value => ['pair', 'group', 'split'].includes(value) ? value : 'pair';
const state = {
  view: params.get('view') === 'posts' ? 'posts' : 'note',
  list: listLayout(params.get('list')),
  discussion: discussionStyle(params.get('discussion')),
  tag: params.get('tag') || '',
  variant: 'B',
  look: 'editorial',
  font: 'open',
  scale: 'compact',
  palette: 'warm-brick',
  rhythm: 'balanced',
  headingSize: 'current',
  paragraphWidth: '768',
  tracking: 'slight',
  authorLayout: '31-12',
  sample: params.get('sample') || 'mini-personal',
  comments: params.get('comments') === '2' ? '2' : '0',
  related: ['0', '1', '2', '3'].includes(params.get('related')) ? params.get('related') : 'auto',
  separation: 'surface',
  reactions: 'sidebar',
  outdated: params.has('outdated') ? params.get('outdated') === '1' : null,
  updated: params.get('updated') === '1',
};
const viewKey = () => state.view === 'posts' ? `posts:${state.tag}:${state.list}:${state.discussion}` : `note:${state.sample}`;
let renderedKey = '';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const date = value => new Date(value + 'T12:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const authorText = 'Пишу о разработке, полезных находках и повседневной жизни.';
// Illustrative sources for fictional mini notes, not claims about actual reposts.
const miniSourceFixtures = { 'mini-link': 'telegram', 'mini-personal': 'x' };
const copyIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
const copiedIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m5 12 4 4L19 6"/></svg>';
const discussionIcon = '<svg class="discussion-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H9l-5 3v-6a7.5 7.5 0 0 1 8.5-12H13a7.5 7.5 0 0 1 7 7.5Z"/></svg>';

const outdatedMark = '<span class="outdated-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></svg>Устарело</span>';
const updatedMark = '<span class="updated-mark" title="Пример отметки обновления"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 7v5h-5M4 17v-5h5M6.1 6.1a8 8 0 0 1 13.2 3.2M4.7 14.7a8 8 0 0 0 13.2 3.2"/></svg><span>Обновлено <time datetime="2026-10-12">12 октября 2026</time></span></span>';

function addCodeCopyButtons() {
  page.querySelectorAll('.prose pre').forEach(pre => {
    const block = document.createElement('div');
    block.className = 'code-block';
    pre.before(block);
    block.append(pre);
    block.insertAdjacentHTML('afterbegin', `<div class="code-tools"><span class="copy-status" role="status"></span><button class="code-copy" type="button" data-copy-code aria-label="Скопировать код" title="Скопировать код">${copyIcon}</button></div>`);
  });
}

async function copyCode(button) {
  const block = button.closest('.code-block');
  const status = block.querySelector('.copy-status');
  clearTimeout(button.copyResetTimer);
  try {
    await navigator.clipboard.writeText(block.querySelector('pre').textContent);
    button.innerHTML = copiedIcon;
    button.setAttribute('aria-label', 'Скопировано');
    button.title = 'Скопировано';
    status.textContent = 'Скопировано';
  } catch {
    button.innerHTML = copyIcon;
    button.setAttribute('aria-label', 'Скопировать код');
    button.title = 'Скопировать код';
    status.textContent = 'Не удалось скопировать';
  }
  button.copyResetTimer = setTimeout(() => {
    button.innerHTML = copyIcon;
    button.setAttribute('aria-label', 'Скопировать код');
    button.title = 'Скопировать код';
    status.textContent = '';
  }, 2500);
}
// Editorial fixtures for this composition study, not a production extraction rule.
// A resource is included only when the same URL already occurs in the note.
const resourceFixtures = {
  long: [
    ['Документация AMP', 'https://www.ampproject.org/ru/docs/'],
    ['Валидатор AMP', 'https://validator.ampproject.org/'],
    ['Библиотека компонентов', 'https://www.ampproject.org/docs/reference/components'],
  ],
  title: [
    ['Демонстрация в CodePen', 'https://codepen.io/ymatuhin/pen/xrMxJz?editors=1100'],
    ['Предыдущая статья о проверке вёрстки', 'https://habrahabr.ru/company/2gis/blog/246831/'],
  ],
  links: [
    ['Git — простое руководство', 'http://rogerdudler.github.io/git-guide/index.ru.html'],
    ['Книга Pro Git', 'https://git-scm.com/book/ru/v1'],
    ['Интерактивный курс Git How To', 'https://githowto.com/ru'],
  ],
  'mini-link': [['Руководства по Git', 'https://ymatuhin.ru/posts/git_guidelines_in_russian/']],
};
const reactionTypes = [
  ['like', '👍', 'Нравится'], ['fire', '🔥', 'Огонь'],
  ['thinking', '🤔', 'Есть над чем подумать'], ['dislike', '👎', 'Не нравится'],
];
const reactionLimit = 10;
const reactionTotal = counts => Object.values(counts).reduce((sum, count) => sum + count, 0);
const reactionCounts = new Map();
function reactions(placement, sampleId = state.sample) {
  const counts = reactionCounts.get(sampleId) || {};
  const total = reactionTotal(counts);
  return `<section class="reactions reactions-${placement}" aria-label="Реакции на заметку">${placement === 'side' ? '<strong>Как вам?</strong>' : ''}<div class="reaction-buttons">${reactionTypes.map(([id, emoji, label]) => `<button class="reaction" data-reaction-note="${sampleId}" data-selected="${Boolean(counts[id])}" data-reaction="${id}" ${total >= reactionLimit ? 'disabled' : ''} aria-label="${label}: ${counts[id] || 0}" title="${label}"><span class="reaction-emoji" aria-hidden="true">${emoji}</span><span class="reaction-count" ${counts[id] ? '' : 'hidden'}>${counts[id] || ''}</span></button>`).join('')}</div></section>`;
}
function addReaction(button) {
  const sampleId = button.dataset.reactionNote;
  const id = button.dataset.reaction;
  const counts = reactionCounts.get(sampleId) || {};
  if (reactionTotal(counts) >= reactionLimit) return;
  counts[id] = (counts[id] || 0) + 1;
  reactionCounts.set(sampleId, counts);
  const label = reactionTypes.find(type => type[0] === id)[2];
  page.querySelectorAll(`[data-reaction-note="${sampleId}"][data-reaction="${id}"]`).forEach(copy => {
    copy.dataset.selected = 'true';
    copy.querySelector('.reaction-count').textContent = counts[id];
    copy.querySelector('.reaction-count').hidden = false;
    copy.setAttribute('aria-label', `${label}: ${counts[id]}`);
  });
  const total = reactionTotal(counts);
  page.querySelectorAll(`[data-reaction-note="${sampleId}"]`).forEach(copy => { copy.disabled = total >= reactionLimit; });
}
let samples;
let observer;
const page = document.querySelector('#page');
// Reserve the actual height of the fixed preview panel, including wrapped controls.
function reservePreviewSpace() {
  document.documentElement.style.setProperty('--preview-tools-height', `${document.querySelector('.prototype-tools').getBoundingClientRect().height}px`);
}
new ResizeObserver(reservePreviewSpace).observe(document.querySelector('.prototype-tools'));
document.documentElement.classList.toggle('clean', params.get('clean') === '1');
function contactIcon(name) {
  const shapes = {
    Telegram: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    GitHub: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.2-1.5 6.2-6.8A5.3 5.3 0 0 0 18.8 5a4.9 4.9 0 0 0-.1-3.6S17.5 1 14.8 2.8a13.4 13.4 0 0 0-7 0C5.1 1 3.9 1.4 3.9 1.4A4.9 4.9 0 0 0 3.8 5a5.3 5.3 0 0 0-1.4 3.7c0 5.3 3.2 6.5 6.2 6.8a3.4 3.4 0 0 0-.9 2.6V22"/>',
    'Почта': '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
    RSS: '<path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1" fill="currentColor"/>',
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shapes[name]}</svg>`;
}
function contactLinks() {
  return `<div class="author-links">${[['Telegram', 'https://t.me/ymatuhin'], ['GitHub', 'https://github.com/ymatuhin'], ['Почта', 'mailto:ym@ymatuhin.ru'], ['RSS', 'https://ymatuhin.ru/feed.xml']].map(([name, href]) => `<a href="${href}" aria-label="${name}" title="${name}">${contactIcon(name)}</a>`).join('')}</div>`;
}
function author() {
  return `<header class="site-author"><div class="author-sticky">
    <div class="identity"><img class="avatar" src="/assets/img/yury_matuhin_square.jpg" alt="Юрий Матюхин" width="64" height="64"><a class="author-name" href="https://ymatuhin.ru/">Юрий Матюхин</a><p class="author-description">${authorText}</p></div>
    <nav class="site-nav" aria-label="Разделы сайта">
      <a href="https://ymatuhin.ru/">Главная</a><a href="?view=posts" data-view="posts" aria-current="${state.view === 'posts' && !state.tag ? 'page' : 'true'}">Заметки</a><a href="https://ymatuhin.ru/tag/">Темы</a><a href="https://ymatuhin.ru/projects/">Проекты</a><a href="https://ymatuhin.ru/about/">Об авторе</a>
    </nav>
    ${contactLinks()}
  </div></header>`;
}
function toc(sample) {
  return `<ul class="toc-links">${sample.headings.map(h => `<li class="${h.level === 3 ? 'subheading' : ''}"><a href="#${h.id}">${h.text}</a></li>`).join('')}</ul>`;
}
function comment(name, body, reply = false) {
  return `<div class="comment${reply ? ' reply' : ''}"><div class="comment-header"><strong>${esc(name)}</strong><small>Пример ответа</small></div><p>${esc(body)}</p></div>`;
}
const excerpt = s => new DOMParser().parseFromString(s.body, 'text/html').body.textContent.trim().slice(0, 70) + '…';
const linkTitle = s => s.title || excerpt(s);
function topicLinks(tags) {
  return tags.length ? `<div class="topics" aria-label="Темы заметки">${tags.map(t => `<a href="?view=posts&tag=${encodeURIComponent(t)}" data-view="posts" data-tag="${esc(t)}">${esc(t)}</a>`).join('')}</div>` : '';
}
// Only states that differ from the defaults stay in the URL; the accepted look is fixed.
function urlFor() {
  const url = new URL(location.pathname, location.href);
  if (state.view === 'posts') {
    url.searchParams.set('view', 'posts');
    if (state.tag) url.searchParams.set('tag', state.tag);
  } else {
    url.searchParams.set('sample', state.sample);
    if (state.outdated !== null) url.searchParams.set('outdated', state.outdated ? '1' : '0');
  }
  if (state.comments !== '0') url.searchParams.set('comments', state.comments);
  if (state.related !== 'auto') url.searchParams.set('related', state.related);
  if (state.updated) url.searchParams.set('updated', '1');
  if (state.list !== 'rail') url.searchParams.set('list', state.list);
  if (state.discussion !== 'pair') url.searchParams.set('discussion', state.discussion);
  return url;
}
function updateUrl() {
  history.replaceState(history.state, '', urlFor());
}
function readLocation() {
  const query = new URLSearchParams(location.search);
  state.view = query.get('view') === 'posts' ? 'posts' : 'note';
  state.tag = query.get('tag') || '';
  state.list = listLayout(query.get('list'));
  state.discussion = discussionStyle(query.get('discussion'));
  state.sample = query.get('sample') || state.sample;
  state.outdated = query.has('outdated') ? query.get('outdated') === '1' : null;
}
function footer() {
  return `<footer class="site-footer">
      <div class="footer-signature"><p>© 2013–${new Date().getFullYear()} <a href="https://ymatuhin.ru/">Юрий Матюхин</a></p></div>
      <nav class="footer-links" aria-label="Навигация внизу страницы"><a href="#note">Наверх <span aria-hidden="true">↑</span></a></nav>
    </footer>`;
}
function render() {
  observer?.disconnect();
  if (state.view === 'posts') renderPosts(); else renderNote();
  addCodeCopyButtons();
  const isList = state.view === 'posts';
  document.querySelector('.tool-list').hidden = !isList;
  document.querySelector('.tool-main').hidden = isList;
  document.querySelector('#list-hint').hidden = !isList;
  document.querySelector('#list-hint').textContent = listLayouts[state.list];
  document.querySelector('#list-layout').value = state.list;
  document.querySelector('.tool-discussion').hidden = !isList || !['cards', 'contrast', 'grid'].includes(state.list);
  document.querySelector('#discussion-style').value = state.discussion;
  if (isList) {
    document.querySelector('#settings').hidden = true;
    document.querySelector('#settings-toggle').setAttribute('aria-expanded', 'false');
  }
  // Modified clicks and new tabs retain the selected composition too.
  page.querySelectorAll('a[data-view], a[data-sample]').forEach(link => {
    const url = new URL(link.href);
    if (state.list !== 'rail') url.searchParams.set('list', state.list);
    if (state.discussion !== 'pair') url.searchParams.set('discussion', state.discussion);
    link.href = url.pathname + url.search + url.hash;
  });
  renderedKey = viewKey();
  document.querySelector('.skip').textContent = state.view === 'posts' ? 'К списку заметок' : 'К заметке';
  applyLook();
  // Set the new page height before Back restores scroll near the end of the list.
  reservePreviewSpace();
  updateTocCurrent();
  observer = new ResizeObserver(updateStickyRails);
  page.querySelectorAll('.site-author, .author-sticky > *, .article-side, .article-side > *').forEach(element => observer.observe(element));
  updateStickyRails();
}
function postItem(s) {
  const href = `?sample=${s.id}`;
  const metadata = permalink => `<div class="metadata">${permalink}${s.outdated ? outdatedMark : ''}${topicLinks(s.tags)}</div>`;
  const time = `<time datetime="${s.date}">${date(s.date)}</time>`;
  if (['cards', 'contrast', 'grid'].includes(state.list)) {
    const stamp = time;
    const source = s.mini && miniSourceFixtures[s.id];
    const sourceLabel = source === 'telegram' ? 'Telegram' : source === 'x' ? 'X (Twitter)' : 'Сайт';
    const sourceMark = s.mini ? `<span class="source-mark" data-source="${source || 'site'}" role="img" aria-label="Источник: ${sourceLabel}${source ? ' (пример)' : ''}" title="${source ? `${sourceLabel} — пример источника` : 'Заметка с сайта'}"></span>` : '<span class="source-mark" data-source="article" aria-hidden="true"></span>';
    const title = s.mini ? '' : `<h2><a class="card-link" href="${href}" data-sample="${s.id}">${esc(s.title)}</a></h2>`;
    const bodyDocument = new DOMParser().parseFromString(s.body, 'text/html');
    const firstParagraph = bodyDocument.querySelector('p')?.textContent.trim() || '';
    const summary = firstParagraph.length > 240 ? firstParagraph.slice(0, 240).replace(/\s+\S*$/, '') + '…' : firstParagraph;
    const body = s.mini ? `<div class="prose">${s.body}</div>` : summary ? `<p class="post-summary">${esc(summary)}</p>` : '';
    const localText = state.discussion === 'group' ? 'на сайте' : state.discussion === 'split' ? 'Обсудить на сайте' : 'Обсудить';
    const discussion = `<a class="card-action" href="${href}#discussion" data-sample="${s.id}" data-hash="discussion" aria-label="Обсудить на сайте">${discussionIcon}&nbsp;<span class="card-action-text">${localText}</span></a>`;
    // Mini fixtures are fictional: don't substitute a channel or personal profile for a discussion URL.
    const destination = source === 'x' ? 'твитере' : 'телеге';
    const externalText = state.discussion === 'group' ? `в ${destination}` : `Обсудить в ${destination}`;
    const externalArrow = '<svg class="external-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 12 12 4M4 4h8v8"/></svg>';
    const external = source ? `<button class="card-action" type="button" data-external-demo aria-label="Обсудить в ${destination}" aria-controls="external-demo-${s.id}" aria-expanded="false"><span class="card-action-text">${externalText}</span>&nbsp;${externalArrow}</button>` : '';
    const actions = (state.discussion === 'group' ? '<span class="action-label">Обсудить:</span>' : '') + discussion + external;
    const demoNote = source ? `<p class="card-demo-note" id="external-demo-${s.id}" role="status" hidden>Демонстрация: для этой вымышленной заметки нет обсуждения в ${sourceLabel}.</p>` : '';
    const sourceImage = !s.mini && state.list === 'contrast' && bodyDocument.querySelector('img');
    const thumbnail = sourceImage ? `<img class="card-image" src="${esc(sourceImage.getAttribute('src'))}" alt="${esc(sourceImage.getAttribute('alt') || '')}">` : '';
    // Demonstrate update metadata on one ordinary card; this is not a publication date claim.
    const updated = s.id === 'short' ? updatedMark : '';
    const topMeta = `<div class="metadata card-meta"><div class="entry-date">${sourceMark}${stamp}</div>${s.outdated ? outdatedMark : ''}${updated}${s.mini ? topicLinks(s.tags) : ''}</div>`;
    return `<li class="post-item post-card${s.mini ? ' is-mini' : ''}${s.outdated ? ' is-outdated' : ''}"><article aria-label="${esc(s.title || `Запись ${date(s.date)}`)}">${topMeta}<div class="card-content"><div class="entry-body">${title}${body}</div>${thumbnail}</div><footer class="card-footer" data-discussion="${state.discussion}">${s.mini ? reactions('feed', s.id) : topicLinks(s.tags)}<div class="card-actions">${actions}</div></footer>${demoNote}</article></li>`;
  }
  // A mini note is read in full in the list; its date is the permanent link.
  if (s.mini) return `<li class="post-item is-mini"><article aria-label="Запись ${date(s.date)}"><div class="prose">${s.body}</div>${metadata(`<a href="${href}" data-sample="${s.id}">${time}</a><a href="${href}#discussion" data-sample="${s.id}" data-hash="discussion">Обсудить</a>`)}</article></li>`;
  return `<li class="post-item${s.outdated ? ' is-outdated' : ''}"><article><h2><a href="${href}" data-sample="${s.id}">${esc(s.title)}</a></h2>${metadata(time)}</article></li>`;
}
function listTopics() {
  const counts = new Map();
  samples.forEach(s => s.tags.forEach(tag => counts.set(tag, (counts.get(tag) || 0) + 1)));
  return `<ul class="list-topics"><li><a href="?view=posts" data-view="posts" ${!state.tag ? 'aria-current="page"' : ''}><span>Все заметки</span><span>${samples.length}</span></a></li>${[...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([tag, count]) => `<li><a href="?view=posts&tag=${encodeURIComponent(tag)}" data-view="posts" data-tag="${esc(tag)}" ${state.tag === tag ? 'aria-current="page"' : ''}><span>${esc(tag)}</span><span>${count}</span></a></li>`).join('')}</ul>`;
}
function renderPosts() {
  const list = samples.filter(s => !state.tag || s.tags.includes(state.tag)).toSorted((a, b) => b.date.localeCompare(a.date));
  const hasSide = state.list !== 'original';
  page.innerHTML = `<div class="frame" data-list="${state.list}" data-variant="${state.variant}" data-toc="false" data-side="${hasSide}" data-separation="${state.separation}" data-reactions="${state.reactions}"><div class="layout">
    ${author()}
    <main class="note posts" id="note" tabindex="-1">
      <header class="note-header content-grid"><h1>${state.tag ? `Заметки по теме «${esc(state.tag)}»` : 'Заметки'}</h1></header>
      ${hasSide ? `<details class="list-topics-inline"><summary>Темы заметок</summary>${listTopics()}</details>` : ''}
      <ol class="post-list content-grid">${list.map(postItem).join('')}</ol>
    </main>
    ${hasSide ? `<aside class="article-side list-side" aria-label="Выбор заметок"><nav aria-label="Темы заметок"><h2>Темы</h2>${listTopics()}</nav></aside>` : ''}
  </div>${footer()}</div>`;
  document.querySelector('#state').textContent = `Список проверочных заметок${state.tag ? ` по теме «${state.tag}»` : ''}: ${list.length}. Это не полный архив сайта.`;
  document.title = `${state.tag ? `Тема «${state.tag}»` : 'Заметки'} — макет`;
}
function renderNote() {
  const sample = samples.find(s => s.id === state.sample) || samples[0];
  state.sample = sample.id;
  const outdated = state.outdated ?? sample.outdated;
  // Author-enabled TOC fixture: only AMP. Other long notes deliberately test no TOC.
  const hasToc = sample.id === 'long';
  const bodyDocument = new DOMParser().parseFromString(sample.body, 'text/html');
  const sourceLinks = [...bodyDocument.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
  const resources = sample.mini ? [] : (resourceFixtures[sample.id] || []).filter(([, href]) => sourceLinks.includes(href));
  const candidates = samples.filter(s => s.id !== sample.id && s.tags.some(t => sample.tags.includes(t)));
  const related = candidates.slice(0, state.related === 'auto' ? 3 : Number(state.related));
  const hasSide = hasToc || resources.length > 0 || related.length > 0 || state.reactions === 'sidebar';
  const relatedMarkup = related.length ? `<section class="related"><h2>Почитать ещё</h2><ul>${related.map(s => `<li class="${s.outdated ? 'is-outdated' : ''}"><a href="?sample=${s.id}" data-sample="${s.id}">${esc(linkTitle(s))}</a><small>${date(s.date)}${s.outdated ? ' — Устарело' : ''}</small></li>`).join('')}</ul></section>` : '';
  page.innerHTML = `<div class="frame" data-variant="${state.variant}" data-toc="${hasToc}" data-side="${hasSide}" data-separation="${state.separation}" data-reactions="${state.reactions}"><div class="layout">
    ${author()}
    <main class="note" id="note" tabindex="-1"><article>
      <header class="note-header content-grid">
        ${sample.title ? `<h1>${esc(sample.title).replace(/(Одиннадцати)(классница)/giu, '$1&shy;$2')}</h1>` : ''}
        <div class="metadata"><time datetime="${sample.date}">${date(sample.date)}</time>${outdated ? outdatedMark : ''}${state.updated ? updatedMark : ''}
        ${topicLinks(sample.tags)}
        </div>
      </header>
      ${hasToc ? `<details class="toc-inline"><summary>Содержание</summary>${toc(sample)}</details>` : ''}
      <div class="prose content-grid">${sample.body}</div>
    </article>
    <div class="after-note">
      ${reactions('inline')}
      <section class="discussion" id="discussion" tabindex="-1" aria-labelledby="discussion-title"><h2 id="discussion-title">Обсуждение</h2>
        <div id="comments-list">${state.comments === '2' ? comment('Анна', 'Спасибо, что поделились. Интересно, как изменился ваш взгляд на это со временем.') + comment('Юрий', 'Хороший вопрос. Думаю, сейчас я бы попробовал более простой подход.', true) : ''}</div>
        <form class="comment-form"><label class="visually-hidden" for="reply">Ваш комментарий</label><textarea id="reply" placeholder="Поделитесь своим опытом или задайте вопрос" required></textarea><button class="submit" type="submit">Добавить комментарий</button><p class="form-note">Пробный ответ останется только в этом макете.</p></form>
      </section>
      ${relatedMarkup.replace('class="related"', 'class="related related-inline"')}
    </div></main>
    ${hasSide ? `<aside class="article-side" aria-label="Материалы и реакции к заметке">
      ${hasToc ? `<section class="toc-side"><strong>Содержание</strong>${toc(sample)}</section>` : ''}
      ${resources.length ? `<section class="resources"><strong>Ссылки из заметки</strong><ul class="resource-links">${resources.map(([title, href]) => `<li><a href="${esc(href)}">${esc(title)}</a><small>${esc(new URL(href).hostname.replace(/^www\./, ''))}</small></li>`).join('')}</ul></section>` : ''}
      ${state.reactions === 'sidebar' ? reactions('side') : ''}
      ${sample.mini ? '' : relatedMarkup}
    </aside>` : ''}
  </div>${footer()}</div>`;
  document.getElementById('sample').value = state.sample;
  const sampleIndex = samples.indexOf(sample);
  document.querySelector('#previous').disabled = sampleIndex === 0;
  document.querySelector('#next').disabled = sampleIndex === samples.length - 1;
  document.getElementById('outdated').checked = outdated;
  document.querySelector('#state').textContent = `${sample.label}; ${sample.mini ? 'вымышленный текст' : 'настоящая публикация'}; оглавление ${hasToc ? 'есть' : 'отсутствует'}; ссылок справа ${resources.length}; ответов ${state.comments}; рекомендаций ${related.length}; ${outdated ? 'устарело' : 'без отметки устаревания'}.`;
  document.title = `${linkTitle(sample)} — макет`;
  page.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const input = page.querySelector('#reply');
    if (!input.value.trim()) return;
    page.querySelector('#comments-list').insertAdjacentHTML('beforeend', comment('Вы', input.value.trim()));
    input.value = '';
  };
}
// Links inside the prototype open new history entries; modified clicks keep the browser default.
function navigate(next, hash = '') {
  history.replaceState({ ...history.state, scroll: scrollY }, '');
  const from = viewKey();
  Object.assign(state, next);
  if (viewKey() !== from) {
    history.pushState(null, '', urlFor() + (hash ? `#${hash}` : ''));
    render();
  }
  const target = hash && document.getElementById(hash);
  if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
  (target || page.querySelector('#note')).focus({ preventScroll: true });
}
page.addEventListener('click', event => {
  const copy = event.target.closest('[data-copy-code]');
  if (copy) { copyCode(copy); return; }
  const reaction = event.target.closest('[data-reaction]');
  if (reaction) { addReaction(reaction); return; }
  const externalDemo = event.target.closest('[data-external-demo]');
  if (externalDemo) {
    const note = document.getElementById(externalDemo.getAttribute('aria-controls'));
    note.hidden = !note.hidden;
    externalDemo.setAttribute('aria-expanded', String(!note.hidden));
    return;
  }
  const link = event.target.closest('a[data-view], a[data-sample]');
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(link.dataset.view === 'posts' ? { view: 'posts', tag: link.dataset.tag || '' } : { view: 'note', sample: link.dataset.sample, outdated: null }, link.dataset.hash);
});
window.addEventListener('popstate', event => {
  const from = { view: state.view, sample: state.sample };
  readLocation();
  if (viewKey() === renderedKey) return; // A hash link inside the same page.
  render();
  window.scrollTo(0, event.state?.scroll ?? 0);
  // Returning to the list puts keyboard focus back on the note that was opened from it.
  const opened = state.view === 'posts' && from.view === 'note' && page.querySelector(`.post-list a[data-sample="${from.sample}"]`);
  (opened || page.querySelector('#note')).focus({ preventScroll: true });
});
function updateStickyRails() {
  const layout = page.querySelector('.layout');
  if (!layout) return;
  const inset = parseFloat(getComputedStyle(layout).paddingBlockStart);
  page.querySelectorAll('.site-author, .article-side').forEach(aside => {
    const stack = aside.querySelector('.author-sticky') || aside;
    const children = [...stack.children].filter(element => element.checkVisibility());
    const naturalHeight = children.reduce((height, element) => height + element.offsetHeight, 0)
      + parseFloat(getComputedStyle(stack).rowGap) * Math.max(0, children.length - 1);
    const fits = naturalHeight + 2 * inset < innerHeight;
    // A rail taller than the window scrolls with the page until its end, then sticks to the bottom.
    aside.dataset.fits = !aside.checkVisibility() ? 'false' : fits ? 'true' : 'bottom';
    aside.style.setProperty('--rail-height', `${naturalHeight}px`);
  });
}
window.addEventListener('resize', () => {
  updateStickyRails();
  updateTocCurrent();
});
// Highlight the TOC entry of the section being read: the last heading above the top quarter of the window.
function updateTocCurrent() {
  const headings = [...document.querySelectorAll('[id^="section-"]')];
  const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const current = atBottom ? headings.at(-1) : headings.findLast(h => h.getBoundingClientRect().top <= innerHeight / 4);
  document.querySelectorAll('.toc-links a').forEach(link => link.hash === `#${current?.id}` ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'));
}
let tocFrame;
window.addEventListener('scroll', () => { cancelAnimationFrame(tocFrame); tocFrame = requestAnimationFrame(updateTocCurrent); }, { passive: true });
function navigateSample(direction) {
  if (!samples?.length) return;
  const index = samples.findIndex(sample => sample.id === state.sample);
  const next = samples[index + direction];
  if (next) showSample(next.id);
}
// Panel controls switch the sample in place; reader links create history entries.
function showSample(id) {
  Object.assign(state, { view: 'note', sample: id, outdated: null });
  updateUrl(); render(); window.scrollTo(0, 0);
}
document.querySelector('#previous').onclick = () => navigateSample(-1);
document.querySelector('#next').onclick = () => navigateSample(1);
function showListLayout(value) {
  state.list = listLayout(value);
  updateUrl(); render(); window.scrollTo(0, 0);
}
function cycleListLayout(direction) {
  const keys = Object.keys(listLayouts);
  showListLayout(keys[(keys.indexOf(state.list) + direction + keys.length) % keys.length]);
}
document.querySelector('#list-previous').onclick = () => cycleListLayout(-1);
document.querySelector('#list-next').onclick = () => cycleListLayout(1);
document.querySelector('#list-layout').onchange = event => showListLayout(event.target.value);
document.querySelector('#discussion-style').onchange = event => {
  const scroll = scrollY;
  state.discussion = discussionStyle(event.target.value);
  updateUrl(); render(); window.scrollTo(0, scroll);
};
document.addEventListener('keydown', event => {
  if (event.target.closest('input, textarea, select, [contenteditable], pre')) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    const direction = event.key === 'ArrowLeft' ? -1 : 1;
    if (state.view === 'posts') cycleListLayout(direction); else navigateSample(direction);
  }
});
document.querySelector('#settings-toggle').onclick = event => {
  const settings = document.querySelector('#settings'); settings.hidden = !settings.hidden; event.currentTarget.setAttribute('aria-expanded', String(!settings.hidden));
};
document.getElementById('sample').onchange = event => showSample(event.target.value);
for (const key of ['comments', 'related', 'outdated', 'updated']) document.getElementById(key).onchange = event => {
  state[key] = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
  updateUrl(); render();
};
fetch('/samples.json').then(response => response.json()).then(data => {
  samples = data;
  document.querySelector('#sample').innerHTML = samples.map(s => `<option value="${s.id}">${esc(s.label)}</option>`).join('');
  for (const key of ['comments', 'related']) document.getElementById(key).value = state[key];
  document.getElementById('updated').checked = state.updated;
  render();
  history.replaceState(history.state, '', urlFor() + location.hash);
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
});

// Apply the accepted visual direction to every sample.
function applyLook() {
  document.documentElement.dataset.look = 'editorial';
  for (const key of ['font', 'scale', 'palette', 'rhythm', 'headingSize', 'paragraphWidth', 'tracking', 'authorLayout']) {
    document.documentElement.dataset[key] = state[key];
  }
  page.querySelector('.prose')?.getBoundingClientRect();
  document.fonts.ready.then(updateStickyRails);
  updateStickyRails();
}

applyLook();
