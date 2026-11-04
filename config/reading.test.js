import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pluralRu, readingResources } from './reading.js';

const collect = (html) => readingResources(html, '/posts/example/', 'https://ymatuhin.ru');

test('collects rendered link text, decodes entities and preserves URL parameters', () => {
  assert.deepEqual(collect('<a href="https://example.org/?a=1&amp;b=2">A &amp; <em>B</em></a>'), [
    { title: 'A & B', url: 'https://example.org/?a=1&b=2', host: 'example.org' },
  ]);
});

test('deduplicates resolved URLs in first-appearance order, preserving distinct fragments', () => {
  const result = collect('<a href="/about/">Обо мне</a><a href="https://ymatuhin.ru/about/">Повтор</a><a href="https://example.org/#one">Один</a><a href="https://example.org/#two">Два</a>');
  assert.deepEqual(result.map(item => item.title), ['Обо мне', 'Один', 'Два']);
  assert.equal(result[0].url, '/about/');
});

test('ignores block anchors, same-document links and non-web schemes', () => {
  assert.deepEqual(collect('<a href="#b1">01</a><a href="/posts/example/#b2">02</a><a href="https://ymatuhin.ru/posts/example/">Эта заметка</a><a href="mailto:me@example.org">Email</a><a href="javascript:alert(1)">JS</a><a href="data:text/html,hello">Data</a><a href="http://[">Invalid</a>'), []);
});

test('ignores examples and inert markup, but keeps real relative and protocol-relative links', () => {
  const html = '<pre><a href="https://example.org/ignored">Пример</a></pre><template><a href="/ignored/">Шаблон</a></template><code>&lt;a href="/fake/"&gt;</code><a href="../another/">Другая</a><a href="//www.example.org/">Сайт</a>';
  assert.deepEqual(collect(html), [
    { title: 'Другая', url: '../another/', host: 'ymatuhin.ru' },
    { title: 'Сайт', url: '//www.example.org/', host: 'example.org' },
  ]);
});

test('uses image alt or hostname for links with no text, and handles empty notes', () => {
  assert.deepEqual(collect('<a href="https://example.org/photo"><img alt="Фото"></a><a href="https://other.org/"></a>').map(item => item.title), ['Фото', 'other.org']);
  assert.deepEqual(collect('<p>Без ссылок</p>'), []);
});

test('pluralRu picks the Russian form by count', () => {
  const forms = 'ссылка|ссылки|ссылок';
  assert.deepEqual([1, 2, 5, 11, 12, 21, 22, 25, 111].map((n) => pluralRu(n, forms)), [
    '1 ссылка', '2 ссылки', '5 ссылок', '11 ссылок', '12 ссылок', '21 ссылка', '22 ссылки', '25 ссылок', '111 ссылок',
  ]);
});
