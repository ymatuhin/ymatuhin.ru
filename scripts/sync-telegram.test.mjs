import assert from 'node:assert/strict';
import test from 'node:test';
import { parsePage } from './sync-telegram.mjs';

function message(id, body, extra = '') {
  return `<div data-post="yury_matuhin/${id}" class="tgme_widget_message ${extra}">
    <div class="js-message_text">${body}</div>
    <time datetime="2023-12-28T01:55:54+03:00"></time>
  </div>`;
}

test('Сохраняет дату, форматирование и безопасные ссылки', () => {
  const { notes, before } = parsePage(
    '<a data-before="56"></a>' +
      message(
        56,
        '<b>раз<br><br>два</b> <a href="https://example.org/" onclick="bad()">сайт</a> <a href="javascript:bad()">текст</a> &lt;script&gt;',
      ),
  );
  assert.equal(before, '56');
  assert.equal(notes.length, 1);
  const [{ file, content }] = notes;
  assert.equal(file, 'src/posts/2023-12-27-telegram-56.html');
  assert.ok(content.includes('sourceUrl: https://t.me/yury_matuhin/56'));
  assert.ok(content.includes('date: 2023-12-27T22:55:54.000Z'));
  assert.ok(
    content.includes(
      '<p><b>раз<br><br>два</b> <a href="https://example.org/">сайт</a> текст &lt;script&gt;</p>',
    ),
  );
});

test('Пропускает служебные сообщения, пересылки и ссылки на свои статьи', () => {
  const html =
    message(1, 'Channel created', 'service_message') +
    message(36, '<span class="tgme_widget_message_forwarded_from">автор</span>') +
    message(54, '<a href="https://ymatuhin.ru/posts/test/">https://ymatuhin.ru/posts/test/</a>');
  assert.deepEqual(parsePage(html).notes, []);
  assert.throws(() => parsePage('<html></html>'), /нет сообщений/);
});

test('Сохраняет порядок фото и заменяет временные адреса на локальные', () => {
  const photo = (url) =>
    `<a class="tgme_widget_message_photo_wrap" style="background-image:url('${url}')"></a>`;
  const urls = ['https://cdn4.telesco.pe/file/a.jpg', 'https://cdn1.cdn-telegram.org/file/b.jpg'];
  const html = message(57, 'Альбом').replace('<time', urls.map(photo).join('') + '<time');
  const [note] = parsePage(html).notes;
  assert.deepEqual(
    note.photos.map(({ url }) => url),
    urls,
  );
  assert.match(
    note.content,
    /src="\/assets\/img\/telegram\/57-1.jpg".*\n.*src="\/assets\/img\/telegram\/57-2.jpg"/,
  );
  assert.ok(!note.content.includes('https://cdn'));
  assert.throws(() => parsePage(html.replace('cdn4.telesco.pe', 'example.com')), /адрес фото/);
});
