// Local preview of the selected sidebar style, using the actual site templates.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const root = path.resolve(__dirname, '../../..');
const site = path.join(__dirname, 'site');
// The selected bracket style now lives in src/includes/styles/widgets.css.
// Serve the built site directly, without the discarded variants or switcher.
function render() {
  return fs.readFileSync(path.join(site, 'index.html'), 'utf8')
    .replace(/<img[^>]*mc\.yandex[^>]*>/g, '');
}
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.xml':'application/xml'};
http.createServer((req,res)=>{
  const url = new URL(req.url, 'http://localhost');
  if(url.pathname==='/') {res.setHeader('Content-Type',mime['.html']); return res.end(render(url));}
  let base = site;
  let name = decodeURIComponent(url.pathname);
  if(['/widget-prototype.css','/widget-prototype.js'].includes(name)) base = __dirname;
  if(name.startsWith('/assets/img-optimized/')) {base=path.join(root,'.cache/eleventy-img');name=name.slice('/assets/img-optimized'.length);}
  let file = path.resolve(base, '.'+name);
  if(!file.startsWith(base+path.sep)) {res.writeHead(403);return res.end();}
  if(fs.existsSync(file) && fs.statSync(file).isDirectory()) file=path.join(file,'index.html');
  if(!fs.existsSync(file)) {res.writeHead(404);return res.end('Not found');}
  res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
  fs.createReadStream(file).pipe(res);
}).listen(Number(process.env.PORT||4193),'127.0.0.1',()=>console.log('Виджеты: http://127.0.0.1:'+(process.env.PORT||4193)+'/'));
