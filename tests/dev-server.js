const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const port = Number(process.env.PORT || 4173);
const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
};

const routes = new Map([
  ['/', 'index.html'],
  ['/ai', 'ai.html'],
  ['/bio', 'bio.html'],
  ['/career', 'career.html'],
  ['/contact', 'contact.html'],
  ['/musings', 'musings.html'],
  ['/photography', 'photography.html'],
  ['/musings/the-fabric', 'musings/the-fabric/index.html'],
  ['/musings/the-fabric/', 'musings/the-fabric/index.html'],
  ['/musings/one-shot-lines', 'musings/one-shot-lines/index.html'],
  ['/musings/one-shot-lines/', 'musings/one-shot-lines/index.html'],
  ['/musings/the-intelligence-inside-your-business', 'musings/the-intelligence-inside-your-business/index.html'],
  ['/musings/ai-has-a-branding-problem', 'musings/ai-has-a-branding-problem/index.html'],
  ['/musings/systems-thinkers-netflix', 'musings/systems-thinkers-netflix/index.html'],
  ['/musings/a-new-target', 'musings/a-new-target/index.html'],
  ['/musings/the-christmas-recital', 'musings/the-christmas-recital/index.html'],
  ['/musings/the-turn', 'musings/the-turn/index.html'],
  ['/musings/meet-the-moment', 'musings/meet-the-moment/index.html'],
  ['/musings/luck-by-design', 'musings/luck-by-design/index.html'],
]);

http.createServer((request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  // Local review only: run the AI Curve scorer in-process, so the quiz can be completed without Netlify.
  if (url.pathname === '/.netlify/functions/score-curve') {
    let body = '';
    request.on('data', (chunk) => { body += chunk; });
    request.on('end', async () => {
      try {
        const { handler } = require('../netlify/functions/score-curve.js');
        const result = await handler({ httpMethod: request.method, headers: { origin: `http://${request.headers.host || 'localhost'}` }, body });
        response.writeHead(result.statusCode || 200, { 'Content-Type': 'application/json; charset=utf-8', ...(result.headers || {}) });
        response.end(result.body || '');
      } catch (error) {
        response.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        response.end(JSON.stringify({ error: String(error && error.message) }));
      }
    });
    return;
  }
  const requested = routes.get(url.pathname) || decodeURIComponent(url.pathname).replace(/^\/+/, '');
  const resolved = path.resolve(root, requested || 'index.html');
  if (!resolved.startsWith(`${root}${path.sep}`) || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
    return;
  }
  response.writeHead(200, { 'Content-Type': types[path.extname(resolved).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(resolved).pipe(response);
}).listen(port, '127.0.0.1', () => {
  console.log(`Local review: http://127.0.0.1:${port}`);
});
