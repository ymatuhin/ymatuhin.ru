document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target.closest('input, textarea, select, [contenteditable]')) return;
  const direction = { ArrowLeft: 'prev', ArrowRight: 'next' }[event.key];
  if (!direction) return;
  const link = document.querySelector(`[data-cycle="${direction}"]`);
  if (link) { event.preventDefault(); location.assign(link.href); }
});
