// The typeface switcher: one choice for the whole site, kept in localStorage.
const select = document.querySelector('[data-font-select]');
const root = document.documentElement;
const storageKey = 'ymatuhin:font';

function storedFont() {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function rememberFont(value) {
  try {
    localStorage.setItem(storageKey, value);
  } catch {
    // The choice still applies for this page.
  }
}

if (select) {
  const available = [...select.options].map((option) => option.value);
  const initial = storedFont();
  if (initial && available.includes(initial)) {
    root.dataset.font = initial;
  }
  if (!available.includes(root.dataset.font)) {
    root.dataset.font = 'onest';
  }
  select.value = root.dataset.font;
  select.addEventListener('change', () => {
    root.dataset.font = select.value;
    rememberFont(select.value);
    document.fonts.ready.then(() => window.dispatchEvent(new Event('resize')));
  });
}
