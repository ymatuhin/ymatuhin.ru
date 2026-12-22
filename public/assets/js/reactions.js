// Interface preview only: counts live in this page and reset on reload.
// Counts are kept per note (data-reactions); copies of the same note's reactions stay in sync.
const limit = 10;
const counts = {};
const buttons = [...document.querySelectorAll('[data-reactions] [data-reaction]')];
const noteOf = (button) => button.closest('[data-reactions]').dataset.reactions;
const total = (note) => Object.values(counts[note] || {}).reduce((sum, count) => sum + count, 0);

function render(note, id) {
  const noteButtons = buttons.filter((item) => noteOf(item) === note);
  const value = counts[note][id];
  const atLimit = total(note) >= limit;
  for (const button of noteButtons) {
    // Keep focus and allow right-clicks even when adding more reactions is disabled.
    if (atLimit) button.setAttribute('aria-disabled', 'true');
    else button.removeAttribute('aria-disabled');
    if (button.dataset.reaction !== id) continue;
    const count = button.querySelector('.reaction-count');
    button.dataset.selected = String(value > 0);
    count.textContent = value;
    count.hidden = value === 0;
    button.setAttribute('aria-label', `${button.title}: ${value}`);
  }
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
  button.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    const note = noteOf(button);
    const id = button.dataset.reaction;
    if (!counts[note]?.[id]) return;
    counts[note][id] -= 1;
    render(note, id);
  });
}
