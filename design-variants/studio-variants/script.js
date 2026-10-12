const search = document.querySelector('#search');
if (search) {
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.catalog-notes .note-card')];
  const results = document.querySelector('.results');
  const empty = document.querySelector('.empty');
  const query = new URLSearchParams(location.search);
  let topic = query.get('topic') || 'all';
  if (!buttons.some(button => button.dataset.filter === topic)) topic = 'all';
  search.value = query.get('q') || '';
  function filter() {
    const value = search.value.trim().toLocaleLowerCase('ru');
    let count = 0;
    cards.forEach(card => {
      card.hidden = !(topic === 'all' || card.dataset.topic === topic) || !card.querySelector('.note-copy').textContent.toLocaleLowerCase('ru').includes(value);
      if (!card.hidden) count++;
    });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === topic)));
    results.textContent = `Найдено: ${count}`;
    empty.hidden = count !== 0;
    const url = new URL(location.href);
    if (topic === 'all') url.searchParams.delete('topic'); else url.searchParams.set('topic', topic);
    if (!value) url.searchParams.delete('q'); else url.searchParams.set('q', search.value);
    history.replaceState(null, '', url);
  }
  buttons.forEach(button => button.addEventListener('click', () => { topic = button.dataset.filter; filter(); }));
  search.addEventListener('input', filter);
  document.querySelector('#reset').addEventListener('click', () => { topic = 'all'; search.value = ''; filter(); search.focus(); });
  filter();
}
