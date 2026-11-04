document.querySelectorAll('[data-pick]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-pick]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelectorAll('[data-preview]').forEach(item => { item.hidden = item.dataset.preview !== button.dataset.pick; });
    const reading = document.querySelector('.spread-reading');
    if (reading.getBoundingClientRect().top >= innerHeight) reading.scrollIntoView({ block: 'start' });
  });
});
