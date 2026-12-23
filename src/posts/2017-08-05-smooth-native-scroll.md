---
layout: post
title: Плавный, нативный скролл
description: >-
  О нативной плавной прокрутке внутри страницы без дополнительных JavaScript-библиотек.
  Показываю современный подход на CSS и браузерном API, который легче поддерживать.
tags:
  - development
  - frontend
  - javascript
  - scroll
image:
  path: scroll/scrollbar-windows.jpg
  alt: Полосы прокрутки семейства Windows
updated: 2026-12-24
upd: >-
  Полифил больше не нужен: `{ behavior: 'smooth' }` в JavaScript и CSS-свойство
  `scroll-behavior: smooth` поддерживаются всеми современными браузерами (включая Safari с
  версии 15.4). В CSS лучше включать плавную прокрутку внутри `@media (prefers-reduced-motion:
  no-preference)`.
redirects:
  - /front-end/smooth-native-scroll/
icon: mouse
---

{% mediaImage image.path, image.alt, "eager" %}

Плавная прокрутка до определенного места на странице — очень распространенная фича, особенно в лендингах. Еще один
классический случай — плавный переход по хэшу для навигации по странице.

Для этих задач уже написано много решений. В начале карьеры я и сам такое писал сначала на `jQuery`, а потом
на `requestAnimationFrame`. К счастью, о таких костылях можно забыть, потому что теперь можно передать дополнительный
параметр в метод `window.scroll`, в котором можно указать, что прокручивать нужно с анимацией.

## Покажи нам код

```js
window.scroll({
  top: 2500,
  left: 0,
  behavior: 'smooth'
});
```

[Демки](http://iamdustan.com/smoothscroll/){.bigger}

Без полифила работает только в Firefox, в Chrome под экспериментальным флагом. Можно
добавить [полифил](http://iamdustan.com/smoothscroll/), и заработает везде. Поэтому я советую использовать именно этот
метод для прокрутки на странице и отказаться от сторонних библиотек. А через пару лет можно будет и полифил выкинуть.

Работает для методов `scroll`, `scrollTo`, `scrollBy`, `scrollIntoView`.

### Ссылки

1. [GitHub полифила](https://github.com/iamdustan/smoothscroll)
2. [Черновик спецификации](https://drafts.csswg.org/cssom-view/#extensions-to-the-window-interface)
3. [Документация на MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-behavior)
