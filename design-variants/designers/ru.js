// Русскоязычные: конструктивизм и его наследники, школа Лебедева, современный плакат.
export default [
  {
    slug: 'rodchenko',
    who: 'Александр Родченко',
    idea: 'Конструктивистский плакат: красный и чёрный на бумаге, диагональ, узкие заглавные, стрелки',
    fonts: 'family=Oswald:wght@500;700&family=PT+Sans:wght@400;700',
    css: `
body{font:400 16px/1.4 "PT Sans",sans-serif;color:#111;background:#efe6d2;overflow-x:hidden}
a{color:inherit;text-decoration:none}
.poster{position:relative;height:92vh;min-height:600px;overflow:hidden}
.poster .bar{position:absolute;left:-10%;top:42%;width:130%;height:22vh;background:#d4201b;transform:rotate(-14deg)}
.poster h1{position:absolute;left:5vw;top:8vh;margin:0;font:700 clamp(60px,13vw,220px)/.85 Oswald,sans-serif;text-transform:uppercase;letter-spacing:-.01em}
.poster h2{position:absolute;right:4vw;top:46%;margin:0;font:700 clamp(28px,5vw,80px)/1 Oswald,sans-serif;text-transform:uppercase;color:#efe6d2;transform:rotate(-14deg)}
.poster p{position:absolute;left:5vw;bottom:5vh;max-width:28em;margin:0;font-size:18px}
.poster p a{border-bottom:2px solid #d4201b}
.poster nav{position:absolute;right:4vw;bottom:5vh;display:flex;flex-direction:column;align-items:flex-end;font:500 20px Oswald,sans-serif;text-transform:uppercase}
.poster nav a::after{content:" →";color:#d4201b}
.list{background:#111;color:#efe6d2;padding:48px 5vw}
.list h3{font:700 64px/1 Oswald,sans-serif;text-transform:uppercase;color:#d4201b;margin:0 0 24px}
.list ol{list-style:none;margin:0;padding:0;columns:2 340px;column-gap:48px}
.list li{break-inside:avoid;padding:8px 0;border-bottom:2px solid #333;font:500 20px/1.2 Oswald,sans-serif;text-transform:uppercase}
.list li span{color:#d4201b;margin-right:10px}
.list li a:hover{color:#d4201b}`,
    html: (d) => `
<section class="poster">
  <div class="bar"></div>
  <h1>${d.first}<br>${d.last}</h1>
  <h2>Фронтенд — в массы!</h2>
  <p>${d.lede}</p>
  <nav>${d.navHtml()}</nav>
</section>
<section class="list"><h3>Заметки</h3><ol>${d.posts.slice(0, 14).map((p) => `<li><span>▶</span><a href="${p.url}">${d.esc(p.title)}</a></li>`).join('')}</ol></section>
<section class="list" style="background:#d4201b"><h3 style="color:#111">Проекты</h3><ol>${d.projects.map((p) => `<li><span style="color:#111">■</span><a href="${p.link}">${d.esc(p.name)}</a></li>`).join('')}</ol></section>`,
  },

  {
    slug: 'lissitzky',
    who: 'Эль Лисицкий',
    idea: '«Клином красным бей белых»: геометрия вместо картинки, текст по осям фигур',
    fonts: 'family=Unbounded:wght@400;800&family=PT+Sans:wght@400;700',
    css: `
body{font:400 16px/1.45 "PT Sans",sans-serif;color:#111;background:#f2efe8}
a{color:inherit;text-decoration:none}
.hero{position:relative;height:100vh;min-height:620px;overflow:hidden}
.half{position:absolute;inset:0 0 0 50%;background:#111}
.circle{position:absolute;width:44vh;height:44vh;border-radius:50%;background:#f2efe8;right:12%;top:26%}
.wedge{position:absolute;left:18%;top:36%;width:60%;height:26vh;background:#d22;clip-path:polygon(0 0,100% 50%,0 100%)}
.hero h1{position:absolute;left:5vw;top:8vh;margin:0;font:800 clamp(30px,5vw,72px)/1 Unbounded,sans-serif}
.hero .t{position:absolute;right:4vw;top:8vh;color:#f2efe8;font:400 14px/1.5 Unbounded,sans-serif;text-align:right}
.hero p{position:absolute;left:5vw;bottom:6vh;max-width:24em;margin:0}
.hero p a{border-bottom:2px solid #d22}
.hero nav{position:absolute;right:4vw;bottom:6vh;color:#f2efe8;display:flex;gap:18px;font-weight:700}
.list{display:grid;grid-template-columns:1fr 2fr;padding:64px 5vw;gap:5vw}
.list h2{font:800 32px/1 Unbounded,sans-serif;margin:0;border-left:16px solid #d22;padding-left:16px}
.list ol{list-style:none;margin:0;padding:0}
.list li{padding:8px 0;border-bottom:1px solid #111;display:flex;gap:12px}
.list li i{flex:none;width:12px;height:12px;margin-top:6px;background:#d22;clip-path:polygon(0 0,100% 50%,0 100%)}
.list li a{font-weight:700}`,
    html: (d) => `
<section class="hero">
  <div class="half"></div><div class="circle"></div><div class="wedge"></div>
  <h1>${d.first}<br>${d.last}</h1>
  <div class="t">${d.role}<br>${d.span}</div>
  <p>${d.lede}</p>
  <nav>${d.navHtml()}</nav>
</section>
<section class="list"><h2>Заметки</h2><ol>${d.posts.slice(0, 12).map((p) => `<li><i></i><a href="${p.url}">${d.esc(p.title)}</a></li>`).join('')}</ol></section>
<section class="list"><h2>Проекты</h2><ol>${d.projects.map((p) => `<li><i></i><a href="${p.link}">${d.esc(p.name)}</a></li>`).join('')}</ol></section>`,
  },

  {
    slug: 'lebedev',
    who: 'Артемий Лебедев',
    idea: 'Ководство: белая страница, подчёркнутые ссылки, параграфы с номерами, навигация по Ctrl + стрелкам',
    fonts: '',
    css: `
body{font:16px/1.45 Arial,"Helvetica Neue",sans-serif;color:#000;background:#fff;padding:24px 40px;max-width:820px}
a{color:#0645ad}
a:visited{color:#551a8b}
.top{display:flex;align-items:center;gap:16px;margin-bottom:40px}
.logo{width:40px;height:40px;background:#e00;color:#fff;font:bold 26px/40px Arial,sans-serif;text-align:center}
.top nav a{margin-right:14px}
h1{font:bold 32px/1.1 Arial,sans-serif;margin:0 0 4px}
.sub{color:#888;margin:0 0 24px}
h2{font:bold 20px Arial,sans-serif;margin:40px 0 12px}
.p{display:grid;grid-template-columns:56px 1fr;margin-bottom:10px}
.p span{color:#e00}
.p small{color:#888;font-size:13px}
.keys{color:#888;font-size:13px;margin-top:40px;border-top:1px solid #ddd;padding-top:12px}
kbd{font:12px Arial,sans-serif;border:1px solid #ccc;border-bottom-width:2px;border-radius:3px;padding:0 4px}`,
    html: (d) => `
<div class="top"><div class="logo">Ю</div><nav>${d.navHtml()}</nav></div>
<h1>${d.name}</h1>
<p class="sub">${d.role.toLowerCase()} обыкновенный</p>
<p>${d.lede}</p>
<h2>Заметки</h2>
${d.posts.slice(0, 14).map((p) => `<div class="p"><span>§ ${p.n}</span><div><a href="${p.url}">${d.esc(p.title)}</a> <small>${d.dmy(p)}</small></div></div>`).join('')}
<h2>Проекты</h2>
${d.projects.map((p, i) => `<div class="p"><span>${i + 1}.</span><div><a href="${p.link}">${d.esc(p.name)}</a><br><small>${d.esc(p.summary)}</small></div></div>`).join('')}
<p class="keys"><kbd>Ctrl</kbd> + <kbd>←</kbd> предыдущая заметка, <kbd>Ctrl</kbd> + <kbd>→</kbd> следующая</p>`,
  },

  {
    slug: 'gordon',
    who: 'Юрий Гордон',
    idea: 'Книга про буквы: заметки разложены по алфавиту, каждая буква — отдельный рисунок',
    fonts: 'family=Playfair+Display:ital,wght@0,400;0,900;1,400&family=PT+Sans:wght@400;700',
    css: `
body{font:400 16px/1.45 "PT Sans",sans-serif;color:#1d1d1b;background:#faf6ee;padding:40px 5vw}
a{color:inherit;text-decoration:none}
a:hover{color:#c0392b}
header{display:grid;grid-template-columns:auto 1fr;gap:4vw;align-items:end;margin-bottom:64px}
.mono{font:900 clamp(120px,22vw,320px)/.8 "Playfair Display",serif;letter-spacing:-.06em;margin:0}
.mono i{font-weight:400;color:#c0392b}
header p{margin:0 0 1em;max-width:30em}
header nav{display:flex;gap:16px;font-weight:700}
.abc{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:32px}
.l{border-top:2px solid #1d1d1b;padding-top:8px}
.l b{display:block;font:900 96px/1 "Playfair Display",serif;margin-bottom:8px}
.l:nth-child(3n) b{font-style:italic;font-weight:400;color:#c0392b}
.l:nth-child(4n) b{-webkit-text-stroke:2px #1d1d1b;color:transparent}
.l ol{list-style:none;margin:0;padding:0}
.l li{margin-bottom:6px}`,
    html: (d) => {
      const groups = {};
      for (const p of d.posts) {
        const k = p.title.replace(/^[«"'(]/, '')[0].toUpperCase();
        (groups[k] ||= []).push(`<li><a href="${p.url}">${d.esc(p.title)}</a></li>`);
      }
      for (const p of d.projects) {
        const k = p.name[0].toUpperCase();
        (groups[k] ||= []).push(`<li><a href="${p.link}"><i>${d.esc(p.name)}</i></a></li>`);
      }
      const keys = Object.keys(groups).sort((a, b) => a.localeCompare(b, 'ru'));
      return `
<header>
  <p class="mono">Ю<i>м</i></p>
  <div><p><b>${d.name}</b>, ${d.role.toLowerCase()}. ${d.lede}</p><nav>${d.navHtml()}</nav></div>
</header>
<div class="abc">${keys.map((k) => `<div class="l"><b>${k}</b><ol>${groups[k].join('')}</ol></div>`).join('')}</div>`;
    },
  },

  {
    slug: 'birman',
    who: 'Илья Бирман',
    idea: 'Тихая узкая колонка, аккуратные кавычки и тире, ссылки с мягким подчёркиванием, ничего декоративного',
    fonts: 'family=PT+Sans:wght@400;700&family=PT+Serif:wght@400;700',
    css: `
body{font:400 18px/1.5 "PT Serif",serif;color:#222;background:#fff;padding:10vh 24px}
main{max-width:30em;margin:0 0 0 18vw}
a{color:#16467a;text-decoration:none;border-bottom:1px solid #16467a33}
a:hover{color:#c00;border-color:#c003}
header{font:400 15px "PT Sans",sans-serif;color:#888;margin-bottom:4em}
header a{margin-right:1em}
h1{font:700 26px/1.2 "PT Sans",sans-serif;margin:0 0 .5em}
h2{font:700 15px "PT Sans",sans-serif;color:#888;margin:3em 0 1em}
.e{margin-bottom:1.4em}
.e a{font-weight:700}
.e small{display:block;font:14px "PT Sans",sans-serif;color:#999}`,
    html: (d) => `
<main>
  <header>${d.navHtml()}</header>
  <h1>${d.name}</h1>
  <p>${d.lede}</p>
  <h2>Заметки</h2>
  ${d.posts.slice(0, 10).map((p) => `<div class="e"><a href="${p.url}">${d.esc(p.title)}</a><small>${d.dmy(p)}</small></div>`).join('')}
  <h2>Проекты</h2>
  ${d.projects.map((p) => `<div class="e"><a href="${p.link}">${d.esc(p.name)}</a><small>${d.esc(p.summary)}</small></div>`).join('')}
</main>`,
  },

  {
    slug: 'ostengruppe',
    who: 'Ostengruppe',
    idea: 'Современный московский плакат: обрезанный сверхжирный шрифт за краем экрана, чёрно-белое и одна вспышка',
    fonts: 'family=Golos+Text:wght@400;600;900',
    css: `
body{font:400 15px/1.4 "Golos Text",sans-serif;color:#fff;background:#000;overflow-x:hidden}
a{color:inherit;text-decoration:none}
.hero{height:100vh;min-height:560px;position:relative;overflow:hidden}
.hero h1{position:absolute;left:-2vw;bottom:-6vw;margin:0;font:900 19vw/.75 "Golos Text",sans-serif;text-transform:uppercase;letter-spacing:-.07em;white-space:nowrap}
.hero h1 span{color:#00ff6a}
.hero .info{position:absolute;top:24px;left:24px;right:24px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:24px}
.hero .info p{margin:0}
.hero .info a{text-decoration:underline}
.hero nav{display:flex;flex-direction:column;text-align:right;font-weight:600}
.list{background:#fff;color:#000;padding:24px}
.list h2{font:900 15px "Golos Text",sans-serif;text-transform:uppercase;margin:0 0 12px}
.list li{display:grid;grid-template-columns:80px 1fr;border-top:2px solid #000;padding:6px 0;font:900 clamp(20px,3vw,40px)/1 "Golos Text",sans-serif;text-transform:uppercase;letter-spacing:-.03em}
.list li span{font:600 13px "Golos Text",sans-serif;padding-top:4px}
.list ol{list-style:none;margin:0 0 40px;padding:0}
.list li a:hover{background:#00ff6a}`,
    html: (d) => `
<section class="hero">
  <div class="info"><p>${d.name}<br>${d.role}</p><p>${d.lede}</p><nav>${d.navHtml()}</nav></div>
  <h1>Матю<span>хин</span></h1>
</section>
<section class="list">
  <h2>Заметки</h2><ol>${d.posts.slice(0, 12).map((p) => `<li><span>${p.y}</span><a href="${p.url}">${d.esc(p.title)}</a></li>`).join('')}</ol>
  <h2>Проекты</h2><ol>${d.projects.map((p) => `<li><span>${p.category}</span><a href="${p.link}">${d.esc(p.name)}</a></li>`).join('')}</ol>
</section>`,
  },
];
