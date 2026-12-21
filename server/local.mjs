// 本機測試用：把 Neon Function 包成一般的 HTTP 伺服器（資料庫用 PGlite）
import http from 'node:http';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
const db = await PGlite.create(); const srv = new PGLiteSocketServer({ db, port: 5440, host: '127.0.0.1' }); await srv.start();
process.env.PGMAX = '1'; process.env.DATABASE_URL = 'postgres://postgres@127.0.0.1:5440/postgres';
const app = (await import('./index.mjs')).default;
http.createServer(async (req, res) => {
  const body = await new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(d)); });
  const r = await app.fetch(new Request('http://127.0.0.1:8787' + req.url, { method: req.method, headers: req.headers, body: ['GET', 'OPTIONS', 'HEAD'].includes(req.method) ? undefined : body }));
  res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(8787, () => console.log('listening 8787'));
