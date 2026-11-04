// Development server only; this file is never included in the production build.
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.closest('input,textarea,select,[contenteditable]')) return;
  const direction = event.key === 'ArrowLeft' ? 'prev' : event.key === 'ArrowRight' ? 'next' : null;
  if (direction) { event.preventDefault(); location.href = document.querySelector(`[data-cycle="${direction}"]`).href; }
});
document.querySelectorAll('[data-topic]').forEach(button => button.addEventListener('click', () => {
  const topic = button.dataset.topic;
  document.querySelectorAll('[data-topic]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  let count = 0;
  document.querySelectorAll('[data-tags]').forEach(row => {
    row.hidden = Boolean(topic && !row.dataset.tags.split(' ').includes(topic));
    if (!row.hidden) count++;
  });
  document.getElementById('results-title').textContent = topic ? button.childNodes[0].textContent.trim() : 'Последние заметки';
  document.getElementById('results-count').textContent = `${count} в подборке`;
  const link = document.getElementById('topic-all');
  link.href = topic || '/posts/';
  link.textContent = topic ? 'Все заметки по теме' : 'Все заметки';
}));
