---
layout: post
title: Подтверждение диалогов через клавиатуру в Mac OS
description: >-
  При появлении диалога по умолчанию у нас нет возможности переключить фокус на другую кнопку с
  помощью клавиатуры, только мышкой или трекпадом.
tags:
  - non-development
  - lifehacks
  - macos
  - archive
image:
  path: mac/dialog.png
  alt: Диалог смены расширения у файла в Mac OS
redirects:
  - /blog/mac-os-confirm-from-keyboard/
icon: command
---

{% mediaImage image.path, image.alt, "eager" %}

При появлении диалога по умолчанию у нас нет возможности переключить фокус на другую кнопку с помощью клавиатуры,
только мышкой или трекпадом. Но это поведение легко исправить.

Нужно только в настройках (System Preferences —> Keyboard & Mouse —> Keyboard Shortcuts) указать внизу пункт «__All
controls__».

{% mediaImage "mac/preferences.png", "Mac OS окно настроек клавиатуры" %}

Теперь, чтобы переключить фокус между кнопками, нажмите `tab` или `shift + tab`, а чтобы выбрать нужный пункт, нажмите
пробел.

{% mediaImage "mac/dialog.gif", "Mac OS — смена расширения файла через клавиатуру" %}

Я пользуюсь маком уже полтора года и только сегодня узнал, как изменить это поведение. Удивляюсь только, почему
разработчики не включили эту настройку по умолчанию.

## Дополнение от 17.11.2015

В OS X доступно сочетание клавиш `CMD + D` для нажатия на кнопку «Don't Save». Спасибо `zencoder`
за [комментарий](https://disqus.com/home/discussion/ymatuhin/mac_os_95/#comment-2364464096){rel="nofollow"}.
