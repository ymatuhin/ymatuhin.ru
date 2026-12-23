---
layout: post
title: jQuery.width без округления
description: >-
  Я обнаружил, что jQuery.width округляет значения. Из-за этого у меня была проблема в 1px при
  некоторых разрешениях.
tags:
  - development
  - frontend
  - javascript
  - jquery
  - tips
  - archive
image:
  path: jquery/jquery.jpg
  alt: jQuery.width
updated: 2026-12-24
upd: >-
  В современных версиях jQuery `.width()` тоже умеет возвращать дробные значения. При замене
  важно помнить разницу: `.width()` измеряет только ширину содержимого, а
  `getBoundingClientRect().width` включает `padding`, `border` и учитывает CSS-трансформации.
redirects:
  - /front-end/jquery-width/
icon: move-horizontal
---

{% mediaImage image.path, image.alt, "eager" %}

Я обнаружил, что `jQuery.width()` округляет значения. Так же, как и `.height()`. Из-за этого у меня была проблема в `1px`
при некоторых разрешениях.

Если нужен размер &laquo;как есть&raquo;, то используйте нативный метод `getBoundingClientRect`.

## Пример

```js
$(".element")[0].getBoundingClientRect().width
$(".element")[0].getBoundingClientRect().height
// или
$(".element").get(0).getBoundingClientRect().width
$(".element").get(0).getBoundingClientRect().height
```

### Совместимость

Методу в обед сто лет, а я узнал о нем только вчера.

{% mediaImage "jquery/support.png", "Поддержка метода getBoundingClientRect" %}

Полезная информация этого поста влезает в твит, но твиты уходят в небытие, и больше их никто не прочитает. Поэтому я
публикую это в блоге.
