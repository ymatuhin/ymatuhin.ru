import assert from 'node:assert/strict';
import test from 'node:test';
import { addExternalLinkArrows, minifyHtmlAndInlineCss } from './transforms.js';

test('Отключает стрелку на самой ссылке и на группе ссылок', () => {
  const link = '<a href="https://t.me/yury_matuhin">Telegram</a>';
  const marked = link.replace('<a ', '<a data-no-external-arrow ');
  const group = `<nav data-no-external-arrow>${link}</nav>`;
  const result = addExternalLinkArrows.call({ outputPath: 'index.html' }, marked + group + link);
  assert.ok(result.startsWith(marked + group));
  assert.equal(
    result.slice((marked + group).length),
    '<a href="https://t.me/yury_matuhin">Telegra<span class="external-arrow">m</span></a>',
  );
});

test('Оборачивает последний символ, HTML-сущность или графему, а после вложенного тега ставит пустой span', () => {
  const input = [
    '<a href="https://example.com/a">ссылка&raquo;</a>',
    '<a href="https://example.com/b">ракета 🚀</a>',
    '<a href="https://example.com/c"><code>code</code></a>',
  ].join(' ');
  const result = addExternalLinkArrows.call({ outputPath: 'index.html' }, input);
  assert.equal(
    result,
    [
      '<a href="https://example.com/a">ссылка<span class="external-arrow">&raquo;</span></a>',
      '<a href="https://example.com/b">ракета <span class="external-arrow">🚀</span></a>',
      '<a href="https://example.com/c"><code>code</code>&#8288;<span class="external-arrow" aria-hidden="true"></span></a>',
    ].join(' '),
  );
});

test('Сохраняет пробел после ссылки со стрелкой при минификации HTML', async () => {
  const withArrow = addExternalLinkArrows.call(
    { outputPath: 'index.html' },
    '<p><a href="https://lifehacker.ru/">Lifehacker</a> и ещё</p>',
  );
  const minified = await minifyHtmlAndInlineCss.call({ outputPath: 'index.html' }, withArrow);
  assert.equal(
    minified,
    '<p><a href="https://lifehacker.ru/">Lifehacke<span class="external-arrow">r</span></a> и ещё</p>',
  );
});
