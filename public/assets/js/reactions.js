// Interface preview only: counts live in this page and reset on reload.
// Counts are kept per note (data-reactions); copies of the same note's reactions stay in sync.
const limit = 10;
const counts = {};
const buttons = [...document.querySelectorAll('[data-reactions] [data-reaction]')];
const noteOf = (button) => button.closest('[data-reactions]').dataset.reactions;
const total = (note) => Object.values(counts[note] || {}).reduce((sum, count) => sum + count, 0);

function render(note, id) {
  const noteButtons = buttons.filter((item) => noteOf(item) === note);
  for (const button of noteButtons.filter((item) => item.dataset.reaction === id)) {
    const count = button.querySelector('.reaction-count');
    button.dataset.selected = 'true';
    count.textContent = counts[note][id];
    count.hidden = false;
    button.setAttribute('aria-label', `${button.title}: ${counts[note][id]}`);
  }
  // aria-disabled, not disabled: the pressed button keeps keyboard focus at the limit.
  if (total(note) >= limit) for (const button of noteButtons) button.setAttribute('aria-disabled', 'true');
}

for (const button of buttons) {
  button.disabled = false;
  button.addEventListener('click', () => {
    const note = noteOf(button);
    if (total(note) >= limit) return;
    const id = button.dataset.reaction;
    counts[note] ??= {};
    counts[note][id] = (counts[note][id] || 0) + 1;
    render(note, id);
  });
}
