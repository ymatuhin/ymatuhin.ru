import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { DomUtils, parseDocument } from 'htmlparser2';

const channel = 'yury_matuhin';
const feed = `https://t.me/s/${channel}`;

function hasClass(name) {
  return (el) => el.attribs.class?.split(/\s+/).includes(name);
}

function parsePhotos(message, id) {
  const photos = DomUtils.findAll(hasClass('tgme_widget_message_photo_wrap'), message.children);
  return photos.map((photo, index) => {
    const url = photo.attribs.style?.match(/background-image:\s*url\(['"]?([^'")]+)['"]?\)/)?.[1];
    if (!/^https:\/\/cdn\d+\.(?:telesco\.pe|cdn-telegram\.org)\/file\//.test(url)) {
      throw new Error(`Не найден адрес фото в сообщении ${id}`);
    }
    return { url, path: `/assets/img/telegram/${id}-${index + 1}.jpg` };
  });
}

function render(node) {
  if (node.type === 'text') {
    return node.data.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  }
  if (node.type !== 'tag') return '';
  if (node.name === 'br') return '<br>';
  const content = node.children.map(render).join('');
  if (['b', 'strong', 'i', 'em', 'code', 's', 'u'].includes(node.name)) {
    return `<${node.name}>${content}</${node.name}>`;
  }
  const href = node.attribs.href;
  if (node.name === 'a' && /^https?:\/\//i.test(href) && URL.canParse(href)) {
    return `<a href="${new URL(href).href.replaceAll('&', '&amp;')}">${content}</a>`;
  }
  return content;
}

export function parsePage(html) {
  const page = parseDocument(html);
  const messages = DomUtils.findAll(
    (el) => el.attribs['data-post']?.startsWith(channel + '/'),
    page.children,
  );
  if (!messages.length) throw new Error('В ответе Telegram нет сообщений канала');

  const notes = [];
  for (const message of messages) {
    const post = message.attribs['data-post'];
    const id = post.slice(channel.length + 1);
    // Реплика к пересланному ответу бота без самого ответа непонятна.
    if (!/^\d+$/.test(id) || id === '35' || message.attribs.class?.includes('service_message'))
      continue;
    if (DomUtils.findOne(hasClass('tgme_widget_message_forwarded_from'), message.children))
      continue;
    const body = DomUtils.findOne(hasClass('js-message_text'), message.children);
    if (!body) continue;
    const text = DomUtils.getText(body).trim();
    if (!text || /^https?:\/\/ymatuhin\.ru\/posts\/\S+$/.test(text)) continue;

    const date = new Date(
      DomUtils.findOne((el) => el.name === 'time', message.children)?.attribs.datetime,
    ).toISOString();
    const url = `https://t.me/${post}`;
    const firstLine = text
      .split('\n')[0]
      .replace(/[<>]/g, '')
      .replace(/\s+(?:—\s+)?https?:\/\/\S+$/, '')
      .trim();
    const description =
      firstLine.length > 100 ? firstLine.slice(0, 100).replace(/\s+\S*$/, '') + '…' : firstLine;
    const photos = parsePhotos(message, id);
    const images = photos
      .map(({ path }) => `<p><img src="${path}" alt="" loading="lazy"></p>\n`)
      .join('');
    const content = `---
layout: post
templateEngineOverride: false
mini: true
source: telegram
sourceUrl: ${url}
date: ${date}
description: ${JSON.stringify(description)}
---
<p>${render(body)}</p>
${images}`;
    const file = `src/posts/${date.slice(0, 10)}-telegram-${id}.html`;
    notes.push({ file, content, photos });
  }
  const before = DomUtils.findOne((el) => el.attribs['data-before'], page.children)?.attribs[
    'data-before'
  ];
  return { notes, before };
}

if (import.meta.main) {
  let url = feed;
  let cursor = Infinity;
  let added = 0;
  while (url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`Telegram HTTP ${response.status}`);
    const { notes, before } = parsePage(await response.text());
    if (before && !(Number(before) > 0 && Number(before) < cursor))
      throw new Error('Некорректная пагинация Telegram');
    cursor = Number(before);
    url = before ? `${feed}?before=${cursor}` : null;
    for (const { file, content, photos } of notes) {
      if (existsSync(file)) continue;
      for (const photo of photos) {
        const image = await fetch(photo.url, {
          redirect: 'error',
          signal: AbortSignal.timeout(30000),
        });
        if (!image.ok || image.headers.get('content-type') !== 'image/jpeg') {
          throw new Error(`Не удалось скачать фото ${photo.path}: HTTP ${image.status}`);
        }
        mkdirSync('public/assets/img/telegram', { recursive: true });
        writeFileSync('public' + photo.path, new Uint8Array(await image.arrayBuffer()));
      }
      writeFileSync(file, content, { flag: 'wx' });
      added++;
    }
  }
  console.log(`Добавлено заметок из Telegram: ${added}`);
}
