import assert from 'node:assert/strict';
import test from 'node:test';
import { addExternalLinkArrows } from './transforms.js';

test('Отключает стрелку на самой ссылке и на группе ссылок', () => {
  const link = '<a href="https://t.me/yury_matuhin">Telegram</a>';
  const marked = link.replace('<a ', '<a data-no-external-arrow ');
  const group = `<nav data-no-external-arrow>${link}</nav>`;
  const result = addExternalLinkArrows.call({ outputPath: 'index.html' }, marked + group + link);
  assert.ok(result.startsWith(marked + group));
  assert.match(result.slice((marked + group).length), /class="external-arrow"/);
});
