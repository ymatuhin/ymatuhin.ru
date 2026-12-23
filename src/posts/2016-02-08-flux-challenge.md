---
layout: post
title: На чем тестировать JavaScript-фреймворки
description: >-
  Вы увидели новый фреймворк, который, конечно, в миллион раз лучше текущего. Заманчиво, но
  использовать его в боевом проекте еще рано. А что тогда делать?
tags:
  - development
  - frontend
  - javascript
  - frameworks
  - testing
  - archive
image:
  path: test-framework/frameworks.jpg
  alt: 'Разнообразие JavaScript-фреймворков'
redirects:
  - /front-end/flux-challenge/
icon: flask-conical
---

{% mediaImage image.path, image.alt, "eager", true %}

Вы увидели новый фреймворк, который, конечно, в миллион раз лучше текущего. Заманчиво, но использовать его в боевом
проекте нельзя, т.к. нет опыта работы с ним, непонятны сильные и слабые стороны.

Для этой цели подходят сторонние проекты. В зависимости от проекта вы можете не найти слабые и сильные стороны
фреймворка. А что делать, если таких проектов нет?

Первое, что приходит в голову, — [TodoMVC](http://todomvc.com){rel="nofollow"}. Попробуйте реализовать сами, а потом
сверьтесь с решением, если такое существует. Обычно на этом идеи заканчиваются, но только не у нас 😏

Когда я проходил [курс по архитектуре](/posts/smartjs_started_a_course_on_architecture/), у меня было интересное
задание — реализовать базу данных ситхов. Как нам объяснили позже, это задание придумал André Staltz, чтобы показать
недостатки Flux-архитектуры. Но другим архитектурам тоже приходится несладко.

{% mediaImage "test-framework/sith-database.gif", "Flux Challenge — база данных ситхов", "lazy", true %}

Подробнее о задании читайте в репозитории [Flux challenge](https://github.com/staltz/flux-challenge){rel="nofollow"}
или на русском [у меня](https://github.com/ymatuhin/architect/blob/master/learning-1-sith-backbone/README.md){rel="nofollow"}.

Также есть еще одно нетривиальное, но простое задание, чтобы показать проблему взаимодействия Redux и
react-router, — [friend-list](https://github.com/DerekCuevas/friend-list). Там же в репозитории можно посмотреть решения
на [Cycle.js](http://cycle.js.org/).

{% mediaImage "test-framework/friendlist.gif", "Friend List" %}

А на чем вы тестируете новые технологии?
