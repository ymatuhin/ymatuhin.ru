const side = document.querySelector('.side');
const backdrop = document.querySelector('.backdrop');
const burger = document.querySelector('.burger');
const close = document.querySelector('.side__close');

function toggle(open) {
  side.classList.toggle('is-open', open);
  backdrop.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
}

burger.addEventListener('click', () => toggle(!side.classList.contains('is-open')));
close.addEventListener('click', () => toggle(false));
backdrop.addEventListener('click', () => toggle(false));
document.addEventListener('keydown', (e) => e.key === 'Escape' && toggle(false));
