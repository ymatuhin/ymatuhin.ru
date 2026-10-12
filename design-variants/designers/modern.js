// Современная графика: голландская и швейцарская школы, книжные студии, журнальный брутализм.
export default [
  {
    slug: 'experimental-jetset',
    who: 'Experimental Jetset',
    idea: 'Один кегль, один Helvetica Bold, толстые чёрные линейки — содержание и есть форма',
    fonts: '',
    css: `
body{font:700 clamp(22px,3vw,40px)/1.12 "Helvetica Neue",Helvetica,Arial,sans-serif;letter-spacing:-.02em;color:#000;background:#fff;margin:0;padding:0 2vw}
a{color:inherit;text-decoration:none}
a:hover{color:#fff;background:#000}
section{border-top:14px solid #000;padding:.25em 0 1.4em}
p{margin:0}
.dim{color:#bbb}
ol{list-style:none;margin:0;padding:0}
li{border-bottom:3px solid #000;padding:.12em 0}
li span{color:#bbb}`,
    html: (d) => `
<section><p>${d.name}.<br><span class="dim">${d.role}.</span></p></section>
<section><p>${d.lede}</p></section>
<section><p>${d.nav.map(([t, h]) => `<a href="${h}">${t}</a>`).join(', ')}.</p></section>
<section><p class="dim">Заметки</p><ol>${d.posts.slice(0, 12).map((p) => `<li><a href="${p.url}">${d.esc(p.title)}</a> <span>${p.y}</span></li>`).join('')}</ol></section>
<section><p class="dim">Проекты</p><ol>${d.projects.map((p) => `<li><a href="${p.link}">${d.esc(p.name)}</a></li>`).join('')}</ol></section>
<section><p class="dim">© ${d.span}</p></section>`,
  },

  {
    slug: 'karel-martens',
    who: 'Карел Мартенс',
    idea: 'Монопринты: полупрозрачные круги и квадраты, наложенные как краска, и мелкий моноширинный набор',
    fonts: 'family=IBM+Plex+Mono:wght@400;500',
    css: `
body{font:400 13px/1.6 "IBM Plex Mono",monospace;color:#222;background:#f6f3ec;padding:40px 5vw}
a{color:inherit;text-decoration:none}
a:hover{text-decoration:underline}
.print{position:relative;height:56vh;min-height:360px;margin-bottom:48px}
.print i{position:absolute;mix-blend-mode:multiply;opacity:.85}
.print h1{position:absolute;left:0;bottom:0;margin:0;font-weight:500;font-size:13px}
.cols{display:grid;grid-template-columns:1fr 2fr;gap:5vw}
.cols p{margin:0 0 1em}
ol{list-style:none;margin:0;padding:0}
li{display:grid;grid-template-columns:18px 6em 1fr;gap:8px;padding:3px 0}
li b{width:10px;height:10px;border-radius:50%;margin-top:6px;mix-blend-mode:multiply}
li time{color:#888}
h2{font:500 13px "IBM Plex Mono",monospace;margin:40px 0 8px}`,
    html: (d) => {
      const c = ['#e8412c', '#2d6fd8', '#f5c400', '#11a37f'];
      const shapes = Array.from({ length: 14 }, (_, i) => {
        const s = 60 + ((i * 47) % 140);
        const x = (i * 137) % 92;
        const y = (i * 61) % 70;
        const r = i % 3 ? '50%' : '0';
        return `<i style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;border-radius:${r};background:${c[i % 4]}"></i>`;
      }).join('');
      return `
<div class="print">${shapes}<h1>${d.name} / ${d.role.toLowerCase()}</h1></div>
<div class="cols">
  <div><p>${d.lede}</p><p>${d.navHtml('<br>')}</p></div>
  <div>
    <ol>${d.posts.slice(0, 16).map((p, i) => `<li><b style="background:${c[i % 4]}"></b><time>${d.dots(p)}</time><a href="${p.url}">${d.esc(p.title)}</a></li>`).join('')}</ol>
    <h2>проекты</h2>
    <ol>${d.projects.map((p, i) => `<li><b style="background:${c[(i + 2) % 4]};border-radius:0"></b><time>${p.category}</time><a href="${p.link}">${d.esc(p.name)}</a></li>`).join('')}</ol>
  </div>
</div>`;
    },
  },

  {
    slug: 'mevis-van-deursen',
    who: 'Mevis & van Deursen',
    idea: 'Громкие узкие заглавные, наезжающие друг на друга строки, два плотных цвета',
    fonts: 'family=Oswald:wght@500;700&family=Inter:wght@400;600',
    css: `
body{font:400 15px/1.45 Inter,sans-serif;color:#111;background:#ff7ad0;padding:24px;overflow-x:hidden}
a{color:inherit;text-decoration:none}
h1{font:700 20vw/.75 Oswald,sans-serif;text-transform:uppercase;margin:0 0 0 -1vw;letter-spacing:-.03em;color:#1f3dff;mix-blend-mode:multiply}
h1 + h1{color:#0b0b0b;margin-top:-6vw;margin-left:12vw}
.info{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin:24px 0 64px;max-width:900px}
.info p{margin:0}
.info a{text-decoration:underline}
nav{display:flex;flex-direction:column;font-weight:600}
ol{list-style:none;margin:0;padding:0}
li{font:700 clamp(28px,5vw,72px)/.95 Oswald,sans-serif;text-transform:uppercase;margin-bottom:-.15em;letter-spacing:-.01em}
li:nth-child(odd){color:#1f3dff}
li:nth-child(even){margin-left:8vw}
li small{font:600 13px Inter,sans-serif;text-transform:none;vertical-align:top;margin-left:6px;color:#111}
li a:hover{color:#fff}
h2{font:500 15px Inter,sans-serif;margin:64px 0 12px;border-top:2px solid #111;padding-top:8px}`,
    html: (d) => `
<h1>${d.first}</h1><h1>${d.last}</h1>
<div class="info"><p>${d.lede}</p><nav>${d.navHtml()}</nav></div>
<h2>Заметки ${d.posts.length}/${d.total}</h2>
<ol>${d.posts.slice(0, 10).map((p) => `<li><a href="${p.url}">${d.esc(p.title)}</a><small>${p.y}</small></li>`).join('')}</ol>
<h2>Проекты</h2>
<ol>${d.projects.map((p) => `<li><a href="${p.link}">${d.esc(p.name)}</a></li>`).join('')}</ol>`,
  },

  {
    slug: 'norm',
    who: 'Norm',
    idea: 'Система вместо стиля: индексы, координаты, метки обрезки, таблица с измеримыми полями',
    fonts: 'family=Golos+Text:wght@400;500',
    css: `
body{font:400 12px/16px "Golos Text",sans-serif;color:#000;background:#e9e9e6;padding:32px;font-feature-settings:"tnum"}
a{color:inherit;text-decoration:none}
a:hover{background:#000;color:#e9e9e6}
.sheet{position:relative;background:#fff;padding:48px}
.sheet::before,.sheet::after{content:"+";position:absolute;font-size:20px;line-height:1}
.sheet::before{top:6px;left:8px}
.sheet::after{bottom:6px;right:8px}
.head{display:grid;grid-template-columns:repeat(6,1fr);gap:16px;margin-bottom:96px}
.head p{margin:0}
.head .l{color:#999}
h1{grid-column:1/7;font-weight:500;font-size:64px;line-height:64px;margin:48px 0 0;letter-spacing:-.02em}
table{width:100%;border-collapse:collapse;margin-bottom:64px}
th{text-align:left;font-weight:400;color:#999;border-bottom:1px solid #000;padding:4px 8px 4px 0}
td{border-bottom:1px solid #ddd;padding:6px 8px 6px 0;vertical-align:top}
td:nth-child(3){font-weight:500;font-size:14px}
.r{text-align:right}`,
    html: (d) => `
<div class="sheet">
  <div class="head">
    <p><span class="l">A.0</span><br>${d.name}</p>
    <p><span class="l">A.1</span><br>${d.role}</p>
    <p><span class="l">A.2</span><br>${d.span}</p>
    <p><span class="l">A.3</span><br>${d.total} записей</p>
    <p style="grid-column:5/7"><span class="l">A.4</span><br>${d.navHtml(' / ')}</p>
    <h1>${d.ledeText}</h1>
  </div>
  <table>
    <tr><th>B.n</th><th>Дата</th><th>Заголовок</th><th>Тема</th><th class="r">Знаков в описании</th></tr>
    ${d.posts.slice(0, 18).map((p) => `<tr><td>B.${p.n}</td><td>${d.iso(p)}</td><td><a href="${p.url}">${d.esc(p.title)}</a></td><td>${p.topic}</td><td class="r">${p.desc.length}</td></tr>`).join('')}
  </table>
  <table>
    <tr><th>C.n</th><th>Тип</th><th>Проект</th><th>Адрес</th><th></th></tr>
    ${d.projects.map((p, i) => `<tr><td>C.${i + 1}</td><td>${p.category}</td><td><a href="${p.link}">${d.esc(p.name)}</a></td><td>${p.link.replace(/^https?:\/\//, '').replace(/\/$/, '')}</td><td></td></tr>`).join('')}
  </table>
</div>`,
  },

  {
    slug: 'laurenz-brunner',
    who: 'Лауренц Бруннер',
    idea: 'Akkurat-подобный гротеск, один крупный кегль на всё, иерархия только серым',
    fonts: 'family=Onest:wght@400',
    css: `
body{font:400 clamp(20px,2.2vw,30px)/1.25 Onest,sans-serif;color:#111;background:#fff;padding:2vw;letter-spacing:-.01em}
a{color:inherit;text-decoration:none}
a:hover{color:#999}
.g{display:grid;grid-template-columns:1fr 1fr;gap:2vw;margin-bottom:5em}
p{margin:0}
.grey{color:#a8a8a8}
ol{list-style:none;margin:0;padding:0}
li sup{font-size:.45em;color:#a8a8a8;vertical-align:.9em;margin-left:.2em}`,
    html: (d) => `
<div class="g"><p>${d.name}<br><span class="grey">${d.role}</span></p><p>${d.navHtml(', ')}</p></div>
<div class="g"><p class="grey">Обо мне</p><p>${d.lede}</p></div>
<div class="g"><p class="grey">Заметки</p><ol>${d.posts.slice(0, 14).map((p) => `<li><a href="${p.url}">${d.esc(p.title)}</a><sup>${p.y}</sup></li>`).join('')}</ol></div>
<div class="g"><p class="grey">Проекты</p><ol>${d.projects.map((p) => `<li><a href="${p.link}">${d.esc(p.name)}</a></li>`).join('')}</ol></div>`,
  },

  {
    slug: 'ludovic-balland',
    who: 'Людовик Балланд',
    idea: 'Газетная полоса: выпуск, колонки, данные о блоге, антиква в заголовках и гротеск в подписях',
    fonts: 'family=PT+Serif:ital,wght@0,400;0,700;1,400&family=PT+Sans+Narrow:wght@400;700',
    css: `
body{font:400 15px/1.4 "PT Serif",serif;color:#111;background:#fbfaf6;padding:24px 3vw}
a{color:inherit;text-decoration:none}
a:hover{text-decoration:underline}
.mast{display:grid;grid-template-columns:1fr auto 1fr;align-items:end;border-bottom:4px double #111;padding-bottom:8px;font:400 13px "PT Sans Narrow",sans-serif;text-transform:uppercase;letter-spacing:.04em}
.mast h1{font:700 clamp(40px,7vw,96px)/1 "PT Serif",serif;letter-spacing:-.03em;text-transform:none;margin:0;text-align:center}
.mast .r{text-align:right}
.bar{display:flex;justify-content:space-between;border-bottom:1px solid #111;padding:6px 0;font:700 13px "PT Sans Narrow",sans-serif;text-transform:uppercase}
.page{display:grid;grid-template-columns:2fr 1fr 1fr;gap:0;margin-top:16px}
.page>div{padding:0 16px;border-left:1px solid #111}
.page>div:first-child{padding-left:0;border:0}
.lead h2{font-size:40px;line-height:1.05;margin:0 0 8px;letter-spacing:-.02em}
.lead p{columns:2;column-gap:16px;margin:0}
.k{font:700 12px "PT Sans Narrow",sans-serif;text-transform:uppercase;letter-spacing:.06em;border-top:3px solid #111;padding-top:4px;margin:24px 0 8px}
.item{border-bottom:1px solid #ccc;padding:8px 0}
.item b{display:block;font-size:17px;line-height:1.2}
.item small{font:400 12px "PT Sans Narrow",sans-serif;color:#666}
.num{font:700 64px/1 "PT Sans Narrow",sans-serif}`,
    html: (d) => {
      const [lead, ...rest] = d.posts;
      const item = (p) => `<div class="item"><small>${d.dmy(p)} · ${p.topic}</small><b><a href="${p.url}">${d.esc(p.title)}</a></b></div>`;
      return `
<div class="mast"><span>Выпуск № ${d.total}</span><h1>Матюхин</h1><span class="r">${d.span}</span></div>
<div class="bar">${d.navHtml()}</div>
<div class="page">
  <div class="lead">
    <p class="k">Главное</p>
    <h2><a href="${lead.url}">${d.esc(lead.title)}</a></h2>
    <p>${d.esc(lead.desc)} ${d.ledeText}</p>
    <p class="k">Также в номере</p>
    ${rest.slice(0, 6).map(item).join('')}
  </div>
  <div><p class="k">Лента</p>${rest.slice(6, 16).map(item).join('')}</div>
  <div>
    <p class="k">В цифрах</p>
    <div class="num">${d.total}</div><small>заметок с 2015 года</small>
    <div class="num">${d.posts.length}</div><small>из них актуальны</small>
    <p class="k">Проекты</p>
    ${d.projects.map((p) => `<div class="item"><b><a href="${p.link}">${d.esc(p.name)}</a></b><small>${d.esc(p.summary)}</small></div>`).join('')}
  </div>
</div>`;
    },
  },

  {
    slug: 'ok-rm',
    who: 'OK-RM',
    idea: 'Страница как разворот арт-книги: много пустоты, мелкий текст в углах, одна фотография',
    fonts: 'family=Inter:wght@400;500',
    css: `
body{font:400 12px/1.5 Inter,sans-serif;color:#111;background:#fff}
a{color:inherit;text-decoration:none}
a:hover{text-decoration:underline}
.corner{position:fixed;margin:0;padding:20px;max-width:22em}
.tl{top:0;left:0}.tr{top:0;right:0;text-align:right}.bl{bottom:0;left:0}
.hero{height:100vh;display:grid;place-items:center}
.hero img{width:180px;filter:grayscale(1)}
.list{width:min(420px,80vw);margin:0 auto 30vh}
.list h2{font-weight:500;font-size:12px;margin:0 0 2em;text-align:center}
.list ol{list-style:none;margin:0;padding:0;text-align:center}
.list li{margin-bottom:1.2em}
.list li span{display:block;color:#999}`,
    html: (d) => `
<p class="corner tl">${d.name}<br>${d.role}</p>
<p class="corner tr">${d.navHtml('<br>')}</p>
<p class="corner bl">${d.lede}</p>
<div class="hero"><img src="${d.portrait}" alt="${d.name}"></div>
<div class="list"><h2>Заметки</h2><ol>${d.posts.slice(0, 12).map((p) => `<li><a href="${p.url}">${d.esc(p.title)}</a><span>${d.dmy(p)}</span></li>`).join('')}</ol></div>
<div class="list"><h2>Проекты</h2><ol>${d.projects.map((p) => `<li><a href="${p.link}">${d.esc(p.name)}</a><span>${p.category}</span></li>`).join('')}</ol></div>`,
  },

  {
    slug: 'spin',
    who: 'Spin',
    idea: 'Плотный жирный гротеск, крупные порядковые номера, один сигнальный цвет на весь сайт',
    fonts: 'family=Onest:wght@400;600;800',
    css: `
body{font:400 16px/1.4 Onest,sans-serif;color:#111;background:#fff}
a{color:inherit;text-decoration:none}
header{background:#ff4f00;color:#111;padding:24px 3vw 32px;display:grid;grid-template-columns:1fr auto;gap:24px}
header h1{font-weight:800;font-size:clamp(48px,9vw,140px);line-height:.88;letter-spacing:-.045em;margin:0}
header nav{display:flex;flex-direction:column;align-items:flex-end;font-weight:600}
header p{grid-column:1/3;max-width:38em;font-size:20px;margin:0}
header p a{text-decoration:underline}
section{padding:0 3vw}
h2{font-weight:800;font-size:16px;text-transform:uppercase;letter-spacing:.04em;margin:48px 0 0;padding-bottom:8px;border-bottom:6px solid #111}
li{display:grid;grid-template-columns:120px 1fr 160px;align-items:baseline;border-bottom:1px solid #111;padding:10px 0}
ol{list-style:none;margin:0;padding:0}
li b{font-weight:800;font-size:48px;line-height:1;letter-spacing:-.04em}
li a{font-weight:600;font-size:22px;line-height:1.2}
li a:hover{color:#ff4f00}
li span{text-align:right;color:#777}`,
    html: (d) => `
<header><h1>${d.first}<br>${d.last}</h1><nav>${d.navHtml()}</nav><p>${d.lede}</p></header>
<section><h2>Заметки</h2><ol>${d.posts.slice(0, 10).map((p) => `<li><b>${d.pad(p.n)}</b><a href="${p.url}">${d.esc(p.title)}</a><span>${d.dmy(p)}</span></li>`).join('')}</ol></section>
<section><h2>Проекты</h2><ol>${d.projects.map((p, i) => `<li><b>P${i + 1}</b><a href="${p.link}">${d.esc(p.name)}</a><span>${p.category}</span></li>`).join('')}</ol></section>`,
  },

  {
    slug: 'zak-group',
    who: 'Zak Group',
    idea: 'Каталог выставки: повёрнутое имя, ступенчатые смещения, антиква-курсив рядом с гротеском',
    fonts: 'family=Manrope:wght@400;600&family=PT+Serif:ital@1',
    css: `
body{font:400 15px/1.45 Manrope,sans-serif;color:#111;background:#ecebe6;padding:32px 32px 32px 140px}
a{color:inherit;text-decoration:none}
a:hover{text-decoration:underline}
.spine{position:fixed;left:24px;top:32px;writing-mode:vertical-rl;transform:rotate(180deg);font:600 64px/1 Manrope,sans-serif;letter-spacing:-.03em;margin:0}
.spine em{font:italic 64px "PT Serif",serif}
.intro{max-width:30em;margin:0 0 80px auto;font-size:18px}
.intro em{font-family:"PT Serif",serif}
nav{display:flex;gap:16px;margin-bottom:24px}
ol{list-style:none;margin:0;padding:0}
li{max-width:520px;padding:14px 0;border-top:1px solid #111}
li em{font:italic 15px "PT Serif",serif;color:#666;margin-right:8px}
li a{font-weight:600;font-size:19px}
h2{font:italic 40px "PT Serif",serif;margin:64px 0 16px}`,
    html: (d) => `
<h1 class="spine">${d.first} <em>${d.last}</em></h1>
<nav>${d.navHtml()}</nav>
<p class="intro"><em>${d.role},</em> ${d.lede}</p>
<h2>Заметки</h2>
<ol>${d.posts.slice(0, 14).map((p, i) => `<li style="margin-left:${(i % 5) * 9}%"><em>${d.dmy(p)}</em><a href="${p.url}">${d.esc(p.title)}</a></li>`).join('')}</ol>
<h2>Проекты</h2>
<ol>${d.projects.map((p, i) => `<li style="margin-left:${(4 - i) * 9}%"><em>${p.category}</em><a href="${p.link}">${d.esc(p.name)}</a></li>`).join('')}</ol>`,
  },

  {
    slug: 'richard-turley',
    who: 'Ричард Тёрли',
    idea: 'Обложка Businessweek: кричащие плашки, огромный кегль, стрелки и пометки на полях',
    fonts: 'family=Rubik+Mono+One&family=Oswald:wght@500;700&family=Inter:wght@400;700',
    css: `
body{font:400 15px/1.4 Inter,sans-serif;color:#000;background:#fff200;overflow-x:hidden}
a{color:inherit;text-decoration:none}
.cover{padding:24px;position:relative}
.cover h1{font:400 clamp(44px,11vw,170px)/.86 "Rubik Mono One",sans-serif;margin:0;letter-spacing:-.04em}
.cover h1 span{background:#ff2fa6;color:#fff;padding:0 .08em}
.sticker{position:absolute;right:5vw;top:30px;background:#000;color:#fff200;font:700 18px/1.1 Oswald,sans-serif;text-transform:uppercase;padding:18px;border-radius:50%;width:140px;height:140px;display:grid;place-items:center;text-align:center;transform:rotate(12deg)}
.cover p{font:700 24px/1.2 Inter,sans-serif;max-width:24em;margin:24px 0 0}
.cover p a{background:#fff;padding:0 4px}
nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}
nav a{background:#000;color:#fff;padding:6px 12px;font:700 15px Oswald,sans-serif;text-transform:uppercase}
.feed{background:#fff;padding:24px;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:24px}
.feed h2{grid-column:1/-1;font:400 48px/1 "Rubik Mono One",sans-serif;margin:0}
.card{border:4px solid #000;padding:14px;position:relative}
.card:nth-child(3n){background:#00e0ff}
.card:nth-child(4n){background:#ff2fa6;color:#fff}
.card b{font:700 13px Oswald,sans-serif;text-transform:uppercase}
.card a{display:block;font:700 26px/1 Oswald,sans-serif;text-transform:uppercase;margin-top:6px}
.card i{position:absolute;right:-12px;top:-14px;background:#fff200;border:3px solid #000;font:700 12px Oswald,sans-serif;padding:2px 8px;transform:rotate(-6deg);font-style:normal}`,
    html: (d) => `
<div class="cover">
  <div class="sticker">${d.total} ${d.plural(d.total, 'заметка', 'заметки', 'заметок')} за ${d.posts[0].y - d.posts.at(-1).y} лет!</div>
  <h1>Юрий<br><span>Матюхин</span><br>верстает</h1>
  <p>← ${d.lede}</p>
  <nav>${d.navHtml()}</nav>
</div>
<div class="feed">
  <h2>Заметки →</h2>
  ${d.posts.slice(0, 12).map((p, i) => `<div class="card">${i < 3 ? '<i>Новое!</i>' : ''}<b>${p.topic} · ${p.y}</b><a href="${p.url}">${d.esc(p.title)}</a></div>`).join('')}
  <h2>Проекты →</h2>
  ${d.projects.map((p) => `<div class="card"><b>${p.category}</b><a href="${p.link}">${d.esc(p.name)}</a></div>`).join('')}
</div>`,
  },
];
