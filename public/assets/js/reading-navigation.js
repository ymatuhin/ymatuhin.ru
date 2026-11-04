// Remember the originating link so keyboard readers can continue after Back.
const key = `reading-return:${location.pathname}${location.search}`;
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (
    !link ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  if (link.origin !== location.origin || link.target || link.hasAttribute('download')) return;
  if (link.pathname === location.pathname && link.search === location.search) return;
  try {
    sessionStorage.setItem(key, link.getAttribute('href'));
  } catch {
    /* Navigation works without storage. */
  }
});
window.addEventListener('pageshow', (event) => {
  if (!event.persisted && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward')
    return;
  try {
    const href = sessionStorage.getItem(key);
    const link = [...document.querySelectorAll('a[href]')].find(
      (link) => link.getAttribute('href') === href,
    );
    if (link) requestAnimationFrame(() => link.focus({ preventScroll: true }));
  } catch {
    /* Storage may be disabled. */
  }
});
