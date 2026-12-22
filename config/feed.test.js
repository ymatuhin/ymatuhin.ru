import { test } from 'node:test';
import assert from 'node:assert/strict';
import { absoluteUrls } from './feed.js';

const base = 'https://ymatuhin.ru/posts/example/';

test('resolves relative links, anchors and images against the note URL', () => {
  assert.equal(
    absoluteUrls('<a href="/posts/other/">a</a><a href="#b2">b</a><img src="cover.jpg">', base),
    '<a href="https://ymatuhin.ru/posts/other/">a</a><a href="https://ymatuhin.ru/posts/example/#b2">b</a><img src="https://ymatuhin.ru/posts/example/cover.jpg">',
  );
});

test('resolves every srcset candidate and keeps its descriptor', () => {
  assert.equal(
    absoluteUrls('<source srcset="/img/a-640.webp 640w, /img/a-1280.webp 1280w">', base),
    '<source srcset="https://ymatuhin.ru/img/a-640.webp 640w, https://ymatuhin.ru/img/a-1280.webp 1280w">',
  );
});

test('keeps absolute and mailto links as they are', () => {
  const html = '<a href="https://example.org/?a=1&amp;b=2">x</a><a href="mailto:ym@ymatuhin.ru">y</a>';
  assert.equal(absoluteUrls(html, base), html);
});
