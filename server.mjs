import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const port = Number(process.env.PORT || 3000);
const root = process.cwd();
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

function reply(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return reply(res, 405, { error: 'Method not allowed.' });
  const requestPath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  const filePath = normalize(join(root, requestPath));
  if (!filePath.startsWith(root)) return reply(res, 403, { error: 'Forbidden.' });
  try { const file = await readFile(filePath); res.writeHead(200, { 'Content-Type': types[extname(filePath)] || 'application/octet-stream' }); res.end(req.method === 'HEAD' ? undefined : file); }
  catch { reply(res, 404, 'Not found', 'text/plain; charset=utf-8'); }
}).listen(port, () => console.log(`Campus Booth is ready at http://localhost:${port}`));
