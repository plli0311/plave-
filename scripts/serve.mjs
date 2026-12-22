// A small local preview server. No install or build step needed.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.argv[2] || 8000);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.glb': 'model/gltf-binary',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};
const server = createServer(async (request, response) => {
  try {
    let name = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (name.endsWith('/')) name += 'index.html';
    const file = resolve(root, '.' + name);
    if (!file.startsWith(resolve(root) + sep) || name.split('/').some((s) => s.startsWith('.'))) throw new Error();
    const type = mime[extname(file).toLowerCase()];
    const info = await stat(file);
    if (!type || !info.isFile()) throw new Error();
    const headers = { 'Content-Type': type, 'Content-Length': info.size };
    let range;
    // Mobile video players probe for byte ranges before playing inline.
    if (type === 'video/mp4') {
      headers['Accept-Ranges'] = 'bytes';
      const parts = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range || '');
      if (parts && (parts[1] || parts[2])) {
        const start = parts[1] ? Number(parts[1]) : Math.max(0, info.size - Number(parts[2]));
        const end = parts[1] && parts[2] ? Math.min(Number(parts[2]), info.size - 1) : info.size - 1;
        if (start > end) {
          response.writeHead(416, { 'Content-Range': 'bytes */' + info.size });
          return response.end();
        }
        range = { start, end };
        headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + info.size;
        headers['Content-Length'] = end - start + 1;
      }
    }
    response.writeHead(range ? 206 : 200, headers);
    if (request.method === 'HEAD') response.end();
    else
      createReadStream(file, range)
        .on('error', () => response.destroy())
        .pipe(response);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
});
server.on('error', (error) => {
  console.error('预览服务启动失败：', error.message);
  process.exitCode = 1;
});
server.listen(port, 'localhost', () => console.log('在浏览器打开 http://localhost:' + server.address().port + '/'));
