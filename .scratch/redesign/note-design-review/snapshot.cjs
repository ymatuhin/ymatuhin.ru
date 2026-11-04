// Снимок заметки в один HTML: стили, шрифты, картинки и локальные скрипты внутри
const fs = require('fs');
const [,, url, out] = process.argv;
const origin = new URL(url).origin;
const mime = { woff2: 'font/woff2', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', svg: 'image/svg+xml', webp: 'image/webp', avif: 'image/avif' };
const dataUri = async (path) => {
  const res = await fetch(origin + path);
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  const ext = path.split('?')[0].split('.').pop().toLowerCase();
  return `data:${mime[ext] || 'application/octet-stream'};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`;
};
const replaceAsync = async (str, re, fn) => {
  const parts = []; let last = 0;
  for (const m of str.matchAll(re)) { parts.push(str.slice(last, m.index), await fn(...m)); last = m.index + m[0].length; }
  return parts.join('') + str.slice(last);
};
(async () => {
  let html = await (await fetch(url)).text();
  html = html.replace(/<script[^>]*src="(\/\.11ty\/[^"]*|https:\/\/mc\.yandex[^"]*)"[^>]*><\/script>/g, '');
  html = html.replace(/<noscript>\s*<div>\s*<img[^>]*mc\.yandex[\s\S]*?<\/noscript>/g, '');
  html = html.replace(/<!-- Yandex\.Metrika[\s\S]*?\/Yandex\.Metrika counter -->/g, '');
  html = await replaceAsync(html, /url\((\/[^)'"]+)\)/g, async (_, p) => `url(${await dataUri(p)})`);
  html = await replaceAsync(html, /<link[^>]*rel="stylesheet"[^>]*href="(\/[^"]+)"[^>]*>/g, async (_, p) => `<style>${await (await fetch(origin + p)).text()}</style>`);
  html = await replaceAsync(html, /(<img[^>]*?\s(?:src)=")(\/[^"]+)"/g, async (_, pre, p) => `${pre}${await dataUri(p)}"`);
  html = html.replace(/\s(srcset|sizes)="[^"]*"/g, '');
  html = await replaceAsync(html, /<script([^>]*)\ssrc="(\/[^"]+)"([^>]*)><\/script>/g, async (_, a, p, b) => `<script${a}${b}>${(await (await fetch(origin + p)).text()).replace(/<\/script/gi, '<\\/script')}</script>`);
  html = html.replace(/(href|action)="\/(?!\/)/g, `$1="${origin}/`);
  fs.writeFileSync(out, html);
  console.log(out, (html.length / 1024).toFixed(0) + ' KB', 'остались локальные пути:', (html.match(/(src|url\()["(]?\/[^/]/g) || []).length);
})();
