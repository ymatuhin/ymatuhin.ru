---
layout: post
title: Время обновить clearfix
description: >-
  Clearfix — вспомогательный класс в css, с помощью которого мы исправляем схлопывающиеся размеры
  контейнера у плавающих элементов.
tags:
  - development
  - frontend
  - css
  - archive
image:
  path: clearfix/clearfix.png
  alt: Как работает Clearfix CSS
updated: 2026-12-24
upd: >-
  Для раскладки страниц вместо `float` используют Flexbox и CSS Grid. А если обтекание всё же
  нужно, вместо хака с псевдоэлементами достаточно задать контейнеру `display: flow-root;` — он
  поддерживается всеми современными браузерами.
redirects:
  - /front-end/float_and_clearfix/
icon: text-align-start
---

Clearfix — вспомогательный класс в css, с помощью которого мы исправляем схлопывающиеся размеры контейнера у
плавающих элементов.

{% mediaImage image.path, image.alt, "eager" %}

## Clearfix раньше

Если вы знаете, что такое clearfix, то, вероятно, вы читали о нем в старых статьях и книгах. В которых встречали
следующий код или его разновидности:

```css
.clearfix {
  zoom: 1;
}

.clearfix:before,
.clearfix:after {
  content: "";
  display: table;
}

.clearfix:after {
  clear: both;
}
```

Он рабочий, но проблема в том, что он поддерживает устаревшие `IE 6/7`. Вы еще поддерживаете эти браузеры?

## Clearfix сейчас

Если у вас поддержка браузеров начиная с `IE 8`, то воспользуйтесь сокращенной версией:

```css
.clearfix:after {
  content: "";
  display: table;
  clear: both;
}
```

Немножко экономии и эстетической красоты 😊
Я редко пользуюсь этим классом, ведь, установив у контейнера значение `overflow` в `hidden` или `auto`, мы добиваемся
тех же результатов.
А вы используете clearfix css в своих проектах? 😉

**UPD:** про виды clearfix и их работу можно прочитать
в [этой статье](http://css-live.ru/tricks/novaya-alternativa-clearfix-u-i-overflowhidden.html).
