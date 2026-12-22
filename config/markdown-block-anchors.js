/**
 * Оборачивает каждый блок верхнего уровня в статье (layout: post) в
 * <div class="blk" id="bN">…</div>, сохраняя опубликованные якоря.
 * Заголовкам собственный id не ставится: якорь блока — единственный.
 * Текст заголовков h2 и h3 становится ссылкой на этот якорь, чтобы ссылку на раздел
 * можно было скопировать.
 */
export function blockAnchorsPlugin(md) {
  md.core.ruler.push('block-anchors', (state) => {
    if (state.env?.layout !== 'post') return;

    const tokens = state.tokens;
    let n = 0;
    let firstParagraph = true;
    const out = [];

    for (let i = 0; i < tokens.length; i++) {
      const open = tokens[i];
      if (open.level !== 0 || open.type === 'hr' || open.hidden) {
        out.push(open);
        continue;
      }
      if (open.type === 'html_block' && /^\s*<!--[\s\S]*-->\s*$/.test(open.content)) {
        out.push(open);
        continue;
      }

      let j = i;
      if (open.nesting === 1) {
        while (j < tokens.length && !(tokens[j].nesting === -1 && tokens[j].level === 0)) j++;
      }

      n++;
      const classes = ['blk'];
      const id = `b${n}`;

      if (open.type === 'heading_open' || (open.type === 'html_block' && /^\s*<h[2-6]\b/i.test(open.content))) {
        classes.push('blk_h');
      }
      if (open.type === 'heading_open' && ['h2', 'h3'].includes(open.tag)) linkHeading(state, tokens[i + 1], id);
      if (open.type === 'fence' || open.type === 'code_block') classes.push('blk_pre');
      if (open.type === 'paragraph_open' && firstParagraph) {
        open.attrJoin('class', 'lede');
        firstParagraph = false;
      }

      const before = new state.Token('html_block', '', 0);
      before.block = true;
      before.content = `<div class="${classes.join(' ')}" id="${id}">\n`;
      const after = new state.Token('html_block', '', 0);
      after.block = true;
      after.content = '</div>\n';

      out.push(before, ...tokens.slice(i, j + 1), after);
      i = j;
    }

    state.tokens = out;
  });
}

// A heading that already holds a link stays as it is: links cannot nest.
function linkHeading(state, inline, id) {
  const children = inline?.children ?? [];
  const hasLink = children.some(
    (token) => token.type === 'link_open' || (token.type === 'html_inline' && /<a\b/i.test(token.content)),
  );
  if (!children.length || hasLink) return;
  const open = new state.Token('html_inline', '', 0);
  open.content = `<a class="heading-link" href="#${id}">`;
  const close = new state.Token('html_inline', '', 0);
  close.content = '</a>';
  inline.children = [open, ...children, close];
}
