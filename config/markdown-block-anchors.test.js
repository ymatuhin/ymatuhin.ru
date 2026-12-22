import { test } from 'node:test';
import assert from 'node:assert/strict';
import markdownIt from 'markdown-it';
import { blockAnchorsPlugin } from './markdown-block-anchors.js';

const md = markdownIt({ html: true }).use(blockAnchorsPlugin);
const render = (source) => md.render(source, { layout: 'post' });

test('wraps blocks in numbered anchors and links h2 and h3 to their own anchor', () => {
  assert.equal(
    render('Текст\n\n## Раздел `код`\n\n### Подраздел'),
    '<div class="blk" id="b1">\n<p class="lede">Текст</p>\n</div>\n'
      + '<div class="blk blk_h" id="b2">\n<h2><a class="heading-link" href="#b2">Раздел <code>код</code></a></h2>\n</div>\n'
      + '<div class="blk blk_h" id="b3">\n<h3><a class="heading-link" href="#b3">Подраздел</a></h3>\n</div>\n',
  );
});

test('leaves headings that already contain a link, and h4, unlinked', () => {
  const html = render('## [Источник](https://example.org/)\n\n## <a name="old">Старый якорь</a>\n\n#### Мелкий');
  assert.doesNotMatch(html, /heading-link/);
});

test('adds nothing outside notes', () => {
  assert.equal(md.render('## Раздел', {}), '<h2>Раздел</h2>\n');
});
