// Тема: без сохранённого выбора следуем системе.
const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const isDark = () => (root.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
const syncTheme = () => {
  themeButton.setAttribute('aria-pressed', String(isDark()));
};
themeButton.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  localStorage.setItem('wf-theme', root.dataset.theme);
  syncTheme();
});
syncTheme();

// Фильтр по темам на странице заметок. Без скрипта видны все карточки.
const filters = document.querySelector('.filters');
if (filters) {
  filters.hidden = false;
  const cards = [...document.querySelectorAll('.feed > .card')];
  const buttons = [...filters.querySelectorAll('button')];
  const name = document.querySelector('.feed-name');
  const apply = topic => {
    for (const card of cards) card.hidden = topic !== 'Все' && card.dataset.topic !== topic;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.filter === topic));
    name.textContent = topic === 'Все' ? 'все категории' : topic === 'Telegram' ? 'из телеграма' : topic.toLowerCase();
    document.querySelector('.empty').hidden = cards.some(c => !c.hidden);
  };
  filters.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    apply(b.dataset.filter);
    const url = new URL(location.href);
    b.dataset.filter === 'Все' ? url.searchParams.delete('topic') : url.searchParams.set('topic', b.dataset.filter);
    history.replaceState(null, '', url);
  });
  const initial = new URLSearchParams(location.search).get('topic');
  apply(buttons.some(b => b.dataset.filter === initial) ? initial : 'Все');
}

// Копирование: код, ссылка на заметку, ссылка на раздел.
const status = document.querySelector('.copy-status');
const copy = async (text, done) => {
  try {
    await navigator.clipboard.writeText(text);
    if (status) status.textContent = done;
    return true;
  } catch {
    if (status) status.textContent = 'Не получилось скопировать';
    return false;
  }
};
if (navigator.clipboard && isSecureContext) {
  for (const button of document.querySelectorAll('.copy, .copy-link')) {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const code = button.closest('.code')?.querySelector('code');
      const ok = await copy(code ? code.textContent : 'https://ymatuhin.ru/posts/session-storage-use-cases/', code ? 'Код скопирован' : 'Ссылка скопирована');
      if (code && ok) {
        button.textContent = 'скопировано';
        setTimeout(() => (button.textContent = 'копировать'), 1600);
      }
    });
  }
  for (const anchor of document.querySelectorAll('.anchor')) {
    anchor.addEventListener('click', () => copy(anchor.href, 'Ссылка на раздел скопирована'));
  }
}

// Лайк можно ставить несколько раз, до десяти от одного читателя.
const like = document.querySelector('.like');
if (like) {
  const count = like.querySelector('.like-count');
  const key = 'wf-likes:session-storage';
  const render = n => {
    count.textContent = n;
    like.toggleAttribute('data-liked', n > 0);
    like.setAttribute('aria-label', n >= 10 ? `Нравится: ${n}, это максимум` : `Нравится: ${n}. Можно нажать ещё`);
  };
  render(Number(localStorage.getItem(key)) || 0);
  like.addEventListener('click', () => {
    const n = Math.min(10, Number(count.textContent) + 1);
    localStorage.setItem(key, n);
    render(n);
    like.classList.remove('pop');
    void like.offsetWidth;
    like.classList.add('pop');
  });
}

for (const button of document.querySelectorAll('.reactions button')) {
  button.addEventListener('click', () => button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true')));
}

// Рассылки пока нет: форма в макете только показывает состояние.
const form = document.querySelector('.sub-mail');
form?.addEventListener('submit', e => {
  e.preventDefault();
  const input = form.querySelector('input');
  form.querySelector('.form-status').textContent = input.checkValidity() ? 'Это макет: рассылка ещё не подключена.' : 'Проверьте адрес почты.';
});
