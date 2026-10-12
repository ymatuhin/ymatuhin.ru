const filters = document.querySelector('.filters');
const grid = document.querySelector('.notes-grid');
const notes = [...grid.querySelectorAll('.note')];
filters.hidden = false;
filters.addEventListener('click', event => {
  const button = event.target.closest('button[data-filter]');
  if (!button) return;
  const topic = button.dataset.filter;
  for (const filter of filters.querySelectorAll('button')) filter.setAttribute('aria-pressed', String(filter === button));
  for (const note of notes) note.hidden = topic !== 'Все' && note.dataset.topic !== topic;
  grid.classList.toggle('filtered', topic !== 'Все');
  document.querySelector('#result-count').textContent = `Показано заметок: ${notes.filter(note => !note.hidden).length}`;
});
