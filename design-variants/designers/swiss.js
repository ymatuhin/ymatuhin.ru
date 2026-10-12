// Швейцарский (интернациональный) стиль: сетка, гротеск, флаговый набор, асимметрия.
export default [
  {
    slug: 'muller-brockmann',
    who: 'Йозеф Мюллер-Брокманн',
    idea: '12-колоночная сетка, всё выровнено по модулю, чёрный фон как у плакатов Тонхалле',
    fonts: 'family=Inter+Tight:wght@400;500;700;800',
    css: `
body{background:#0d0d0d;color:#f2f2f2;font:15px/20px "Inter Tight",sans-serif;padding:40px 4vw}
a{color:inherit;text-decoration:none}
.g{display:grid;grid-template-columns:repeat(12,1fr);column-gap:20px}
header{row-gap:0;margin-bottom:120px}
.meta{grid-column:1/4;color:#888}
.meta b{display:block;color:#f2f2f2;font-weight:500}
nav{grid-column:7/13;display:flex;gap:20px;justify-content:flex-end}
nav a:hover{color:#e30613}
h1{grid-column:1/13;font-weight:800;font-size:15.5vw;line-height:.82;letter-spacing:-.055em;margin:100px 0 0}
h1 span{display:block;color:#e30613}
.lede{grid-column:7/12;font-size:22px;line-height:28px;margin-top:40px}
.lede a{border-bottom:1px solid #555}
h2{grid-column:1/4;font-size:15px;font-weight:500;margin:0;color:#888}
ol{grid-column:4/13;list-style:none;margin:0;padding:0}
li{display:grid;grid-template-columns:repeat(9,1fr);column-gap:20px;border-top:1px solid #333;padding:10px 0 30px}
li time{grid-column:1/3;color:#888;font-variant-numeric:tabular-nums}
li a{grid-column:3/8;font-size:22px;line-height:26px;font-weight:500}
li a:hover{color:#e30613}
li span{grid-column:8/10;color:#888;text-align:right}
section{margin-bottom:120px}
footer{color:#555}`,
    html: (d) => `
<header class="g">
  <p class="meta"><b>${d.name}</b>${d.role}<br>${d.span}</p>
  <nav>${d.navHtml()}</nav>
  <h1>${d.last}<span>фронтенд</span></h1>
  <p class="lede">${d.lede}</p>
</header>
<section class="g"><h2>Заметки</h2><ol>${d.posts.slice(0, 14).map((p) => `<li><time>${d.dots(p)}</time><a href="${p.url}">${d.esc(p.title)}</a><span>${p.topic}</span></li>`).join('')}</ol></section>
<section class="g"><h2>Проекты</h2><ol>${d.projects.map((p, i) => `<li><time>${d.pad(i + 1)}</time><a href="${p.link}">${d.esc(p.name)}</a><span>${p.category}</span></li>`).join('')}</ol></section>
<footer class="g"><p class="meta">© ${d.span}</p></footer>`,
  },

  {
    slug: 'ruder',
    who: 'Эмиль Рудер',
    idea: 'Контрапункт: пустое поле против плотного блока, большое против мелкого, один гротеск в двух начертаниях',
    fonts: 'family=Inter:wght@300;400;600',
    css: `
body{background:#f4f2ec;color:#1a1a1a;font:300 14px/1.5 Inter,sans-serif;padding:6vw}
a{color:inherit}
.wrap{display:grid;grid-template-columns:2fr 1fr 2fr;gap:4vw;min-height:80vh}
.big{grid-column:1/3;align-self:end;font-size:22vw;line-height:.75;font-weight:300;letter-spacing:-.06em;color:#d9d5ca;margin:0}
.side{grid-column:3;grid-row:1}
.side h1{font-weight:600;font-size:14px;margin:0}
.side p{margin:0 0 1.5em}
nav{display:flex;flex-direction:column;margin-top:3em}
nav a{text-decoration:none}
nav a::before{content:"— "}
.list{display:grid;grid-template-columns:2fr 1fr 2fr;gap:4vw;margin-top:12vh}
.list h2{grid-column:2;font-size:14px;font-weight:600;margin:0;text-align:right}
.list ol{grid-column:3;list-style:none;margin:0;padding:0}
.list li{margin-bottom:1.6em}
.list li a{text-decoration:none;font-weight:600;font-size:17px;line-height:1.3;display:block}
.list li a:hover{text-decoration:underline}
.list li small{color:#8a867b;font-size:12px}
.list li p{margin:.2em 0 0}`,
    html: (d) => `
<div class="wrap">
  <p class="big">ю<br>м</p>
  <div class="side">
    <h1>${d.name}</h1>
    <p>${d.role.toLowerCase()}</p>
    <p>${d.lede}</p>
    <nav>${d.navHtml()}</nav>
  </div>
</div>
<div class="list">
  <h2>заметки</h2>
  <ol>${d.posts.slice(0, 10).map((p) => `<li><small>${d.dmy(p)}</small><a href="${p.url}">${d.esc(p.title)}</a>${p.desc ? `<p>${d.esc(p.desc)}</p>` : ''}</li>`).join('')}</ol>
</div>
<div class="list">
  <h2>проекты</h2>
  <ol>${d.projects.map((p) => `<li><a href="${p.link}">${d.esc(p.name)}</a><p>${d.esc(p.summary)}</p></li>`).join('')}</ol>
</div>`,
  },

  {
    slug: 'hofmann',
    who: 'Армин Хофманн',
    idea: 'Чёрное против белого, одна гигантская буква-форма, остальное — мелко и строго',
    fonts: 'family=Inter+Tight:wght@400;600;900',
    css: `
body{font:400 15px/1.45 "Inter Tight",sans-serif;color:#000;background:#fff}
a{color:inherit;text-decoration:none}
.top{display:grid;grid-template-columns:1fr 1fr;height:100vh;min-height:620px}
.black{background:#000;color:#fff;overflow:hidden;position:relative}
.black span{position:absolute;font-weight:900;font-size:120vh;line-height:.7;left:-6vw;bottom:-10vh;letter-spacing:-.08em}
.white{display:flex;flex-direction:column;justify-content:space-between;padding:32px}
.white h1{font-weight:900;font-size:clamp(40px,6vw,96px);line-height:.9;letter-spacing:-.04em;margin:0}
.white nav{display:flex;flex-wrap:wrap;gap:4px 18px;font-weight:600}
.white p{max-width:28em;margin:0}
.white p a{text-decoration:underline}
.list{display:grid;grid-template-columns:1fr 1fr}
.list h2{margin:0;padding:32px;font-weight:900;font-size:64px;letter-spacing:-.04em;line-height:1}
.list ol{margin:0;padding:32px;list-style:none;border-left:8px solid #000}
.list li{display:grid;grid-template-columns:3em 1fr;padding:8px 0;border-bottom:1px solid #000}
.list li b{font-weight:900}
.list li a{font-weight:600}
.list li a:hover{background:#000;color:#fff}
.inv{background:#000;color:#fff}
.inv ol{border-color:#fff}
.inv li{border-color:#fff}
.inv li a:hover{background:#fff;color:#000}`,
    html: (d) => `
<section class="top">
  <div class="black"><span>Ю</span></div>
  <div class="white">
    <nav>${d.navHtml()}</nav>
    <h1>${d.first}<br>${d.last}</h1>
    <p>${d.lede}</p>
  </div>
</section>
<section class="list"><h2>Заметки</h2><ol>${d.posts.slice(0, 12).map((p) => `<li><b>${p.n}</b><a href="${p.url}">${d.esc(p.title)}</a></li>`).join('')}</ol></section>
<section class="list inv"><h2>Проекты</h2><ol>${d.projects.map((p, i) => `<li><b>${i + 1}</b><a href="${p.link}">${d.esc(p.name)}</a></li>`).join('')}</ol></section>`,
  },

  {
    slug: 'gerstner',
    who: 'Карл Герстнер',
    idea: 'Дизайн как программа: правило задаёт форму — цвет ячейки из года, насыщенность букв имени по шкале',
    fonts: 'family=Inter:opsz,wght@14..32,100..900',
    css: `
body{font:400 14px/1.4 Inter,sans-serif;background:#fff;color:#111;padding:24px}
a{color:inherit;text-decoration:none}
header{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin-bottom:4px}
h1{grid-column:1/7;margin:0;font-size:11vw;line-height:.9;letter-spacing:-.04em}
h1 span{display:inline-block}
.cell{aspect-ratio:1;padding:12px;display:flex;flex-direction:column;justify-content:space-between;background:#eee}
.cell b{font-size:44px;font-weight:200;letter-spacing:-.04em;line-height:1}
.cell a{font-weight:600;font-size:15px;line-height:1.2}
.cell small{opacity:.7}
.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}
.key{grid-column:span 2;aspect-ratio:auto;background:#111;color:#fff}
.key p{margin:0}
.key a{text-decoration:underline;font-weight:400}
.rule{font-size:12px;color:#888;margin:16px 0 0}`,
    html: (d) => {
      const name = [...d.name];
      const years = [...new Set(d.posts.map((p) => p.y))];
      const hue = (y) => Math.round(((years.indexOf(y) + 1) / years.length) * 300);
      return `
<header>
  <h1>${name.map((c, i) => `<span style="font-weight:${100 + Math.round((i / (name.length - 1)) * 800)}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</h1>
</header>
<div class="grid">
  <div class="cell key"><p>${d.lede}</p><p>${d.navHtml(' · ')}</p></div>
  ${d.posts.slice(0, 22).map((p) => `<div class="cell" style="background:hsl(${hue(p.y)} 70% ${88 - (p.m % 4) * 6}%)"><b>${p.n}</b><a href="${p.url}">${d.esc(p.title)}</a><small>${d.dots(p)}</small></div>`).join('')}
  ${d.projects.map((p, i) => `<div class="cell" style="background:#111;color:#fff;opacity:${1 - i * 0.12}"><b>P${i + 1}</b><a href="${p.link}">${d.esc(p.name)}</a><small>${p.category}</small></div>`).join('')}
</div>
<p class="rule">Программа: оттенок = год записи, светлота = месяц mod 4, номер = порядковый номер с 2015 года. Насыщенность имени — линейная шкала 100→900.</p>`;
    },
  },

  {
    slug: 'crouwel',
    who: 'Вим Краувел',
    idea: 'Видимая модульная сетка, только строчные, геометрический шрифт на клетках',
    fonts: 'family=Russo+One&family=Inter:wght@400;600',
    css: `
:root{--u:24px}
body{font:400 14px/var(--u) Inter,sans-serif;color:#111;background:#fff;padding:calc(var(--u)*2);text-transform:lowercase;
  background-image:linear-gradient(#e2ecf7 1px,transparent 1px),linear-gradient(90deg,#e2ecf7 1px,transparent 1px);background-size:var(--u) var(--u)}
a{color:inherit;text-decoration:none}
header{display:grid;grid-template-columns:repeat(8,1fr);gap:var(--u);margin-bottom:calc(var(--u)*4)}
h1{grid-column:1/9;font:400 calc(var(--u)*7)/calc(var(--u)*6) "Russo One",sans-serif;margin:0;color:#e2501c;letter-spacing:-.02em}
.lede{grid-column:1/4;margin:0}
.lede a{background:#111;color:#fff;padding:0 3px}
nav{grid-column:6/9;display:grid;grid-template-columns:1fr 1fr}
nav a::before{content:"→ "}
.list{display:grid;grid-template-columns:repeat(8,1fr);gap:var(--u);margin-bottom:calc(var(--u)*3)}
.list h2{grid-column:1/3;font:400 calc(var(--u)*2)/calc(var(--u)*2) "Russo One",sans-serif;margin:0}
.list ol{grid-column:3/9;list-style:none;margin:0;padding:0}
.list li{display:grid;grid-template-columns:3fr 1fr 1fr;gap:var(--u);background:#fff;margin-bottom:var(--u)}
.list li a{font-weight:600}
.list li a:hover{color:#e2501c}
.list li span{color:#777}`,
    html: (d) => `
<header>
  <h1>${d.first.toLowerCase()}<br>${d.last.toLowerCase()}</h1>
  <p class="lede">${d.lede}</p>
  <nav>${d.navHtml()}</nav>
</header>
<section class="list"><h2>заметки</h2><ol>${d.posts.slice(0, 14).map((p) => `<li><a href="${p.url}">${d.esc(p.title)}</a><span>${p.topic}</span><span>${d.dots(p)}</span></li>`).join('')}</ol></section>
<section class="list"><h2>проекты</h2><ol>${d.projects.map((p) => `<li><a href="${p.link}">${d.esc(p.name)}</a><span>${p.category}</span><span></span></li>`).join('')}</ol></section>`,
  },

  {
    slug: 'vignelli',
    who: 'Массимо Виньелли',
    idea: 'Навигация нью-йоркского метро: чёрные полосы, белый Helvetica, цветной кружок вместо рубрики',
    fonts: '',
    css: `
body{font:400 16px/1.35 "Helvetica Neue",Helvetica,Arial,sans-serif;color:#111;background:#fff}
a{color:inherit;text-decoration:none}
.band{background:#111;color:#fff;padding:20px 40px;border-top:6px solid #fff;box-shadow:0 -6px 0 #111}
.band h1{font-weight:700;font-size:56px;letter-spacing:-.01em;margin:0}
.band nav{display:flex;gap:28px;font-weight:700;margin-top:8px}
.lede{padding:28px 40px;font-size:24px;line-height:1.3;max-width:900px;margin:0}
.lede a{border-bottom:3px solid #111}
h2{background:#111;color:#fff;margin:24px 0 0;padding:10px 40px;font-size:20px;font-weight:700}
ol{list-style:none;margin:0;padding:0}
li{display:flex;align-items:center;gap:18px;padding:12px 40px;border-bottom:2px solid #111}
li i{flex:none;width:34px;height:34px;border-radius:50%;color:#fff;font:700 15px/34px "Helvetica Neue",Arial,sans-serif;text-align:center;font-style:normal}
li a{font-weight:700;font-size:20px;flex:1}
li a:hover{text-decoration:underline}
li time{color:#666}
.legend{display:flex;flex-wrap:wrap;gap:14px;padding:14px 40px;font-size:13px}
.legend span{display:flex;align-items:center;gap:6px}
.legend i{width:14px;height:14px;border-radius:50%}`,
    html: (d) => {
      const colors = ['#ee352e', '#0039a6', '#00933c', '#ff6319', '#b933ad', '#fccc0a', '#6cbe45', '#996633', '#a7a9ac', '#00add0'];
      const topics = [...new Set(d.posts.slice(0, 14).map((p) => p.topic))];
      const col = (t) => colors[topics.indexOf(t) % colors.length];
      const letter = (t) => t[0].toUpperCase();
      return `
<div class="band"><h1>${d.name}</h1><nav>${d.navHtml()}</nav></div>
<p class="lede">${d.lede}</p>
<h2>Заметки ↓</h2>
<div class="legend">${topics.map((t) => `<span><i style="background:${col(t)}"></i>${t}</span>`).join('')}</div>
<ol>${d.posts.slice(0, 14).map((p) => `<li><i style="background:${col(p.topic)};${col(p.topic) === '#fccc0a' ? 'color:#111' : ''}">${letter(p.topic)}</i><a href="${p.url}">${d.esc(p.title)}</a><time>${d.dmy(p)}</time></li>`).join('')}</ol>
<h2>Проекты ↓</h2>
<ol>${d.projects.map((p, i) => `<li><i style="background:#111">${i + 1}</i><a href="${p.link}">${d.esc(p.name)}</a></li>`).join('')}</ol>`;
    },
  },

  {
    slug: 'aicher',
    who: 'Отль Айхер',
    idea: 'Палитра Мюнхена-72: без красного и чёрного, светлые полосы цвета, строчные буквы, тонкий гротеск',
    fonts: 'family=Commissioner:wght@200;400;600',
    css: `
body{font:400 15px/1.5 Commissioner,sans-serif;color:#1d3c5a;background:#fff;text-transform:lowercase}
a{color:inherit;text-decoration:none}
header{padding:48px 6vw 32px}
h1{font-weight:200;font-size:clamp(48px,8vw,120px);line-height:1;margin:0;letter-spacing:-.02em}
h1 b{font-weight:600}
header p{max-width:36em;margin:20px 0}
header p a{border-bottom:1px solid}
nav{display:flex;gap:24px;font-weight:600}
.stripes{display:flex;height:16px}
.stripes i{flex:1}
.y{display:grid;grid-template-columns:140px 1fr;padding:20px 6vw}
.y h2{font-weight:200;font-size:44px;line-height:1;margin:0}
.y ol{list-style:none;margin:0;padding:0}
.y li{padding:4px 0}
.y li a{font-weight:600}
.y li a:hover{text-decoration:underline}
.y li span{opacity:.6;margin-left:.6em}`,
    html: (d) => {
      const pal = ['#6eb7e0', '#43a85b', '#b6bcc2', '#f6a01a', '#0071b9', '#9ccc5e', '#f3e33a'];
      const years = [...new Set(d.posts.map((p) => p.y))];
      return `
<div class="stripes">${pal.map((c) => `<i style="background:${c}"></i>`).join('')}</div>
<header>
  <h1>${d.first.toLowerCase()} <b>${d.last.toLowerCase()}</b></h1>
  <p>${d.lede}</p>
  <nav>${d.navHtml()}</nav>
</header>
${years.map((y, i) => `<section class="y" style="background:${pal[i % pal.length]}22;border-top:6px solid ${pal[i % pal.length]}"><h2>${y}</h2><ol>${d.posts.filter((p) => p.y === y).map((p) => `<li><a href="${p.url}">${d.esc(p.title)}</a><span>${p.topic}</span></li>`).join('')}</ol></section>`).join('')}
<section class="y" style="border-top:6px solid #1d3c5a"><h2>проекты</h2><ol>${d.projects.map((p) => `<li><a href="${p.link}">${d.esc(p.name)}</a><span>${d.esc(p.summary)}</span></li>`).join('')}</ol></section>
<div class="stripes">${pal.map((c) => `<i style="background:${c}"></i>`).join('')}</div>`;
    },
  },
];
