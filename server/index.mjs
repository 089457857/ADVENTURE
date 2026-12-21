// 冒險這件小事 — 帳號與雲端存檔伺服器（Neon Functions）
// 帳號規則照屁眼王國：帳號、密碼都是 8～16 碼，英文字母和數字都要有；註冊給復原碼；改密碼踢掉其他裝置；登入紀錄
// 存檔用版本號：上傳時要帶目前的版本號，跟伺服器一樣才寫入（避免兩台裝置互相蓋掉）
import pg from 'pg';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

let attach = null;
try { ({ attachDatabasePool: attach } = await import('@neon/functions')); } catch (e) { }
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: +process.env.PGMAX || 5 });
if (attach) attach(pool);
const q = (sql, args) => pool.query(sql, args);

// ---------- 資料表（第一次啟動時自動建立） ----------
let ready = null;
function init() {
  if (!ready) ready = (async () => {
    // 放在自己的 schema「adv」，不放在 public（Data API 只開放 public，這樣不會被外面直接讀到）
    await q('create schema if not exists adv');
    await q(`create table if not exists adv.users (
      id serial primary key, acc text not null, acc_l text not null unique, pw text not null, rec text,
      gm boolean not null default false, frozen boolean not null default false,
      fails int not null default 0, lock_until timestamptz, created_at timestamptz not null default now())`);
    await q(`create table if not exists adv.sessions (
      tok text primary key, uid int not null references adv.users(id) on delete cascade,
      created_at timestamptz not null default now(), seen_at timestamptz not null default now())`);
    await q(`create index if not exists sessions_uid_ix on adv.sessions(uid)`);
    await q(`create table if not exists adv.logins (
      id bigserial primary key, uid int not null references adv.users(id) on delete cascade,
      at timestamptz not null default now(), ip text, ua text, how text)`);
    await q(`create index if not exists logins_uid_ix on adv.logins(uid, at desc)`);
    await q(`create table if not exists adv.saves (
      uid int primary key references adv.users(id) on delete cascade, data jsonb not null, ver int not null default 1,
      name text, hero_lv int, power int, updated_at timestamptz not null default now())`);
  })().catch(e => { ready = null; throw e; });
  return ready;
}

