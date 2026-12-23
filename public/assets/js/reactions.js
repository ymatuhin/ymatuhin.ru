import { discussion, save } from './discussion.js';

const data = await discussion;
const groups = [...document.querySelectorAll('[data-reactions]')];
for (const note of new Set(groups.map(group => group.dataset.reactions))) {
  const copies = groups.filter(group => group.dataset.reactions === note);
  const buttons = copies.flatMap(group => [...group.querySelectorAll('[data-reaction]')]);
  const others = {};
  let counts = {};
  let timer;
  let saving = false;

  function message(text) {
    for (const group of copies) group.querySelector('[role=status]').textContent = text;
  }

  if (!data) {
    message('Не удалось загрузить реакции.');
    continue;
  }
  const readonly = Boolean(data.readonly);
  for (const row of data.reactions) {
    if (row.note !== note) continue;
    others[row.emoji] = row.total - (row.mine || 0);
    if (row.mine) counts[row.emoji] = row.mine;
  }
  let saved = { ...counts };
  const total = () => Object.values(counts).reduce((sum, value) => sum + value, 0);

  function render() {
    for (const button of buttons) {
      const id = button.dataset.reaction;
      const value = (others[id] || 0) + (counts[id] || 0);
      button.disabled = readonly || saving;
      button.setAttribute('aria-disabled', String(readonly || total() >= 10));
      button.dataset.selected = String(Boolean(counts[id]));
      const count = button.querySelector('.reaction-count');
      count.textContent = value;
      count.hidden = !value;
      button.setAttribute('aria-label', `${button.title}: ${value}`);
    }
  }

  async function flush() {
    clearTimeout(timer);
    if (saving || Object.keys({ ...counts, ...saved }).every(id => counts[id] === saved[id])) return;
    saving = true;
    render();
    try {
      await save({ type: 'reactions', note, counts, previous: saved });
      saved = { ...counts };
      message('');
    } catch (error) {
      counts = { ...saved };
      message(error.status === 409 ? 'Реакции изменились. Обновите страницу.' : 'Не удалось сохранить реакции. Попробуйте ещё раз.');
    } finally {
      saving = false;
      render();
    }
  }

  function change(id, delta) {
    if (saving || (delta > 0 ? total() >= 10 : !counts[id])) return;
    counts[id] = (counts[id] || 0) + delta;
    if (!counts[id]) delete counts[id];
    render();
    clearTimeout(timer);
    timer = setTimeout(flush, 500);
  }

  if (readonly) {
    render();
    message('Реакции временно недоступны.');
    continue;
  }

  for (const button of buttons) {
    button.addEventListener('click', () => change(button.dataset.reaction, 1));
    button.addEventListener('contextmenu', event => {
      event.preventDefault();
      change(button.dataset.reaction, -1);
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush();
  });
  render();
}
