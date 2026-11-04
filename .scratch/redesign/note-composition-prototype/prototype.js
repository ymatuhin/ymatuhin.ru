// Local, disposable interactions. There is no publication, account or remote write.
const params = new URLSearchParams(location.search);
const state = {
  variant: 'B',
  sample: params.get('sample') || 'mini-personal',
  comments: params.get('comments') === '2' ? '2' : '0',
  related: ['0', '1', '2', '3'].includes(params.get('related')) ? params.get('related') : 'auto',
  separation: 'surface',
  reactions: 'sidebar',
  outdated: params.has('outdated') ? params.get('outdated') === '1' : null,
  updated: params.get('updated') === '1',
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const date = value => new Date(value + 'T12:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const authorText = 'Пишу о разработке, полезных находках и повседневной жизни.';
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
  ['like', '👍', 'Нравится'], ['love', '❤️', 'Люблю'], ['fire', '🔥', 'Огонь'],
  ['thinking', '🤔', 'Есть над чем подумать'], ['dislike', '👎', 'Не нравится'], ['confused', '😕', 'Разочарован'],
];
const reactionLimit = 10;
const reactionTotal = counts => Object.values(counts).reduce((sum, count) => sum + count, 0);
const reactionCounts = new Map();
function reactions(placement) {
  const counts = reactionCounts.get(state.sample) || {};
  const total = reactionTotal(counts);
  return `<section class="reactions reactions-${placement}" aria-label="Реакции на заметку">${placement === 'side' ? '<strong>Как вам заметка?</strong>' : ''}<div class="reaction-buttons">${reactionTypes.map(([id, emoji, label]) => `<button class="reaction" data-reaction="${id}" ${total >= reactionLimit ? 'disabled' : ''} aria-label="${label}: ${counts[id] || 0}" title="${label}"><span class="reaction-emoji" aria-hidden="true">${emoji}</span> <span class="reaction-count">${counts[id] || 0}</span></button>`).join('')}</div><p class="reaction-hint" role="status">${total} из ${reactionLimit} реакций</p></section>`;
}
let samples;
let observer;
const page = document.querySelector('#page');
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
      <a href="https://ymatuhin.ru/">Главная</a><a href="https://ymatuhin.ru/posts/">Заметки</a><a href="https://ymatuhin.ru/tag/">Темы</a><a href="https://ymatuhin.ru/projects/">Проекты</a><a class="desktop-about" href="https://ymatuhin.ru/about/">Об авторе</a>
      <details class="author-details"><summary>Об авторе</summary><p>${authorText}</p><a href="https://ymatuhin.ru/about/">Подробнее об авторе</a>${contactLinks()}</details>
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
function updateUrl() {
  const url = new URL(location.href);
  for (const key of ['variant', 'sample', 'comments', 'related', 'separation', 'reactions']) url.searchParams.set(key, state[key]);
  if (state.outdated === null) url.searchParams.delete('outdated'); else url.searchParams.set('outdated', state.outdated ? '1' : '0');
  url.searchParams.set('updated', state.updated ? '1' : '0');
  url.hash = '';
  history.replaceState(null, '', url);
}
function render() {
  observer?.disconnect();
  const sample = samples.find(s => s.id === state.sample) || samples[0];
  state.sample = sample.id;
  const outdated = state.outdated ?? sample.outdated;
  // Author-enabled TOC fixture: only AMP. Other long notes deliberately test no TOC.
  const hasToc = sample.id === 'long';
  const bodyDocument = new DOMParser().parseFromString(sample.body, 'text/html');
  const sourceLinks = [...bodyDocument.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
  const resources = (resourceFixtures[sample.id] || []).filter(([, href]) => sourceLinks.includes(href));
  const candidates = samples.filter(s => s.id !== sample.id && s.tags.some(t => sample.tags.includes(t)));
  const related = candidates.slice(0, state.related === 'auto' ? 3 : Number(state.related));
  const hasSide = hasToc || resources.length > 0 || related.length > 0 || state.reactions === 'sidebar';
  const linkTitle = s => s.title || new DOMParser().parseFromString(s.body, 'text/html').body.textContent.trim().slice(0, 70) + '…';
  const relatedMarkup = related.length ? `<section class="related"><h2>Другие заметки</h2><ul>${related.map(s => `<li class="${s.outdated ? 'is-outdated' : ''}"><a href="?variant=${state.variant}&sample=${s.id}" data-sample="${s.id}">${esc(linkTitle(s))}</a><small>${date(s.date)}${s.outdated ? ' — Устарело' : ''}</small></li>`).join('')}</ul></section>` : '';
  page.innerHTML = `<div class="frame" data-variant="${state.variant}" data-toc="${hasToc}" data-side="${hasSide}" data-separation="${state.separation}" data-reactions="${state.reactions}"><div class="layout">
    ${author()}
    <main class="note" id="note" tabindex="-1"><article>
      <header class="note-header content-grid">
        ${sample.title ? `<h1>${esc(sample.title)}</h1>` : ''}
        <div class="metadata"><time datetime="${sample.date}">${date(sample.date)}</time>${outdated ? '<span class="outdated-mark">Устарело</span>' : ''}${state.updated ? '<span>Обновлено 12 октября 2026</span>' : ''}
        ${sample.tags.length ? `<div class="topics" aria-label="Темы заметки">${sample.tags.map(t => `<a href="https://ymatuhin.ru/tag/${encodeURIComponent(t.toLowerCase().replace(/ /g, '-'))}/">${esc(t)}</a>`).join('')}</div>` : ''}
        </div>
      </header>
      ${hasToc ? `<details class="toc-inline"><summary>Содержание</summary>${toc(sample)}</details>` : ''}
      <div class="prose content-grid">${sample.body}</div>
    </article>
    <div class="after-note">
      ${reactions('inline')}
      <section class="discussion" id="discussion" aria-labelledby="discussion-title"><h2 id="discussion-title">Обсуждение</h2>
        <div id="comments-list">${state.comments === '2' ? comment('Анна', 'Спасибо, что поделились. Интересно, как изменился ваш взгляд на это со временем.') + comment('Юрий', 'Хороший вопрос. Думаю, сейчас я бы попробовал более простой подход.', true) : '<p class="empty-comments">Пока без комментариев. Начните разговор.</p>'}</div>
        <form class="comment-form"><label for="reply">Ваш комментарий</label><textarea id="reply" placeholder="Поделитесь своим опытом или задайте вопрос" required></textarea><button class="submit" type="submit">Добавить комментарий</button><p class="form-note">Пробный ответ останется только в этом макете.</p></form>
      </section>
      ${relatedMarkup.replace('class="related"', 'class="related related-inline"')}
    </div></main>
    ${hasSide ? `<aside class="article-side" aria-label="Материалы и реакции к заметке">
      ${hasToc ? `<section class="toc-side"><strong>В этой статье</strong>${toc(sample)}</section>` : ''}
      ${resources.length ? `<section class="resources"><strong>Ссылки из заметки</strong><ul class="resource-links">${resources.map(([title, href]) => `<li><a href="${esc(href)}">${esc(title)}</a><small>${esc(new URL(href).hostname.replace(/^www\./, ''))}</small></li>`).join('')}</ul></section>` : ''}
      ${state.reactions === 'sidebar' ? reactions('side') : ''}
      ${relatedMarkup}
    </aside>` : ''}
  </div></div>`;
  for (const key of ['sample', 'comments', 'related']) document.getElementById(key).value = state[key];
  const sampleIndex = samples.indexOf(sample);
  document.querySelector('#previous').disabled = sampleIndex === 0;
  document.querySelector('#next').disabled = sampleIndex === samples.length - 1;
  document.getElementById('outdated').checked = outdated;
  document.getElementById('updated').checked = state.updated;
  document.querySelector('#state').textContent = `Б — выбранная композиция; ${sample.label}; ${sample.mini ? 'вымышленный текст' : 'настоящая публикация'}; оглавление ${hasToc ? 'есть' : 'отсутствует'}; ссылок справа ${resources.length}; ответов ${state.comments}; рекомендаций ${related.length}; ${outdated ? 'устарело' : 'без отметки устаревания'}.`;
  document.title = `Б — выбранная композиция — ${sample.label}`;
  page.querySelectorAll('[data-reaction]').forEach(button => button.onclick = () => {
    const id = button.dataset.reaction;
    const counts = reactionCounts.get(state.sample) || {};
    if (reactionTotal(counts) >= reactionLimit) return;
    counts[id] = (counts[id] || 0) + 1;
    reactionCounts.set(state.sample, counts);
    const label = reactionTypes.find(type => type[0] === id)[2];
    page.querySelectorAll(`[data-reaction="${id}"]`).forEach(copy => {
      copy.querySelector('.reaction-count').textContent = counts[id];
      copy.setAttribute('aria-label', `${label}: ${counts[id]}`);
    });
    const total = reactionTotal(counts);
    page.querySelectorAll('[data-reaction]').forEach(copy => { copy.disabled = total >= reactionLimit; });
    page.querySelectorAll('.reaction-hint').forEach(hint => { hint.textContent = `${total} из ${reactionLimit} реакций`; });
  });
  page.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const input = page.querySelector('#reply');
    if (!input.value.trim()) return;
    page.querySelector('.empty-comments')?.remove();
    page.querySelector('#comments-list').insertAdjacentHTML('beforeend', comment('Вы', input.value.trim()));
    input.value = '';
  };
  page.querySelectorAll('[data-sample]').forEach(link => link.onclick = event => {
    event.preventDefault(); state.sample = link.dataset.sample; state.outdated = null; updateUrl(); render(); window.scrollTo(0, 0);
  });
  observer = new ResizeObserver(updateStickyRails);
  page.querySelectorAll('.site-author, .author-sticky > *').forEach(element => observer.observe(element));
  updateStickyRails();
}
function updateStickyRails() {
  const layout = page.querySelector('.layout');
  if (!layout) return;
  const inset = parseFloat(getComputedStyle(layout).paddingBlockStart);
  page.querySelectorAll('.site-author').forEach(aside => {
    const stack = aside.querySelector('.author-sticky');
    const children = [...stack.children].filter(element => element.checkVisibility());
    const naturalHeight = children.reduce((height, element) => height + element.offsetHeight, 0)
      + parseFloat(getComputedStyle(stack).rowGap) * Math.max(0, children.length - 1);
    aside.dataset.fits = String(aside.checkVisibility() && naturalHeight + 2 * inset < innerHeight);
  });
}
window.addEventListener('resize', updateStickyRails);
function navigateSample(direction) {
  if (!samples?.length) return;
  const index = samples.findIndex(sample => sample.id === state.sample);
  const next = samples[index + direction];
  if (!next) return;
  state.sample = next.id;
  state.outdated = null;
  updateUrl(); render(); window.scrollTo(0, 0);
}
document.querySelector('#previous').onclick = () => navigateSample(-1);
document.querySelector('#next').onclick = () => navigateSample(1);
document.addEventListener('keydown', event => {
  if (event.target.closest('input, textarea, select, [contenteditable], pre')) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); navigateSample(event.key === 'ArrowLeft' ? -1 : 1); }
});
document.querySelector('#settings-toggle').onclick = event => {
  const settings = document.querySelector('#settings'); settings.hidden = !settings.hidden; event.currentTarget.setAttribute('aria-expanded', String(!settings.hidden));
};
for (const key of ['sample', 'comments', 'related', 'outdated', 'updated']) document.getElementById(key).onchange = event => {
  state[key] = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
  if (key === 'sample') { state.outdated = null; window.scrollTo(0, 0); }
  updateUrl(); render();
};
fetch('/samples.json').then(response => response.json()).then(data => {
  samples = data;
  document.querySelector('#sample').innerHTML = samples.map(s => `<option value="${s.id}">${esc(s.label)}</option>`).join('');
  render();
  updateUrl();
});