// ---------- 規則 ----------
const ACC_RE = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z0-9]{8,16}$/;
const RULE = '需 8～16 碼，只能用英文字母和數字，而且兩種都要有';
const accErr = (acc, pw) => !ACC_RE.test(acc) ? '帳號' + RULE : !ACC_RE.test(pw) ? '密碼' + RULE : '';
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const newRec = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (const b of crypto.randomBytes(12)) c += A[b % A.length]; return c; };
const recFmt = c => c.replace(/(.{4})(?=.)/g, '$1-');
const recNorm = c => String(c || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
const MAXSAVE = 600 * 1024;

// 同一個 IP 一分鐘最多 15 次登入類請求（每個執行個體各自計算）；帳號連續錯 8 次鎖 10 分鐘（存在資料庫）
const tries = new Map();
function limited(ip) { const now = Date.now(), t = (tries.get(ip) || []).filter(x => now - x < 60000); t.push(now); tries.set(ip, t); if (tries.size > 5000) tries.clear(); return t.length > 15; }

async function newSession(uid) { const tok = crypto.randomBytes(24).toString('hex'); await q('insert into adv.sessions(tok, uid) values($1,$2)', [sha(tok), uid]); return tok; }
async function logLogin(uid, ctx, how) {
  await q('insert into adv.logins(uid, ip, ua, how) values($1,$2,$3,$4)', [uid, ctx.ip, ctx.ua.slice(0, 200), how]);
  await q('delete from adv.logins where uid=$1 and id not in (select id from adv.logins where uid=$1 order by at desc limit 20)', [uid]);
}
async function userOf(tok) {
  if (!tok) return null;
  const r = await q('select u.*, s.tok from adv.sessions s join adv.users u on u.id=s.uid where s.tok=$1', [sha(tok)]);
  const u = r.rows[0]; if (!u) return null;
  q('update adv.sessions set seen_at=now() where tok=$1', [u.tok]).catch(() => { });
  return u;
}
const kickOthers = (uid, keepTok) => q('delete from adv.sessions where uid=$1 and tok<>$2', [uid, keepTok ? sha(keepTok) : '']);
async function badTry(u) {
  const f = u.fails + 1;
  await q('update adv.users set fails=$2, lock_until=$3 where id=$1', [u.id, f >= 8 ? 0 : f, f >= 8 ? new Date(Date.now() + 600e3) : u.lock_until]);
}
const locked = u => u.lock_until && new Date(u.lock_until) > new Date();

// ---------- 路由 ----------
class E extends Error { constructor(st, msg, extra) { super(msg); this.st = st; this.extra = extra; } }
const R = {
  'GET /time': async () => ({ now: Date.now() }),
  'POST /register': async (b, ctx) => {
    if (limited(ctx.ip)) throw new E(429, '嘗試太多次，請稍後再試');
    const acc = String(b.acc || '').trim(), pw = String(b.pw || '');
    const er = accErr(acc, pw); if (er) throw new E(400, er);
    if ((await q('select 1 from adv.users where acc_l=$1', [acc.toLowerCase()])).rows.length) throw new E(400, '這個帳號已經有人用了');
    const rec = newRec();
    let uid;
    try { uid = (await q('insert into adv.users(acc, acc_l, pw, rec) values($1,$2,$3,$4) returning id', [acc, acc.toLowerCase(), await bcrypt.hash(pw, 10), await bcrypt.hash(rec, 10)])).rows[0].id; }
    catch (e) { if (e.code === '23505') throw new E(400, '這個帳號已經有人用了'); throw e; }
    await logLogin(uid, ctx, 'register');
    return { token: await newSession(uid), rec: recFmt(rec), acc };
  },
  'POST /login': async (b, ctx) => {
    if (limited(ctx.ip)) throw new E(429, '嘗試太多次，請稍後再試');
    const acc = String(b.acc || '').trim().toLowerCase(), pw = String(b.pw || '');
    const u = (await q('select * from adv.users where acc_l=$1', [acc])).rows[0];
    if (u && locked(u)) throw new E(429, '密碼錯太多次，請 10 分鐘後再試，或用復原碼重設密碼');
    if (!u || !(await bcrypt.compare(pw, u.pw))) { if (u) await badTry(u); throw new E(400, '帳號或密碼錯誤'); }
    if (u.frozen) throw new E(403, '這個帳號已被凍結，請聯絡管理員');
    await q('update adv.users set fails=0, lock_until=null where id=$1', [u.id]);
    await logLogin(u.id, ctx, 'login');
    return { token: await newSession(u.id), acc: u.acc, gm: u.gm };
  },
  'POST /logout': async (b) => { if (b.token) await q('delete from adv.sessions where tok=$1', [sha(String(b.token))]); return { ok: 1 }; },
  'POST /me': async (b, ctx, u) => {
    const s = (await q('select ver, updated_at from adv.saves where uid=$1', [u.id])).rows[0];
    return { acc: u.acc, gm: u.gm, ver: s ? s.ver : 0, at: s ? +new Date(s.updated_at) : 0, now: Date.now() };
  },
  'POST /password': async (b, ctx, u) => {
    if (limited(ctx.ip)) throw new E(429, '嘗試太多次，請稍後再試');
    if (!(await bcrypt.compare(String(b.old || ''), u.pw))) throw new E(400, '舊密碼錯誤');
    const pw = String(b.pw || ''); if (!ACC_RE.test(pw)) throw new E(400, '新密碼' + RULE);
    await q('update adv.users set pw=$2 where id=$1', [u.id, await bcrypt.hash(pw, 10)]);
    await kickOthers(u.id, b.token); return { ok: 1 };
  },
  'POST /reccode': async (b, ctx, u) => {
    if (!(await bcrypt.compare(String(b.pw || ''), u.pw))) throw new E(400, '密碼錯誤');
    const rec = newRec(); await q('update adv.users set rec=$2 where id=$1', [u.id, await bcrypt.hash(rec, 10)]); return { rec: recFmt(rec) };
  },
  'POST /recover': async (b, ctx) => {
    if (limited(ctx.ip)) throw new E(429, '嘗試太多次，請稍後再試');
    const acc = String(b.acc || '').trim().toLowerCase(), code = recNorm(b.code), pw = String(b.pw || '');
    const u = (await q('select * from adv.users where acc_l=$1', [acc])).rows[0];
    if (!u || !u.rec || !(await bcrypt.compare(code, u.rec))) { if (u) await badTry(u); throw new E(400, '帳號或復原碼錯誤'); }
    if (!ACC_RE.test(pw)) throw new E(400, '新密碼' + RULE);
    const rec = newRec();
    await q('update adv.users set pw=$2, rec=$3, fails=0, lock_until=null where id=$1', [u.id, await bcrypt.hash(pw, 10), await bcrypt.hash(rec, 10)]);
    await kickOthers(u.id, null); await logLogin(u.id, ctx, 'recover');
    return { token: await newSession(u.id), rec: recFmt(rec), acc: u.acc };
  },
  'POST /logins': async (b, ctx, u) => ({ list: (await q('select at, ip, how from adv.logins where uid=$1 order by at desc limit 20', [u.id])).rows.map(r => ({ t: +new Date(r.at), ip: r.ip, how: r.how })) }),
  'POST /load': async (b, ctx, u) => {
    const s = (await q('select data, ver, updated_at from adv.saves where uid=$1', [u.id])).rows[0];
    return s ? { data: s.data, ver: s.ver, at: +new Date(s.updated_at) } : { data: null, ver: 0 };
  },
  // 寫入：ver 要跟伺服器現在的版本一樣（第一次是 0）；不一樣就回 409，讓玩家選要用哪一份
  'POST /save': async (b, ctx, u) => {
    const data = b.data; if (!data || typeof data !== 'object' || !data.hero) throw new E(400, '存檔格式不對');
    const raw = JSON.stringify(data); if (raw.length > MAXSAVE) throw new E(413, '存檔太大了');
    const ver = Number(b.ver) || 0, force = !!b.force;
    const meta = [String(data.name || '').slice(0, 20), Math.round(+(data.hero && data.hero.lv) || 0), Math.round(+b.power || 0)];
    let r;
    if (force) r = await q(`insert into adv.saves(uid, data, ver, name, hero_lv, power) values($1,$2,1,$3,$4,$5)
      on conflict (uid) do update set data=$2, ver=adv.saves.ver+1, name=$3, hero_lv=$4, power=$5, updated_at=now() returning ver, updated_at`, [u.id, raw, ...meta]);
    else if (ver === 0) r = await q(`insert into adv.saves(uid, data, ver, name, hero_lv, power) values($1,$2,1,$3,$4,$5) on conflict (uid) do nothing returning ver, updated_at`, [u.id, raw, ...meta]);
    else r = await q(`update adv.saves set data=$2, ver=ver+1, name=$4, hero_lv=$5, power=$6, updated_at=now() where uid=$1 and ver=$3 returning ver, updated_at`, [u.id, raw, ver, ...meta]);
    if (!r.rows.length) {
      const s = (await q('select ver, updated_at, name, hero_lv from adv.saves where uid=$1', [u.id])).rows[0];
      throw new E(409, '雲端有比較新的存檔', s ? { ver: s.ver, at: +new Date(s.updated_at), name: s.name, lv: s.hero_lv } : { ver: 0 });
    }
    return { ver: r.rows[0].ver, at: +new Date(r.rows[0].updated_at) };
  },
};
const NEEDUSER = new Set(['POST /me', 'POST /password', 'POST /reccode', 'POST /logins', 'POST /load', 'POST /save']);

// ---------- 入口 ----------
const ORIGINS = [/^https:\/\/089457857\.github\.io$/, /^http:\/\/localhost(:\d+)?$/, /^http:\/\/127\.0\.0\.1(:\d+)?$/, /^null$/, /^https:\/\/[a-z0-9-]+\.claudeusercontent\.com$/];
function cors(req) {
  const o = req.headers.get('origin') || '';
  return ORIGINS.some(r => r.test(o)) ? { 'access-control-allow-origin': o, 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'origin' } : {};
}
const json = (st, o, h) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });

