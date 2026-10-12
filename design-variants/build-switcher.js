// index.html — все варианты на одной странице: переключатель сверху, вариант в iframe.
// Группы — папки, свежие сверху. Состояние в #hash, ←/→ листают, когда фокус не в iframe.
// Сборка: node design-variants/build-switcher.js
import fs from 'node:fs';
import path from 'node:path';

const dir = path.dirname(new URL(import.meta.url).pathname);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const isPage = (f) => f.endsWith('.html') && !f.startsWith('_') && !f.endsWith('.src.html') && f !== 'index.html';
const title = (file) => {
  const t = fs.readFileSync(path.join(dir, file), 'utf8').match(/<title>([^<]*)/)?.[1] ?? '';
  return t.replace(/\s*[·—]\s*(ymatuhin\.ru|Юр(ий|а) Матюхин)$/, '').replace(/^(Юрий|Юра) Матюхин\s*[—,]\s*/, '').trim();
};
// Заметки внутри одного варианта называются одинаково — различаем по имени файла.
const label = (file) => {
  const base = path.basename(file, '.html');
  if (/^post/.test(base)) return `заметка ${base.replace(/^post-?/, '')}`.trim();
  return title(file) || base;
};

const groups = [];
for (const name of fs.readdirSync(dir)) {
  const full = path.join(dir, name);
  const stat = fs.statSync(full);
  if (stat.isFile() && isPage(name)) groups.push({ name: name.replace('.html', ''), mtime: stat.mtimeMs, files: [name] });
  if (!stat.isDirectory() || name.startsWith('_')) continue;
  const files = fs.readdirSync(full)
    .filter((f) => f === 'index.html' || isPage(f))
    .sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b, 'en', { numeric: true })))
    .map((f) => `${name}/${f}`);
  if (files.length) groups.push({ name, mtime: stat.mtimeMs, files });
}
groups.sort((a, b) => b.mtime - a.mtime);

const options = groups.map((g) => `<optgroup label="${esc(g.name)}">${g.files
  .map((f) => `<option value="${esc(f)}">${esc(f.includes('/') ? `${g.name} · ${label(f)}` : label(f))}</option>`)
  .join('')}</optgroup>`).join('\n');
const count = groups.reduce((n, g) => n + g.files.length, 0);

fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Варианты дизайна · ymatuhin.ru</title>
<style>
*{box-sizing:border-box;margin:0}
html,body{height:100%}
body{display:grid;grid-template-rows:auto 1fr;font:14px/1.4 system-ui,sans-serif;background:#1e1e2e;color:#cdd6f4}
nav{display:flex;gap:8px;align-items:center;padding:6px 10px;border-bottom:1px solid #313244}
select{flex:1;min-width:0;max-width:60ch;font:inherit;padding:4px 6px;background:#181825;color:inherit;border:1px solid #45475a;border-radius:4px}
button,a{font:inherit;color:inherit;padding:4px 10px;background:#313244;border:0;border-radius:4px;cursor:pointer;text-decoration:none;white-space:nowrap}
button:hover,a:hover{background:#45475a}
output{color:#9399b2;font-variant-numeric:tabular-nums;white-space:nowrap}
iframe{width:100%;height:100%;border:0;background:#fff}
</style>
</head>
<body>
<nav>
<button id="prev" title="Предыдущий (←)">←</button>
<select id="pick" aria-label="Вариант">
${options}
</select>
<button id="next" title="Следующий (→)">→</button>
<output id="pos"></output>
<a id="open" target="_blank">Открыть ↗</a>
</nav>
<iframe id="view" title="Вариант"></iframe>
<script>
const pick = document.getElementById('pick');
const view = document.getElementById('view');
const go = (i) => {
  pick.selectedIndex = (i + pick.options.length) % pick.options.length;
  const src = pick.value;
  view.src = src;
  document.getElementById('open').href = src;
  document.getElementById('pos').value = (pick.selectedIndex + 1) + ' / ${count}';
  history.replaceState(null, '', '#' + src);
};
const fromHash = () => [...pick.options].findIndex((o) => o.value === decodeURIComponent(location.hash.slice(1)));
pick.onchange = () => go(pick.selectedIndex);
document.getElementById('prev').onclick = () => go(pick.selectedIndex - 1);
document.getElementById('next').onclick = () => go(pick.selectedIndex + 1);
addEventListener('keydown', (e) => {
  if (e.target === pick || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'ArrowLeft') go(pick.selectedIndex - 1);
  if (e.key === 'ArrowRight') go(pick.selectedIndex + 1);
});
addEventListener('hashchange', () => { const i = fromHash(); if (i >= 0 && i !== pick.selectedIndex) go(i); });
go(Math.max(0, fromHash()));
</script>
</body>
</html>
`);
console.log(`index.html: ${count} страниц в ${groups.length} группах`);
