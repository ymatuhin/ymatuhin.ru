/**
 * Оборачивает каждый блок верхнего уровня в статье (layout: post) в
 * <div class="blk" id="bN">…<a class="bn" href="#bN">0N</a></div>.
 * Заголовкам собственный id не ставится: якорь блока — единственный.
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
      const label = String(n).padStart(2, '0');
      const classes = ['blk'];
      const id = `b${n}`;

      if (open.type === 'heading_open') classes.push('blk_h');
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
      after.content = `<a class="bn" href="#${id}" aria-label="Ссылка на блок ${n}">${label}</a></div>\n`;

      out.push(before, ...tokens.slice(i, j + 1), after);
      i = j;
    }

    state.tokens = out;
  });
}
