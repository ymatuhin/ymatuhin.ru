const filters = document.querySelector('.filter-bar');
if (filters) {
  filters.hidden = false;
  const cards = [...document.querySelectorAll('.catalog-grid .note')];
  const input = filters.querySelector('input');
  const buttons = [...filters.querySelectorAll('[data-filter]')];
  let topic = new URLSearchParams(location.search).get('topic') || 'Все';
  if (!buttons.some(b => b.dataset.filter === topic)) topic = 'Все';
  function update() {
    const query = input.value.trim().toLocaleLowerCase('ru');
    for (const card of cards) card.hidden = (topic !== 'Все' && card.dataset.topic !== topic) || !card.textContent.toLocaleLowerCase('ru').includes(query);
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === topic));
    const count = cards.filter(c => !c.hidden).length;
    document.querySelector('.results').textContent = `Показано: ${count} из ${cards.length}`;
    document.querySelector('.empty').hidden = count > 0;
    document.querySelector('.catalog-grid').classList.toggle('filtered', topic !== 'Все' || query !== '');
  }
  filters.addEventListener('click', e => {
    const button = e.target.closest('[data-filter]');
    if (!button) return;
    topic = button.dataset.filter;
    update();
  });
  input.addEventListener('input', update);
  update();
}
if (navigator.clipboard && window.isSecureContext) {
  document.querySelectorAll('.copy-code,.copy-link').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const original = button.textContent;
      const code = button.closest('.code-block')?.querySelector('code');
      try {
        await navigator.clipboard.writeText(code ? code.textContent : 'https://ymatuhin.ru/posts/session-storage-use-cases/');
        button.textContent = 'Скопировано';
        const status = document.querySelector('.copy-status');
        if (status) status.textContent = code ? 'Код скопирован' : 'Ссылка скопирована';
      } catch {
        button.textContent = 'Не удалось скопировать';
      }
      setTimeout(() => button.textContent = original, 2200);
    });
  });
}