export default {
  async fetch(req) {
    const h = cors(req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    const url = new URL(req.url), key = req.method + ' ' + url.pathname.replace(/\/+$/, '').replace(/^\/api/, '');
    if (key === 'GET ' || key === 'GET /healthz') return json(200, { ok: 1, app: 'adventure' }, h);
    const fn = R[key]; if (!fn) return json(404, { error: '找不到' }, h);
    const ctx = { ip: (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || '', ua: req.headers.get('user-agent') || '' };
    try {
      await init();
      let b = {};
      if (req.method === 'POST') { const t = await req.text(); if (t.length > MAXSAVE + 4096) throw new E(413, '資料太大了'); try { b = t ? JSON.parse(t) : {}; } catch (e) { throw new E(400, '格式不對'); } }
      let u = null;
      if (NEEDUSER.has(key)) { u = await userOf(String(b.token || '')); if (!u) throw new E(401, '請重新登入'); if (u.frozen) throw new E(403, '這個帳號已被凍結'); }
      return json(200, await fn(b, ctx, u), h);
    } catch (e) {
      if (e instanceof E) return json(e.st, { error: e.message, ...(e.extra || {}) }, h);
      console.error(e); return json(500, { error: '伺服器出錯了，請稍後再試' }, h);
    }
  },
};
