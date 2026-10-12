// Веб: типографика как интерфейс, длинное чтение, сырой HTML.
export default [
  {
    slug: 'ia',
    who: 'Оливер Райхенштайн / iA',
    idea: '«Веб-дизайн на 95% типографика»: одна колонка, iA Writer Quattro, синий курсор и ничего лишнего',
    fonts: '',
    css: `
@font-face{font-family:Quattro;src:url(../fonts/iAWriterQuattroV.ttf) format("truetype");font-weight:100 900}
body{font:400 19px/1.6 Quattro,sans-serif;color:#1a1a1a;background:#f7f7f5}
a{color:inherit;text-decoration:none;border-bottom:1px solid #c8c8c8}
a:hover{border-color:#19a6ff}
main{max-width:34em;margin:0 auto;padding:12vh 24px}
header{display:flex;justify-content:space-between;font-size:15px;color:#888;margin-bottom:6em}
header a{border:0;margin-left:1em}
header b{color:#1a1a1a;font-weight:700}
h1{font-size:19px;font-weight:700;margin:0}
h1::after{content:"";display:inline-block;width:2px;height:1.1em;background:#19a6ff;vertical-align:-.15em;margin-left:2px;animation:blink 1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
h2{font-size:15px;font-weight:700;color:#888;margin:4em 0 1em}
ol{list-style:none;margin:0;padding:0}
li{margin-bottom:1.1em}
li time{display:block;font-size:15px;color:#999}`,
    html: (d) => `
<main>
  <header><b>ymatuhin.ru</b><nav>${d.navHtml()}</nav></header>
  <h1>${d.name}</h1>
  <p>${d.lede}</p>
  <h2>Заметки</h2>
  <ol>${d.posts.slice(0, 12).map((p) => `<li><time>${d.dmy(p)}</time><a href="${p.url}">${d.esc(p.title)}</a></li>`).join('')}</ol>
  <h2>Проекты</h2>
  <ol>${d.projects.map((p) => `<li><a href="${p.link}">${d.esc(p.name)}</a> — ${d.esc(p.summary)}</li>`).join('')}</ol>
</main>`,
  },

  {
    slug: 'spiekermann',
    who: 'Эрик Шпикерманн',
    idea: 'Fira Sans (наследник FF Meta), минускульные цифры, капитель, красный и чёрный',
    fonts: 'family=Fira+Sans:ital,wght@0,300;0,400;0,500;0,700;1,400',
    css: `
body{font:400 17px/1.5 "Fira Sans",sans-serif;color:#1b1b1b;background:#fff;font-feature-settings:"onum","kern","liga";padding:40px 6vw}
a{color:inherit;text-decoration:none}
a:hover{color:#e2001a}
header{display:grid;grid-template-columns:auto 1fr auto;gap:20px;align-items:center;border-bottom:2px solid #1b1b1b;padding-bottom:16px}
.logo{width:48px;height:48px;background:#e2001a;color:#fff;font:700 28px/48px "Fira Sans",sans-serif;text-align:center}
header h1{font-weight:700;font-size:24px;margin:0}
header h1 span{font-weight:300}
nav{display:flex;gap:18px;font-weight:500;font-size:15px;text-transform:uppercase;letter-spacing:.06em}
.lede{font-weight:300;font-size:30px;line-height:1.25;max-width:24em;margin:48px 0 64px}
.lede a{color:#e2001a}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:6vw}
h2{font-size:14px;text-transform:uppercase;letter-spacing:.12em;font-weight:500;color:#e2001a;margin:0 0 16px}
ol{list-style:none;margin:0;padding:0}
li{padding:8px 0;border-bottom:1px solid #ddd}
li a{font-weight:500}
li small{display:block;color:#777;font-size:14px}
li i{font-style:italic;color:#777}`,
    html: (d) => `
<header><div class="logo">ЮМ</div><h1>${d.name} <span>${d.role.toLowerCase()}</span></h1><nav>${d.navHtml()}</nav></header>
<p class="lede">${d.lede}</p>
<div class="cols">
  <section><h2>Заметки</h2><ol>${d.posts.slice(0, 12).map((p) => `<li><a href="${p.url}">${d.esc(p.title)}</a><small>${d.dmy(p)} · <i>${p.topic}</i></small></li>`).join('')}</ol></section>
  <section><h2>Проекты</h2><ol>${d.projects.map((p) => `<li><a href="${p.link}">${d.esc(p.name)}</a><small>${d.esc(p.summary)}</small></li>`).join('')}</ol></section>
</div>`,
  },

  {
    slug: 'rasmus-andersson',
    who: 'Расмус Андерссон',
    idea: 'Inter со всеми фичами шрифта, спокойная сетка, табличные цифры, почти без цвета',
    fonts: 'family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600',
    css: `
body{font:400 15px/1.5 Inter,sans-serif;font-feature-settings:"cv11","ss01","ss03","tnum";color:#111;background:#fff;padding:48px 5vw;letter-spacing:-.006em}
a{color:inherit;text-decoration:none}
a:hover{color:#0a64ff}
.g{display:grid;grid-template-columns:200px 1fr;gap:32px;max-width:1000px;margin-bottom:56px}
.k{color:#888}
h1{font-size:44px;line-height:1.08;font-weight:600;letter-spacing:-.03em;margin:0}
h1 span{color:#888}
.lede{font-size:20px;line-height:1.45;margin:16px 0 0;max-width:32em}
.lede a{text-decoration:underline;text-decoration-color:#ccc;text-underline-offset:3px}
ol{list-style:none;margin:0;padding:0}
li{display:grid;grid-template-columns:110px 1fr auto;gap:16px;padding:6px 0;border-top:1px solid #eee}
li time{color:#888}
li span{color:#bbb}`,
    html: (d) => `
<div class="g"><span class="k">${d.navHtml('<br>')}</span><div><h1>${d.name}<br><span>${d.role.toLowerCase()}</span></h1><p class="lede">${d.lede}</p></div></div>
<div class="g"><span class="k">Заметки</span><ol>${d.posts.slice(0, 16).map((p) => `<li><time>${d.iso(p)}</time><a href="${p.url}">${d.esc(p.title)}</a><span>${p.topic}</span></li>`).join('')}</ol></div>
<div class="g"><span class="k">Проекты</span><ol>${d.projects.map((p) => `<li><time>${p.category}</time><a href="${p.link}">${d.esc(p.name)}</a><span>↗</span></li>`).join('')}</ol></div>`,
  },

  {
    slug: 'chimero',
    who: 'Фрэнк Кимеро',
    idea: '«Зерно веба»: текучий кегль от края до края, тёплый фон, сайт тянется вместе с окном',
    fonts: 'family=Golos+Text:wght@400;600',
    css: `
body{font:400 clamp(18px,1.6vw,26px)/1.45 "Golos Text",sans-serif;color:#2b2621;background:#f3ede3;padding:4vw}
a{color:inherit;text-decoration-thickness:1px;text-underline-offset:.18em}
a:hover{color:#c4471c}
nav{display:flex;gap:1.2em;font-size:.8em;margin-bottom:12vh}
nav a{text-decoration:none}
h1{font-weight:600;font-size:clamp(36px,6.5vw,110px);line-height:1;letter-spacing:-.03em;margin:0 0 .4em}
.lede{font-size:1.4em;line-height:1.3;max-width:28em;margin:0 0 3em}
h2{font-size:.8em;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#c4471c;margin:3em 0 .8em}
ol{list-style:none;margin:0;padding:0;columns:2 22em;column-gap:4vw}
li{break-inside:avoid;margin-bottom:1.2em}
li a{font-weight:600;text-decoration:none}
li p{margin:.2em 0 0;font-size:.8em;color:#7a6f63}`,
    html: (d) => `
<nav>${d.navHtml()}</nav>
<h1>Привет, я ${d.first}.</h1>
<p class="lede">${d.lede}</p>
<h2>Заметки</h2>
<ol>${d.posts.slice(0, 12).map((p) => `<li><a href="${p.url}">${d.esc(p.title)}</a><p>${d.dmy(p)}${p.desc ? ` — ${d.esc(p.desc)}` : ''}</p></li>`).join('')}</ol>
<h2>Проекты</h2>
<ol>${d.projects.map((p) => `<li><a href="${p.link}">${d.esc(p.name)}</a><p>${d.esc(p.summary)}</p></li>`).join('')}</ol>`,
  },

  {
    slug: 'craig-mod',
    who: 'Крейг Мод',
    idea: 'Сайт как книга и рассылка: антиква для чтения, моно для служебного, подписка на видном месте',
    fonts: 'family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&family=IBM+Plex+Mono:wght@400',
    css: `
body{font:400 19px/1.65 Literata,serif;color:#222;background:#fffdf8;padding:8vh 24px}
a{color:inherit}
main{max-width:36em;margin:0 auto}
.mono{font:400 12px/1.6 "IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:#8a8070}
.mono a{text-decoration:none;margin-right:1.2em}
h1{font-weight:600;font-size:40px;line-height:1.15;margin:1.2em 0 .5em;letter-spacing:-.01em}
.sub{border:1px solid #222;padding:24px;margin:3em 0}
.sub p{margin:0 0 12px;font-style:italic}
.sub div{display:flex;gap:8px}
.sub span{flex:1;border-bottom:1px solid #222;font:13px "IBM Plex Mono",monospace;color:#aaa;padding:6px 0}
.sub b{font:13px "IBM Plex Mono",monospace;background:#222;color:#fffdf8;padding:6px 14px;font-weight:400}
article{margin-bottom:2.2em}
article h2{font-size:24px;line-height:1.25;margin:.2em 0 .3em;font-weight:600}
article h2 a{text-decoration:none}
article p{margin:0}`,
    html: (d) => `
<main>
  <p class="mono">${d.navHtml('')}</p>
  <h1>${d.name}</h1>
  <p>${d.lede}</p>
  <div class="sub"><p>Раз в месяц — письмо с новыми заметками и тем, что не дошло до сайта.</p><div><span>почта@пример.рф</span><b>Подписаться</b></div></div>
  ${d.posts.slice(0, 8).map((p) => `<article><p class="mono">${d.dmy(p)} · ${p.topic}</p><h2><a href="${p.url}">${d.esc(p.title)}</a></h2>${p.desc ? `<p>${d.esc(p.desc)}</p>` : ''}</article>`).join('')}
  <p class="mono">Проекты</p>
  ${d.projects.map((p) => `<article><h2><a href="${p.link}">${d.esc(p.name)}</a></h2><p>${d.esc(p.summary)}</p></article>`).join('')}
</main>`,
  },

  {
    slug: 'brutalist-websites',
    who: 'Паскаль Девиль / Brutalist Websites',
    idea: 'Сырой HTML: стили браузера по умолчанию, таблица с рамкой, синие ссылки, честная разметка',
    fonts: '',
    css: `
body{margin:8px;background:#fff;color:#000;font:16px Times,"Times New Roman",serif}
table{border-collapse:collapse}
td,th{border:1px solid #000;padding:2px 6px;text-align:left}
pre{margin:0}`,
    html: (d) => `
<h1>${d.name.toUpperCase()}</h1>
<p>${d.lede}</p>
<p>[ ${d.navHtml(' | ')} ]</p>
<hr>
<h2>ЗАМЕТКИ (${d.posts.length})</h2>
<table>
<tr><th>#</th><th>дата</th><th>заголовок</th><th>тема</th></tr>
${d.posts.slice(0, 20).map((p) => `<tr><td>${p.n}</td><td><pre>${d.iso(p)}</pre></td><td><a href="${p.url}">${d.esc(p.title)}</a></td><td>${p.topic}</td></tr>`).join('\n')}
</table>
<hr>
<h2>ПРОЕКТЫ</h2>
<ul>${d.projects.map((p) => `<li><a href="${p.link}">${d.esc(p.name)}</a> — ${d.esc(p.summary)}</li>`).join('')}</ul>
<hr>
<p><small>Последнее обновление: ${d.dmy(d.posts[0])}. Сайт сделан руками.</small></p>`,
  },
];
