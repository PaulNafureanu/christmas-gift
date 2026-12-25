import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('./dist/', import.meta.url));
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '0.0.0.0';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};
const server = createServer((req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }
  try {
    const path = decodeURIComponent(
      new URL(req.url, 'http://localhost').pathname,
    );
    let file = resolve(root, '.' + path);
    if (file !== root.slice(0, -1) && !file.startsWith(root)) {
      res.writeHead(403);
      return res.end();
    }
    if (path.endsWith('/')) file = resolve(file, 'index.html');
    if (!file.startsWith(root + '')) {
      res.writeHead(403);
      return res.end();
    }
    let stat;
    try {
      stat = statSync(file);
    } catch {
      res.writeHead(404);
      return res.end('Not found');
    }
    if (!stat.isFile()) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const headers = {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Content-Length': stat.size,
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': file.includes(sep + 'assets' + sep)
        ? 'public, max-age=31536000, immutable'
        : 'no-cache',
    };
    res.writeHead(200, headers);
    if (req.method === 'HEAD') return res.end();
    createReadStream(file)
      .on('error', () => res.destroy())
      .pipe(res);
  } catch {
    res.writeHead(400);
    res.end('Bad request');
  }
});
server.listen(port, host, () =>
  console.log('Gift running at http://' + host + ':' + port),
);
