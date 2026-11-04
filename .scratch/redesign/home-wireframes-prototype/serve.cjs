// Local-only throwaway HTML preview: node .scratch/redesign/home-wireframes-prototype/serve.cjs
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
http.createServer((req, res) => {
  res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
  res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
}).listen(4182, '127.0.0.1', () => console.log('http://127.0.0.1:4182/'));
