---
layout: post
title: Очищаем кэш ВКонтакте и Facebook при шаринге
description: >-
  Иногда Facebook не желает расшаривать наши страницы, по крайней мере, у меня так бывает часто.
  После нажатия на кнопку «поделиться» Facebook сообщает нам, что страница не найдена.
tags:
  - development
  - frontend
  - tools
  - social
  - archive
image:
  path: facebook_sharing_error/facebook_sharing_error.png
  alt: Ошибка при шаринге в Facebook — 404 Страница не найдена
updated: 2026-12-24
upd: >-
  В [Sharing Debugger](https://developers.facebook.com/tools/debug/) кнопка повторного
  сканирования теперь называется `Scrape Again`, документация `pages.clearCache` ВКонтакте
  переехала на [dev.vk.ru](https://dev.vk.ru/ru/method/pages.clearCache), а в Telegram превью
  ссылок обновляют через бота [@WebpageBot](https://t.me/WebpageBot).
redirects:
  - /front-end/clear_facebook_cache_on_sharing/
icon: share-2
---

Иногда Facebook не желает расшаривать наши страницы, по крайней мере, у меня так бывает часто. После нажатия на кнопку «_поделиться_» Facebook сообщает нам, что страница не найдена. Или, быть может, при попытке поделиться у вас показывается
совсем _другая картинка_. Надо это как-то исправлять.

{% mediaImage image.path, image.alt, "eager" %}

Но это легко исправить, нужно только знать, как. Как много все-таки в мире легких вещей, если только знать, как и что
делать :-)

Чтобы исправить ошибку «Страница не найдена» при шаринге, нужно _очистить КЭШ_ у Facebook. Для этого нужно перейти по
ссылке в [Debugger](https://developers.facebook.com/tools/debug/). Вы увидите поле, в которое нужно ввести
ссылку, которую у вас не получилось расшарить, и нажать на кнопку <mark>Debug</mark>.

{% mediaImage "facebook_sharing_error/facebook_debugger.png", "Debugger — окно для очистки КЭШа в Facebook" %}

После этого нужно нажать на кнопку <mark>Fetch new scrape information</mark>, чтобы Facebook обновил
информацию о нашей странице в своей базе. Кстати, этот способ также подойдет, если вы изменили заголовок или описание
вашей страницы, а при шаринге отображаются старые.

{% mediaImage "facebook_sharing_error/facebook_debugger_refetch.png", "Debugger — окно для очистки КЭШа в Facebook" %}

Теперь Facebook почистил свой кэш и обновил информацию о вашей странице. И её теперь можно легко расшарить с правильными
данными.

**UPD:** ВКонтакте тоже бывают такие проблемы, для этого есть [отдельная
страница](https://vk.com/dev/pages.clearCache), на которой нужно ввести url страницы.

{% mediaImage "facebook_sharing_error/vk_sharing.png", "Форма очистки кэша при шаринге ВКонтакте" %}
