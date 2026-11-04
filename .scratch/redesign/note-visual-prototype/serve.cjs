// Throwaway stage-05 editorial study, ?type=lora|literata|pt; composition B.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const project = path.resolve(__dirname, '../../..');
const eleventyRequire = createRequire(require.resolve('@11ty/eleventy'));
const matter = eleventyRequire('gray-matter');
const { Liquid } = eleventyRequire('liquidjs');
const md = require('markdown-it')({ html: true, linkify: true }).use(require('markdown-it-attrs'));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const liquid = new Liquid();
liquid.registerTag('mediaImage', {
  parse(token) { this.args = token.args.split(/,\s*(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)/); },
  *render(ctx) {
    const values = [];
    for (const arg of this.args) values.push(yield this.liquid.evalValue(arg.trim(), ctx));
    return `<figure><img src="/assets/img/${esc(values[0])}" alt="${esc(values[1])}" loading="eager">${values[3] ? `<figcaption>${esc(values[1])}</figcaption>` : ''}</figure>`;
  },
});
const definitions = [
  ['short', 'Короткая с изображением', '2026-02-26-claude-ai-easier-to-sign-up.md'],
  ['long', 'Длинная статья: AMP', '2016-11-03-amp.md'],
  ['title', 'Длинный заголовок', '2015-10-16-11grade.md'],
  ['personal', 'Личная запись: привычки', '2015-02-08-experiment_good_habits_21_days.md'],
  ['links', 'Подборка ссылок', '2015-05-01-git_guidelines_in_russian.md'],
];
// Multi-line code scrolls inside its block and can be focused; a single line wraps instead.
const renderMarkdown = source => md.render(source).replace(/<pre>(<code[^>]*>)([\s\S]*?)<\/code><\/pre>/g, (_, open, code) => code.trimEnd().includes('\n')
  ? `<pre tabindex="0" aria-label="Пример кода с горизонтальной прокруткой">${open}${code}</code></pre>`
  : `<pre class="pre-wrap">${open}${code}</code></pre>`);
async function loadSamples() {
  const samples = [];
  for (const [id, label, file] of definitions) {
    const source = matter(fs.readFileSync(path.join(project, 'src/posts', file), 'utf8'));
    let body = renderMarkdown(await liquid.parseAndRender(source.content, source.data));
    const headings = [];
    body = body.replace(/<h([23])>(.*?)<\/h\1>/g, (_, level, html) => {
      const id = `section-${headings.length + 1}`;
      headings.push({ id, level: Number(level), text: html.replace(/<[^>]+>/g, '') });
      return `<h${level} id="${id}">${html}</h${level}>`;
    });
    samples.push({ id, label, title: source.data.title, body, headings,
      date: file.slice(0, 10), tags: source.data.tags.filter(t => t !== 'archive'),
      outdated: source.data.tags.includes('archive'), file,
      href: '/posts/' + file.slice(11, -3) + '/', mini: false });
  }
  const mini = [
    ['mini-link', 'Мини: находка со ссылкой', 'Вернулся к своей [подборке руководств по Git](https://ymatuhin.ru/posts/git_guidelines_in_russian/). Оставлю здесь, чтобы в следующий раз не искать по закладкам.', ['git']],
    ['mini-personal', 'Мини: личная запись', 'Сегодня гуляли с сыном без плана. Полчаса смотрели, как экскаватор копает яму.\n\nКажется, иногда лучший план на вечер — никуда не торопиться.', []],
    ['mini-code', 'Мини: короткий код', "Оставлю себе команду для поиска незакрытых TODO:\n\n```sh\nrg 'TODO' src\n```\n\nУдобно перед тем, как решить, что работа уже закончена.", ['development']],
  ];
  for (const [id, label, body, tags] of mini) samples.push({ id, label, title: '', body: renderMarkdown(body), headings: [], date: '2026-10-12', tags, outdated: false, mini: true });
  return samples;
}
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/samples.json') {
    res.setHeader('Content-Type', mime['.json']);
    return res.end(JSON.stringify(await loadSamples()));
  }
  const publicAsset = url.pathname.startsWith('/assets/');
  const root = publicAsset ? path.join(project, 'public') : __dirname;
  const name = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname).slice(1);
  const file = path.resolve(root, name);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404); return res.end('Not found');
  }
  res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
server.listen(Number(process.env.PORT || 4175), '127.0.0.1', () => console.log('Макеты: http://127.0.0.1:4175/?look=editorial&sample=mini-personal'));
