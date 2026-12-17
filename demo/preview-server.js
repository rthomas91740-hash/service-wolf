// Local preview only.
//   Sample dashboard:        http://127.0.0.1:8807/
//   Fake MyGeotab (live):    http://127.0.0.1:8807/?mock=1
//   Drive check-in screen:   http://127.0.0.1:8807/?view=driver   (add &mock=1 for the fake API)
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const root = path.join(__dirname, '..');

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/logo.png') {
    res.setHeader('content-type', 'image/png');
    return res.end(fs.readFileSync(path.join(root, 'logo.png')));
  }
  if (url.pathname !== '/' && url.pathname !== '/index.html') { res.statusCode = 404; return res.end('Not found'); }
  let page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  if (url.searchParams.get('mock') === '1') {
    const mock = fs.readFileSync(path.join(__dirname, 'mock-live.js'), 'utf8');
    page = page.replace('<script>', () => `<script>${mock}</script>\n<script>`);
  }
  res.setHeader('content-type', 'text/html;charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(page);
}).listen(8807, '127.0.0.1', () => console.log('Service Wolf preview at http://127.0.0.1:8807/'));
