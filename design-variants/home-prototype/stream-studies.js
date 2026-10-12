// Throwaway prototype: U — общая хронология, V — две колонки, W — поток и архив.
// Данные общие с S. Короткие записи и реакции демонстрационные, состояние только в памяти.
(() => {
  const studies = { U: 'Общая хронология', V: 'Две колонки', W: 'Поток и архив' };
  variants.push(...Object.keys(studies));
  Object.assign(names, studies);
  const root = document.createElement('div');
  root.className = 'study';
  root.hidden = true;
  document.querySelector('.switcher').before(root);
  const avatar = document.querySelector('.portrait img').src;
  const articles = posts.filter(post => post.type !== 'short');
  const reactions = new Set();
  const href = post => `https://ymatuhin.ru/posts/${post.slug}/`;
  const navigation = `<nav class="s-nav" aria-label="Основная навигация"><a href="#s-content" aria-current="page">Записи</a><a href="#s-projects">Проекты</a><a href="https://ymatuhin.ru/posts/">Архив</a><a href="https://ymatuhin.ru/resume/">Об авторе</a></nav>`;
  const socials = `<div class="s-social"><a href="https://t.me/ymatuhin">Telegram</a><a href="https://twitter.com/ymatuhin">Twitter</a><a href="https://github.com/ymatuhin">GitHub</a><a href="https://ymatuhin.ru/feed.xml">RSS</a></div>`;
  const bio = `Веду фронтенд в <a href="https://lifehacker.ru/">Лайфхакере</a> и <a href="https://burninghut.ru/">Горящей избе</a>. Пишу о том, что пробую, делаю и узнаю по пути.`;
  const portrait = `<img class="s-avatar" src="${avatar}" alt="Юрий Матюхин" width="88" height="104">`;
  const header = () => `<header class="s-header"><div class="s-intro">${portrait}<div><h1>Юрий Матюхин</h1><p>${bio}</p>${socials}</div></div>${navigation}</header>`;
  const meta = (date, label) => `<div class="s-meta"><time datetime="${date}">${streamDate(date)}</time><span>${label}</span></div>`;
  const short = post => `<article class="s-short" data-kind="short" aria-label="${post.title}">${meta(post.date, `${post.source} · пример`)}<div class="s-prose">${post.text.map(p => `<p>${p}</p>`).join('')}</div><div class="s-actions"><button type="button" data-reaction="${post.id}" aria-pressed="${reactions.has(post.id)}" aria-label="Нравится: пример реакции">${reactions.has(post.id) ? '♥ Нравится' : '♡ Нравится'}</button><a href="https://t.me/ymatuhin">Ответить</a></div></article>`;
  const article = post => `<article class="s-article" data-kind="article">${meta(post.date, post.tag)}<h3><a href="${href(post)}">${post.title}</a></h3><p>${post.text}</p></article>`;
  const projectSection = () => `<section class="s-projects" id="s-projects" aria-labelledby="s-projects-title"><div class="s-heading"><h2 id="s-projects-title">Небольшие проекты</h2><a href="https://ymatuhin.ru/projects/">Все проекты</a></div><div class="s-project-grid"><article><h3><a href="https://github.com/ymatuhin/swiftbar-pingometer">Pingometr</a></h3><p>Стабильность сети в меню macOS.</p></article><article><h3><a href="https://whataweek.ru/">Какая сейчас неделя?</a></h3><p>Чётная или нечётная — для расписания.</p></article><article><h3><a href="https://autoprefixer.github.io/">Автопрефиксер</a></h3><p>Вендорные префиксы в CSS онлайн.</p></article></div></section>`;
  const footer = `<footer class="s-footer"><span>© Юрий Матюхин, 2026</span><a href="https://t.me/ymatuhin">Написать мне</a></footer>`;
  function VariantU() {
    const entries = [...articles.map(p => ({...p, kind: 'article'})), ...streamPosts.map(p => ({...p, kind: 'short'}))].sort((a, b) => b.date.localeCompare(a.date));
    return `${header()}<main id="s-content"><div class="s-timeline-head"><h2>Записи</h2><div class="s-tabs" role="group" aria-label="Формат записи"><button data-kind-filter="all" aria-pressed="true">Всё</button><button data-kind-filter="short" aria-pressed="false">Коротко</button><button data-kind-filter="article" aria-pressed="false">Статьи</button></div></div><div class="s-timeline">${entries.map(p => p.kind === 'short' ? short(p) : article(p)).join('')}</div>${projectSection()}</main>${footer}`;
  }
  function VariantV() {
    return `${header()}<main id="s-content"><div class="s-columns"><section class="s-writing" aria-labelledby="s-writing-title"><div class="s-heading"><h2 id="s-writing-title">Заметки</h2><a href="https://ymatuhin.ru/posts/">Весь архив</a></div>${articles.map(article).join('')}</section><section class="s-stream" aria-labelledby="s-stream-title"><div class="s-heading"><h2 id="s-stream-title">Поток</h2><span>Коротко, по ходу дела</span></div>${streamPosts.map(short).join('')}</section></div>${projectSection()}</main>${footer}`;
  }
  function VariantW() {
    return `<header class="s-top"><a class="s-home" href="https://ymatuhin.ru/">ymatuhin.ru</a>${navigation}</header><section class="s-welcome" aria-labelledby="s-name"><div><h1 id="s-name">Юрий Матюхин</h1><p>${bio}</p>${socials}</div>${portrait}</section><main id="s-content" class="s-workbench"><section class="s-stream" aria-labelledby="s-stream-title"><div class="s-heading"><h2 id="s-stream-title">Поток</h2><span>Находки и короткие мысли</span></div>${streamPosts.map(short).join('')}</section><aside class="s-library" aria-label="Статьи и проекты"><section class="s-reading" aria-labelledby="s-reading-title"><h2 id="s-reading-title">Почитать</h2><p class="s-caption">Разобрал подробнее в блоге</p>${articles.map(p => `<article class="s-index-item"><time datetime="${p.date}">${p.label}</time><h3><a href="${href(p)}">${p.title}</a></h3></article>`).join('')}<a class="s-archive" href="https://ymatuhin.ru/posts/">Все заметки</a></section>${projectSection()}</aside></main>${footer}`;
  }
  const renderers = {U: VariantU, V: VariantV, W: VariantW};
  const originalApply = applyVariant;
  applyVariant = function(key, updateUrl = true) {
    originalApply(key, updateUrl);
    const active = Object.hasOwn(studies, key);
    document.documentElement.dataset.streamStudy = active ? key : '';
    root.hidden = !active;
    if (active) {
      root.innerHTML = renderers[key]();
      document.querySelector('.skip').href = '#s-content';
    }
    console.info('Прототип главной', {variant: key, composition: names[key], demoShortPosts: active ? streamPosts.length : undefined});
  };
  root.addEventListener('click', event => {
    const reaction = event.target.closest('[data-reaction]');
    if (reaction) {
      const id = reaction.dataset.reaction;
      reactions.has(id) ? reactions.delete(id) : reactions.add(id);
      reaction.setAttribute('aria-pressed', String(reactions.has(id)));
      reaction.textContent = reactions.has(id) ? '♥ Нравится' : '♡ Нравится';
    }
    const filter = event.target.closest('[data-kind-filter]');
    if (filter) {
      root.querySelectorAll('[data-kind-filter]').forEach(button => button.setAttribute('aria-pressed', String(button === filter)));
      root.querySelectorAll('[data-kind]').forEach(entry => entry.hidden = filter.dataset.kindFilter !== 'all' && filter.dataset.kindFilter !== entry.dataset.kind);
    }
  });
  applyVariant(new URLSearchParams(location.search).get('variant') || 'A', false);
})();
