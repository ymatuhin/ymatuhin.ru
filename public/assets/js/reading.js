const copyIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
const copiedIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m5 12 4 4L19 6"/></svg>';

function addCodeCopyButtons() {
  document.querySelectorAll('.prose pre').forEach((pre) => {
    const block = document.createElement('div');
    block.className = 'code-block';
    pre.before(block);
    block.append(pre);
    block.insertAdjacentHTML(
      'afterbegin',
      `<div class="code-tools"><span class="copy-status" role="status"></span><button class="code-copy" type="button" data-copy-code aria-label="Скопировать код" title="Скопировать код">${copyIcon}</button></div>`,
    );
  });
}

async function copyCode(button) {
  const block = button.closest('.code-block');
  const status = block.querySelector('.copy-status');
  clearTimeout(button.copyResetTimer);
  try {
    await navigator.clipboard.writeText(block.querySelector('pre').textContent);
    button.innerHTML = copiedIcon;
    button.setAttribute('aria-label', 'Скопировано');
    button.title = 'Скопировано';
    status.textContent = 'Скопировано';
  } catch {
    button.innerHTML = copyIcon;
    button.setAttribute('aria-label', 'Скопировать код');
    button.title = 'Скопировать код';
    status.textContent = 'Не удалось скопировать';
  }
  button.copyResetTimer = setTimeout(() => {
    button.innerHTML = copyIcon;
    button.setAttribute('aria-label', 'Скопировать код');
    button.title = 'Скопировать код';
    status.textContent = '';
  }, 2500);
}

// Native navigation and published anchors work without this enhancement.
for (const pre of document.querySelectorAll('.prose pre')) {
  const multiline = pre.textContent.trimEnd().includes('\n');
  pre.classList.toggle('pre-wrap', !multiline);
  pre.tabIndex = 0;
  pre.setAttribute(
    'aria-label',
    multiline ? 'Пример кода с горизонтальной прокруткой' : 'Пример кода',
  );
}
addCodeCopyButtons();
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-copy-code]');
  if (button) copyCode(button);
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
  if (!target) return;
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
});

const tocLinks = [...document.querySelectorAll('.toc-links a')];
const headings = [
  ...new Set(tocLinks.map((link) => document.getElementById(link.hash.slice(1)))),
].filter(Boolean);
function updateTocCurrent() {
  const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const current = atBottom
    ? headings.at(-1)
    : headings.findLast((heading) => heading.getBoundingClientRect().top <= innerHeight / 4);
  for (const link of tocLinks) {
    if (link.hash === `#${current?.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
function updateStickyRails() {
  const layout = document.querySelector('.frame > .layout');
  const inset = parseFloat(getComputedStyle(layout).paddingBlockStart);
  document.querySelectorAll('.site-author, .article-side').forEach((aside) => {
    const stack = aside.querySelector('.author-sticky') || aside;
    const children = [...stack.children].filter((element) => element.getClientRects().length);
    const height =
      children.reduce((sum, element) => sum + element.offsetHeight, 0) +
      parseFloat(getComputedStyle(stack).rowGap) * Math.max(0, children.length - 1);
    aside.dataset.fits = !aside.getClientRects().length
      ? 'false'
      : height + 2 * inset < innerHeight
        ? 'true'
        : 'bottom';
    aside.style.setProperty('--rail-height', `${height}px`);
  });
  updateTocCurrent();
}
let scrollFrame;
window.addEventListener(
  'scroll',
  () => {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = requestAnimationFrame(updateTocCurrent);
  },
  { passive: true },
);
window.addEventListener('resize', updateStickyRails);
const observer = new ResizeObserver(updateStickyRails);
document
  .querySelectorAll('.author-sticky, .article-side')
  .forEach((element) => observer.observe(element));
document.fonts.ready.then(updateStickyRails);
