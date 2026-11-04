---
layout: post
title: Исключаем папки из обычного и Fuzzy поиска в Atom
description: >-
  Порой, чтобы открыть нужный файл, нужно знать все его название. А все из-за того, что у нас
  очень много файлов в папках node_modules и bower_components и они мешают открытию написанных нами
  файлов.
tags:
  - development
  - tools
  - editors
  - atom
  - archive
redirects:
  - /tools/atom_exclude_foilder/
  - /posts/atom_exclude_foilder/
icon: folder-x
---

Порой, чтобы открыть нужный файл, нужно знать все его название. А все из-за того, что у нас очень много файлов в папках
`node_modules` и `bower_components` и они мешают открытию написанных нами файлов.

Решается эта <em>проблема</em> достаточно легко. Заходим в настройки Config (Atom → Open Your Config). Ищем там строку
`core` и дописываем туда `ignoredNames`:

```bash
core:
  ignoredNames: [
    "node_modules"
    "bower_components"
    ".tmp"
  ]
```

Теперь все файлы внутри этих папок исключены из поиска обычного и Fuzzy. И нужные нам файлы легко будет найти.
