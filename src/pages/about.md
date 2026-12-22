---
layout: page
type: AboutPage
title: Обо мне
description: О Юрии Матюхине — фронтенд-разработчике и авторе блога ymatuhin.ru.
permalink: /about/
robots: noindex,follow
---

Фронтенд-разработчик и фронтенд-лид в [Lifehacker](https://lifehacker.ru/) и [BurningHut](https://burninghut.ru/). [На главной](/) пишу о разработке и полезных находках.

## Проекты

{% for project in featuredProjects -%}
- [{{ project.name }}]({{ project.link }}) — {{ project.summary }}
{% endfor %}

## Контакты

- Телеграм: [@ymatuhin](https://t.me/ymatuhin)
- Почта: [ym@ymatuhin.ru](mailto:ym@ymatuhin.ru)
- Гитхаб: [@ymatuhin](https://github.com/ymatuhin)

[//]: # (Я&nbsp;фронтенд-разработчик и&nbsp;минималист, разрабатываю сайты и&nbsp;веб-приложения **5&nbsp;лет** с&nbsp;2012&nbsp;года.)

[//]: # ()
[//]: # (Работаю удаленно из&nbsp;Брянской области, пишу&nbsp;на **[Vue.js]&#40;https://vuejs.org&#41; и [Nuxt.js]&#40;https://nuxtjs.org&#41;**, хочу работать на&nbsp;себя.)

[//]: # ()
[//]: # (В&nbsp;свободное время изучаю и&nbsp;тестирую новые технологии и&nbsp;фичи на&nbsp;своих [проектах]&#40;/projects/&#41;, изучаю английский, ремонтирую дом и&nbsp;отдыхаю.)

[//]: # ()
[//]: # ([Резюме]&#40;/resume/&#41; и&nbsp;[профиль на&nbsp;гитхабе]&#40;https://github.com/ymatuhin&#41;, там&nbsp;же есть несколько проектов.)

[//]: # ()
[//]: # (Лучший способ связаться со&nbsp;мной&nbsp;&mdash; написать мне на&nbsp;почту [ym@ymatuhin.ru]&#40;mailto:ym@ymatuhin.ru&#41;.)

[//]: # (Чаще чем на&nbsp;почте я&nbsp;бываю в твиттере [@ymatuhin]&#40;https://twitter.com/ymatuhin&#41;.)
