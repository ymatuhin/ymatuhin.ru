// Собирает index.html и post.html из *.src.html и партиалов
import fs from 'node:fs';
import path from 'node:path';

const dir = path.dirname(new URL(import.meta.url).pathname);
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
const logo = fs
  .readFileSync(path.join(dir, '../../src/includes/svg/logo.svg'), 'utf8')
  .replace(/fill="#000"/g, '')
  .replace(/\n/g, ' ');

const partials = {
  SIDE: read('_side.html'),
  TOP: read('_top.html'),
  FOOT: read('_foot.html'),
};

for (const src of fs.readdirSync(dir).filter((f) => f.endsWith('.src.html'))) {
  let html = read(src);
  const crumb = (html.match(/<!--CRUMB:(.*?)-->/) || [])[1] || '';
  const isHome = src.startsWith('index');
  html = html
    .replace('<!--SIDE-->', partials.SIDE.replace('<!--ACTIVE-HOME-->', isHome ? 'is-active' : ''))
    .replace('<!--TOP-->', partials.TOP.replace('<!--CRUMB-->', crumb))
    .replace('<!--FOOT-->', partials.FOOT)
    .replace(/<!--CRUMB:.*?-->\n?/, '')
    .replaceAll('<!--LOGO-->', logo);
  fs.writeFileSync(path.join(dir, src.replace('.src', '')), html);
  console.log('built', src.replace('.src', ''));
}
