// Throwaway: five compositions on the existing / route, ?variant=journal|focus|topics|index|workshop.
// The isolated Eleventy build preserves the real shell, content, assets and destination pages.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { parseDocument } = require('htmlparser2');
const root = path.join(__dirname, 'site');
const project = path.resolve(__dirname, '../../..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const walk = (n, test) => [ ...(test(n) ? [n] : []), ...(n.children || []).flatMap(c => walk(c, test)) ];
const cls = (n, c) => (n.attribs?.class || '').split(/\s+/).includes(c);
const text = n => n?.type === 'text' ? n.data : (n?.children || []).map(text).join('');
const find = (n, f) => walk(n, f)[0];
const dom = parseDocument(fs.readFileSync(path.join(root, 'posts/index.html'), 'utf8'));
const posts = walk(dom, n => cls(n, 'post-card')).map(n => {
  const a = find(n, n => cls(n, 'card-link'));
  const t = find(n, n => n.name === 'time');
  return {title:text(a), href:a.attribs.href, date:t?.attribs.datetime, label:text(t), summary:text(find(n,n=>cls(n,'post-summary'))),
    tags:walk(find(n,n=>cls(n,'topics')) || {},n=>n.name==='a').map(n=>({label:text(n),href:n.attribs.href}))};
});
const projects = JSON.parse(fs.readFileSync(path.join(project, 'src/data/featuredProjects.json'), 'utf8'));
const newSet = process.env.HOME_SET === 'new' ? require('./new-set.cjs') : null;
const variants = newSet ? newSet.variants : [
  ['journal','Лента для чтения','Главная начинается с самих текстов. Проекты и подписка уходят в конец.'],
  ['focus','Один главный материал','Одна свежая заметка получает первый экран, остальные становятся оглавлением.'],
  ['topics','Вход через темы','Читатель сначала выбирает интерес, затем видит подходящие заметки.'],
  ['index','Компактный архив','Даты и заголовки вместо превью: больше заметок видно без прокрутки.'],
  ['workshop','Мастерская','Сначала то, что можно попробовать; тексты становятся вторым входом.'],
];
const tags = p => p.tags.map(t=>`<a href="${esc(t.href)}">${esc(t.label)}</a>`).join('');
const meta = p => `<div class="proto-meta"><time datetime="${esc(p.date)}">${esc(p.label)}</time>${tags(p)}</div>`;
const heading = (title, description='') => `<header class="proto-heading"><h1>${title}</h1>${description?`<p>${description}</p>`:''}</header>`;
const entry = (p, compact=false) => `<article class="proto-entry">${meta(p)}<h2><a href="${esc(p.href)}">${esc(p.title)}</a></h2>${!compact&&p.summary?`<p>${esc(p.summary)}</p>`:''}</article>`;
const subscribe = `<aside class="proto-subscribe"><p>Новые заметки, когда есть о чём написать.</p><div><a href="https://t.me/ymatuhin">Телеграм</a><a href="/feed.xml">RSS</a></div></aside>`;
const projectList = () => `<div class="proto-projects">${projects.slice(0,3).map(p=>`<article><h3><a href="${esc(p.link)}">${esc(p.name)}</a></h3><p>${esc(p.summary)}</p></article>`).join('')}</div>`;
function paragraphs(p) {
  const file=path.resolve(root, '.'+p.href, 'index.html');
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)) return `<p>${esc(p.summary)}</p>`;
  const doc=parseDocument(fs.readFileSync(file,'utf8'));
  const prose=find(doc,n=>cls(n,'prose'));
  const ps=walk(prose||{},n=>n.name==='p').map(text).filter(s=>s.length>45).slice(0,2);
  return (ps.length?ps:[p.summary]).map(s=>`<p>${esc(s)}</p>`).join('');
}
function render(key) {
  if(key==='journal') return `${heading('Заметки о том, что пригодилось.','Разработка, находки и повседневная жизнь. Пишу с 2013 года.')}<div class="proto-stream">${posts.slice(0,5).map((p,i)=>`<article class="proto-journal-entry">${meta(p)}<h2><a href="${esc(p.href)}">${esc(p.title)}</a></h2><div class="proto-body">${i<2?paragraphs(p):`<p>${esc(p.summary)}</p>`}</div><a class="proto-read" href="${esc(p.href)}">Читать заметку целиком</a></article>`).join('')}</div><a href="/posts/">Все заметки</a><section class="proto-section"><h2>Ещё я делаю небольшие инструменты</h2>${projectList()}</section>${subscribe}`;
  if(key==='focus') return `${heading('Что нового')}<article class="proto-feature">${meta(posts[0])}<h2><a href="${esc(posts[0].href)}">${esc(posts[0].title)}</a></h2><p>${esc(posts[0].summary)}</p><a class="proto-action" href="${esc(posts[0].href)}">Читать заметку</a></article><div class="proto-split"><section class="proto-rest"><h2>Ещё заметки</h2>${posts.slice(1,6).map(p=>entry(p,true)).join('')}<a href="/posts/">Весь архив</a></section><aside class="proto-aside"><h2>Сделано руками</h2>${projectList()}<a href="/projects/">Все проекты</a>${subscribe}</aside></div>`;
  if(key==='topics') {
    const topics=[...new Map(posts.flatMap(p=>p.tags).map(t=>[t.href,t])).values()];
    return `${heading('О чём хотите почитать?','Можно выбрать тему или посмотреть последние записи.')}<div class="proto-topics" role="group" aria-label="Фильтр заметок"><button data-topic="" aria-pressed="true">Всё подряд <span>${posts.length}</span></button>${topics.map(t=>`<button data-topic="${esc(t.href)}" aria-pressed="false">${esc(t.label)} <span>${posts.filter(p=>p.tags.some(x=>x.href===t.href)).length}</span></button>`).join('')}</div><section class="proto-section"><header class="proto-section-head"><h2 id="results-title">Последние заметки</h2><span id="results-count" aria-live="polite">${posts.length} в подборке</span></header><div class="proto-topic-results">${posts.map(p=>`<div data-tags="${esc(p.tags.map(t=>t.href).join(' '))}">${entry(p)}</div>`).join('')}</div><a id="topic-all" href="/posts/">Все заметки</a></section>${subscribe}`;
  }
  if(key==='index') {
    const years=[...new Set(posts.map(p=>p.date.slice(0,4)))];
    return `${heading('Личный архив','Короткий путь от заголовка к тексту.')}<div class="proto-index-tools"><p>Пишу о разработке и жизни с 2013 года.</p><a href="/posts/">Полный архив</a></div>${years.map(y=>`<section class="proto-year"><h2>${y}</h2><ol>${posts.filter(p=>p.date.startsWith(y)).map(p=>`<li><time datetime="${esc(p.date)}">${esc(p.label.replace(/\s*\d{4}(\s*г\.)?$/,''))}</time><div><a href="${esc(p.href)}">${esc(p.title)}</a><div class="proto-index-tags">${tags(p)}</div></div></li>`).join('')}</ol></section>`).join('')}<section class="proto-index-bottom"><a href="/projects/">Мои проекты</a><a href="/about/">Обо мне</a><a href="/feed.xml">Читать через RSS</a></section>`;
  }
  return `${heading('Делаю полезные штуки.','Небольшие инструменты для задач, с которыми столкнулся сам.')}<div class="proto-workbench">${projects.slice(0,3).map((p,i)=>`<article class="proto-work"><div class="proto-demo" aria-hidden="true">${i===0?'<div class="proto-ping"><strong>24 <small>ms</small></strong><span>▂ ▃ ▂ ▄ ▃ ▂ ▃ ▂ ▄ ▃ ▂ ▂</span><small>Pingometr · пример интерфейса</small></div>':i===1?'<div class="proto-week"><strong>Чётная</strong><small>Какая сейчас неделя? · пример</small></div>':`<div class="proto-lines">${Array.from({length:35},(_,n)=>`<i class="ball-${n%5}">${[3,4,5,9,13,17,22,23,24,31].includes(n)?'●':''}</i>`).join('')}</div>`}</div><h2><a href="${esc(p.link)}">${esc(p.name)}</a></h2><p>${esc(p.summary)}</p><a class="proto-read" href="${esc(p.link)}">${i===2?'Играть':'Открыть проект'}</a></article>`).join('')}</div><a href="/projects/">Все проекты</a><section class="proto-section"><h2>Пишу о том, чему научился</h2><div class="proto-work-notes">${posts.slice(0,4).map(p=>entry(p)).join('')}</div><a href="/posts/">Все заметки</a></section>${subscribe}`;
}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.xml':'application/xml'};
http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/') {
    const requested=url.searchParams.get('variant');
    const index=Math.max(0,variants.findIndex(v=>v[0]===requested));
    const [key,name,description]=variants[index];
    const main=`<main class="note ${newSet ? 'new-page' : 'proto-home'}" id="note" tabindex="-1" data-variant="${key}">${newSet ? newSet.render(key, { posts, projects, esc }) : render(key)}</main>`;
    const bar=`<aside class="proto-switcher" aria-label="Выбор прототипа"><div class="proto-switch-info"><strong>${esc(name)}</strong><p>${esc(description)}</p></div><nav><a data-cycle="prev" href="/?variant=${variants[(index+4)%5][0]}" aria-label="Предыдущий вариант">←</a>${variants.map(([k,n],i)=>`<a href="/?variant=${k}" ${key===k?'aria-current="page"':''} aria-label="${i+1}. ${n}">${i+1}</a>`).join('')}<a data-cycle="next" href="/?variant=${variants[(index+1)%5][0]}" aria-label="Следующий вариант">→</a></nav></aside>`;
    const result=html.replace(/<main\b[\s\S]*?<\/main>/,main).replace('<body class="reading">',`<body class="reading${newSet ? ' new-home' : ''}">`).replace('</head>',`<link rel="stylesheet" href="/prototype.css">${newSet ? '<link rel="stylesheet" href="/new-set.css">' : ''}</head>`).replace(/<img[^>]*mc\.yandex[^>]*>/g,'').replace('</body>',bar+'<script src="/prototype.js"></script>'+ (newSet ? '<script src="/new-set.js"></script>' : '') +'</body>');
    res.setHeader('Content-Type',mime['.html']);return res.end(result);
  }
  const custom=['/prototype.css','/prototype.js','/new-set.css','/new-set.js'].includes(url.pathname);
  const optimized=url.pathname.startsWith('/assets/img-optimized/');
  const dir=custom?__dirname:optimized?path.join(project,'.cache/eleventy-img'):root;
  const name=optimized?url.pathname.slice('/assets/img-optimized'.length):url.pathname;
  let file=path.resolve(dir,'.'+decodeURIComponent(name));
  if(!file.startsWith(dir+path.sep)){res.writeHead(403);return res.end();}
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  if(!fs.existsSync(file)){res.writeHead(404);return res.end('Not found');}
  res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
}).listen(Number(process.env.PORT||4176),'127.0.0.1',()=>console.log(`Пять прототипов: http://127.0.0.1:${process.env.PORT||4176}/?variant=${variants[0][0]}`));
