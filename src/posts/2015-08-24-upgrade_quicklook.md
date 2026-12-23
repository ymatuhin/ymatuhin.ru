---
layout: post
title: Улучшаем «быстрый просмотр» (Quick Look) в Mac OS
description: >-
  Quick Look — незаменимая вещь для маководов, жаль, что она не работает с некоторыми файлами,
  которые относятся к веб-разработке.
tags:
  - non-development
  - tools
  - macos
  - lifehacks
  - archive
image:
  path: quicklook/preview.png
  alt: Окно быстрого просмотра Quick Look в Mac OS
updated: 2026-12-24
upd: >-
  Начиная с macOS 15 Sequoia система перестала поддерживать старые плагины `.qlgenerator` из
  `~/Library/QuickLook`. Теперь расширения Quick Look поставляются внутри обычных приложений
  (например, [Syntax Highlight](https://github.com/sbarex/SourceCodeSyntaxHighlight) для
  подсветки кода), а формат WebP поддерживается macOS из коробки.
redirects:
  - /blog/upgrade_quicklook/
icon: scan-search
---

{% mediaImage image.path, image.alt, "eager" %}

Quick Look — незаменимая вещь для маководов, жаль, что она не работает с некоторыми файлами, которые относятся к
веб-разработке. Было бы неплохо просматривать Markdown, JSON и файлы без расширений с подсветкой синтаксиса, а также WebP-изображения...

В этой статье я расскажу о плагинах к «быстрому просмотру» и их установке.

## Теория

Quick Look поддерживает установку сторонних плагинов, которые расширяют функционал «быстрого просмотра». Чтобы
установить плагин, скопируйте файл с расширением `.qlgenerator` в папку `~/Library/QuickLook` или `/Library/QuickLook` и
перезапустите Finder.

Чтобы перезапустить Finder — нажмите `alt` и кликните правой кнопкой мыши по его иконке в Dock. Выберите нижний пункт
`Relaunch`.

## Плагины для Quick Look

* **[QLMarkdown](https://github.com/toland/qlmarkdown)** — добавляет просмотр `markdown`
  файлов // [скачать файл](https://github.com/downloads/toland/qlmarkdown/QLMarkdown-1.3.zip)

{% mediaImage "quicklook/markdown.png", "Плагин для Quick Look — QLMarkdown" %}

* **[QLColorCode](https://code.google.com/p/qlcolorcode/)** — добавляет подсветку
  синтаксиса // [скачать файл](https://qlcolorcode.googlecode.com/files/QLColorCode-2.0.2.tgz)

{% mediaImage "quicklook/highlight.png", "Плагин для Quick Look — QLColorCode" %}

* **[QLStephen](https://github.com/whomwah/qlstephen/releases)** — для просмотра файлов без расширения (README,
  CHANGELOG и т.д.) // [скачать файл](https://github.com/whomwah/qlstephen/releases)

{% mediaImage "quicklook/changelog.png", "Плагин для Quick Look — QLStephen" %}

* **[QuickLookJSON](http://www.sagtau.com/quicklookjson.html)** — предпросмотр JSON с поддержкой
  фолдинга // [скачать файл](http://www.sagtau.com/media/QuickLookJSON.qlgenerator.zip)

{% mediaImage "quicklook/json.png", "Плагин для Quick Look — QuickLookJSON" %}

* **[qlImageSize](https://github.com/Nyx0uf/qlImageSize)** — добавление размера и разрешения в заголовок «быстрого
  просмотра» // [скачать файл](https://github.com/Nyx0uf/qlImageSize#installation)

{% mediaImage "quicklook/images.png", "Плагин для Quick Look — qlImageSize" %}

* **[WebP](https://github.com/dchest/webp-quicklook)** — поддержка формата
  WebP // [скачать файл](https://github.com/dchest/webp-quicklook/releases)

Плагины работают в OS X El Capitan. Не забудьте перезапустить `Finder`.

**P.S.** Перейти в директорию `/Library/QuickLook` можно через `Finder`. Нажмите в нем `CMD + SHIFT + G` и введите путь.
Или через терминал: введите `cd /Library/QuickLook && open .`.
