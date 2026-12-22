import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
const db = await PGlite.create(); const srv = new PGLiteSocketServer({ db, port: 5439, host: '127.0.0.1' }); await srv.start();
process.env.PGMAX = '1'; process.env.DATABASE_URL = 'postgres://postgres@127.0.0.1:5439/postgres';
const app = (await import('./index.mjs')).default;
const call = async (path, body, method = 'POST') => { const r = await app.fetch(new Request('http://x' + path, { method, headers: { origin: 'https://089457857.github.io', 'x-forwarded-for': '1.2.3.' + Math.floor(Math.random()*200), 'content-type': 'application/json' }, body: method === 'POST' ? JSON.stringify(body || {}) : undefined })); return { st: r.status, j: await r.json(), cors: r.headers.get('access-control-allow-origin') }; };
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) process.exitCode = 1; };
let r = await call('/time', null, 'GET'); ok(r.st === 200 && r.j.now && r.cors, 'time + cors');
r = await call('/register', { acc: 'abc', pw: 'abc12345' }); ok(r.st === 400 && /帳號/.test(r.j.error), 'bad acc');
r = await call('/register', { acc: 'lai12345', pw: 'abcdefgh' }); ok(r.st === 400 && /密碼/.test(r.j.error), 'bad pw');
r = await call('/register', { acc: 'Lai12345', pw: 'pass1234' }); ok(r.st === 200 && r.j.token && /^\w{4}-\w{4}-\w{4}$/.test(r.j.rec), 'register ' + r.j.rec); const t1 = r.j.token, rec = r.j.rec;
r = await call('/register', { acc: 'lai12345', pw: 'pass1234' }); ok(r.st === 400 && /有人用/.test(r.j.error), 'taken (case-insensitive)');
await call('/time', null, 'GET').catch(()=>{}); await call('/me', { token: t1 }); r = await call('/me', { token: t1 }); ok(r.st === 200 && r.j.acc === 'Lai12345' && r.j.ver === 0, 'me');
r = await call('/me', { token: 'nope' }); ok(r.st === 401, 'bad token');
r = await call('/login', { acc: 'lai12345', pw: 'wrong123' }); ok(r.st === 400, 'wrong pw');
r = await call('/login', { acc: 'LAI12345', pw: 'pass1234' }); ok(r.st === 200 && r.j.token, 'login'); const t2 = r.j.token;
// 同一個帳號同時只能一支手機：第二支登入，第一支被踢
r = await call('/me', { token: t1 }); ok(r.st === 401, 'single device: first kicked');
// 舊的整份上傳（還沒交給伺服器前）
const save = { name: '阿賴', hero: { lv: 5 }, cur: { gem: 1 } };
r = await call('/save', { token: t2, data: save, ver: 0 }); ok(r.st === 200 && r.j.ver === 1, 'legacy first save ver1');
r = await call('/save', { token: t2, data: { x: 1 }, ver: 1 }); ok(r.st === 400, 'bad save shape');
// 改密碼
r = await call('/password', { token: t2, old: 'pass1234', pw: 'newpw999' }); ok(r.st === 200, 'change pw');
r = await call('/me', { token: t2 }); ok(r.st === 200, 'self kept');
// 復原碼
r = await call('/recover', { acc: 'lai12345', code: 'XXXX-XXXX-XXXX', pw: 'reset123' }); ok(r.st === 400, 'bad rec');
r = await call('/recover', { acc: 'lai12345', code: rec.toLowerCase(), pw: 'reset123' }); ok(r.st === 200 && r.j.rec !== rec, 'recover ok, new code');
r = await call('/me', { token: t2 }); ok(r.st === 401, 'all kicked after recover');
r = await call('/recover', { acc: 'lai12345', code: rec, pw: 'reset123' }); ok(r.st === 400, 'old rec invalid');
r = await call('/login', { acc: 'lai12345', pw: 'reset123' }); ok(r.st === 200, 'login new pw'); const t3 = r.j.token;
r = await call('/logins', { token: t3 }); ok(r.st === 200 && r.j.list.length >= 3 && r.j.list[0].how === 'login', 'logins ' + r.j.list.map(x => x.how).join(','));
// 鎖定
for (let i = 0; i < 8; i++) await call('/login', { acc: 'lai12345', pw: 'bad12345' });
r = await call('/login', { acc: 'lai12345', pw: 'reset123' }); ok(r.st === 429, 'locked after 8 fails');
r = await call('/logout', { token: t3 }); r = await call('/me', { token: t3 }); ok(r.st === 401, 'logout');
r = await call('/nope', {}); ok(r.st === 404, '404');
const o = await app.fetch(new Request('http://x/save', { method: 'OPTIONS', headers: { origin: 'https://evil.com' } })); ok(!o.headers.get('access-control-allow-origin'), 'no cors for other origin');
// ---------- GM ----------
r = await call('/register', { acc: 'gmtest001', pw: 'pass1234' }); const tg = r.j.token;
r = await call('/register', { acc: 'player002', pw: 'pass1234' }); const tp = r.j.token;
r = await call('/gm/find', { token: tg, acc: 'player002' }); ok(r.st === 403, 'non-GM blocked');
await db.query("update adv.users set gm=true where acc_l='gmtest001'");
r = await call('/me', { token: tg }); ok(r.j.gm === true, 'me says gm');
r = await call('/gm/find', { token: tg, acc: 'nobody00x' }); ok(r.st === 404, 'find missing');
r = await call('/gm/grant', { token: tg, acc: 'player002', kind: 'gem', data: { n: 500 }, note: '測試' }); ok(r.st === 200, 'grant gem');
r = await call('/gm/grant', { token: tg, acc: 'player002', kind: 'topup', data: { id: 't150' } }); ok(r.st === 200, 'grant topup');
r = await call('/gm/grant', { token: tg, acc: 'player002', kind: 'gem', data: { n: -5 } }); ok(r.st === 400, 'bad gem amount');
r = await call('/gm/grant', { token: tg, acc: 'player002', kind: 'hack', data: {} }); ok(r.st === 400, 'bad kind');
r = await call('/gm/find', { token: tg, acc: 'PLAYER002' }); ok(r.st === 200 && r.j.grants.length === 2 && !r.j.grants[0].claimed, 'find shows 2 pending');
r = await call('/claim', { token: tp }); ok(r.st === 200 && r.j.list.length === 2 && r.j.list.some(x => x.kind === 'gem' && x.data.n === 500), 'player claims 2');
r = await call('/claim', { token: tp }); ok(r.j.list.length === 0, 'claim only once');
r = await call('/gm/freeze', { token: tg, acc: 'player002', on: 1 }); ok(r.st === 200, 'freeze');
r = await call('/me', { token: tp }); ok(r.st === 401, 'frozen kicked');
r = await call('/login', { acc: 'player002', pw: 'pass1234' }); ok(r.st === 403, 'frozen cannot login');
r = await call('/gm/freeze', { token: tg, acc: 'gmtest001', on: 1 }); ok(r.st === 404, 'cannot freeze GM');
r = await call('/gm/freeze', { token: tg, acc: 'player002', on: 0 }); r = await call('/login', { acc: 'player002', pw: 'pass1234' }); ok(r.st === 200, 'unfreeze');
await import('./test2.mjs').then(m => m.run(call, ok, db));
await import('./test3.mjs').then(m => m.run(call, ok, db));
await srv.stop(); process.exit();
