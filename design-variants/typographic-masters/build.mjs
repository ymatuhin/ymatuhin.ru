// Throwaway prototype: seven interpretations of the existing home page.
// Build: node design-variants/typographic-masters/build.mjs; open index.html.
// Design plan: shared real content, seven independent compositions.
// Palette: paper #fff, ink #000, blue #173ce8, yellow #ffe600, red #d52e24.
// Type: Helvetica Neue/Arial for modernists, Arial Black for the poster,
// Georgia for Vignelli's editorial text, Courier for Crouwel's technical labels.
// Reviewed against brief: different spatial structures, not seven color themes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dir, '../..');
const selected = [
  '2026-06-15-session-storage-use-cases.md',
  '2026-02-26-claude-ai-easier-to-sign-up.md',
  '2026-02-21-pingometr-swiftbar.md',
  '2017-08-07-how-to-name-variables.md',
  '2017-08-05-smooth-native-scroll.md',
  '2017-11-24-contenteditable-placeholder.md',
];
const posts = selected.map(file => {
  const fm = fs.readFileSync(path.join(root, 'src/posts', file), 'utf8').split('---')[1];
  return {
    title: fm.match(/^title:\s*(.+)$/m)[1].trim().replace(/^['"]|['"]$/g, ''),
    date: file.slice(0, 10),
    url: `https://ymatuhin.ru/posts/${file.slice(11, -3)}/`,
    description: (fm.match(/^description:\s*>-?\s*\n((?:[ \t]{2,}.+\n?)+)/m)?.[1] || '').replace(/\s+/g, ' ').trim(),
  };
});
const projects = JSON.parse(fs.readFileSync(path.join(root, 'src/data/featuredProjects.json'), 'utf8'));
const css = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
const js = fs.readFileSync(path.join(dir, 'prototype.js'), 'utf8');
const data = JSON.stringify({ posts, projects }).replace(/</g, '\\u003c');
fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Юрий Матюхин — семь типографических этюдов</title><style>${css}</style></head>
<body><a class="skip" href="#content">К содержанию</a><div id="page"></div>
<aside class="switcher" aria-label="Варианты редизайна">
<button id="previous" aria-label="Предыдущий вариант">←</button>
<div class="switcher-center"><label for="variant">Семь интерпретаций</label><select id="variant" aria-label="Выбрать дизайнера"></select></div>
<button id="next" aria-label="Следующий вариант">→</button>
<button id="details" aria-label="О концепции" aria-expanded="false" aria-controls="concept">i</button>
<div id="concept" hidden><strong id="concept-title"></strong><p id="concept-text"></p><p class="disclaimer">Независимый дизайн-этюд по мотивам подхода. Не работа указанного автора или студии.</p></div>
</aside><noscript>Для переключения семи вариантов включите JavaScript.</noscript>
<script>const DATA = ${data};\n${js}</script></body></html>`);
console.log(`Built 7 variants · ${posts.length} real posts · ${projects.length} real projects → ${path.join(dir, 'index.html')}`);
