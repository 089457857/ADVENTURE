// 冒險這件小事 — 帳號與雲端存檔伺服器（Neon Functions）
// 帳號規則照屁眼王國：帳號、密碼都是 8～16 碼，英文字母和數字都要有；註冊給復原碼；改密碼踢掉其他裝置；登入紀錄
// 存檔用版本號：上傳時要帶目前的版本號，跟伺服器一樣才寫入（避免兩台裝置互相蓋掉）
import pg from 'pg';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { makeGame } from './game.mjs';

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
    // GM 發給玩家的東西：玩家下次上線自動領取（不直接改玩家存檔，才不會跟玩家正在玩的進度互相蓋掉）
    await q(`create table if not exists adv.grants (
      id bigserial primary key, uid int not null references adv.users(id) on delete cascade,
      kind text not null, data jsonb not null default '{}', note text, by_uid int, at timestamptz not null default now(), claimed_at timestamptz)`);
    await q(`create index if not exists grants_uid_ix on adv.grants(uid) where claimed_at is null`);
    await q(`create table if not exists adv.saves (
      uid int primary key references adv.users(id) on delete cascade, data jsonb not null, ver int not null default 1,
      name text, hero_lv int, power int, updated_at timestamptz not null default now())`);
    await q(`alter table adv.users add column if not exists guest boolean not null default false`);
    await q(`alter table adv.users add column if not exists del_at timestamptz`);
    await q(`alter table adv.saves add column if not exists srv boolean not null default false`);
    await q(`alter table adv.saves add column if not exists flags text`);
    await q(`create table if not exists adv.acts (
      uid int not null references adv.users(id) on delete cascade, aid text not null, res jsonb, at timestamptz not null default now(), primary key (uid, aid))`);
    // 冷靜期過了的帳號真的刪掉
    await q(`delete from adv.users where del_at is not null and del_at < now()`);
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

// ---------- 遊戲規則：跟手機同一份程式 ----------
const G0 = makeGame();   // 只拿來讀清單；每個請求自己 new 一份（同時有多個請求時才不會互相干擾）
const SAFE = new Set([...G0.ACTS, ...G0.SECRET]);
const clone = o => JSON.parse(JSON.stringify(o));
const BIND_GEM = 300;   // 綁定帳號送的寶石（暫定）
// 舊存檔第一次交給伺服器時：掃一次明顯不合理的數字，有問題記下來給 GM 看（不擋）
function scanSave(d) {
  const f = [];
  if ((d.cur && d.cur.gem) > 100000) f.push('寶石超過 10 萬');
  if ((d.cur && d.cur.gold) > 50000000) f.push('金幣超過 5 千萬');
  if ((d.hero && d.hero.lv) > 100) f.push('主角等級超過 100');
  for (const id in (d.comps || {})) if ((d.comps[id].lv || 0) > 100) { f.push('夥伴等級超過 100'); break; }
  return f.join('、');
}
// 讀出存檔（加鎖），沒有就在伺服器上建一個新的
async function lockSave(c, u) {
  let s = (await c.query('select data, ver, srv from adv.saves where uid=$1 for update', [u.id])).rows[0];
  if (!s) {
    const d = G0.newState('你'); d.introDone = 0; d.srv = 1;
    await c.query('insert into adv.saves(uid, data, ver, srv) values($1,$2,1,true) on conflict (uid) do nothing', [u.id, JSON.stringify(d)]);
    s = (await c.query('select data, ver, srv from adv.saves where uid=$1 for update', [u.id])).rows[0];
  }
  return s;
}
async function writeSave(c, u, d, ver) {
  const raw = JSON.stringify(d); if (raw.length > MAXSAVE) throw new E(413, '存檔太大了');
  await c.query('update adv.saves set data=$2, ver=$3, srv=true, name=$4, hero_lv=$5, updated_at=now() where uid=$1', [u.id, raw, ver, String(d.name || '').slice(0, 20), Math.round(+(d.hero && d.hero.lv) || 0)]);
}
// 套用 GM 發的東西
async function applyGrants(G, c, u, out) {
  const gs = (await c.query('update adv.grants set claimed_at=now() where uid=$1 and claimed_at is null returning id, kind, data, note, at', [u.id])).rows;
  for (const g of gs) out.push({ kind: g.kind, data: g.data, note: g.note, extra: gApply(G, g.kind, g.data) });
}
const gApply = (G, k, d) => { try { return G.applyGrant(k, d) || ''; } catch (e) { return ''; } };
async function tx(fn) { const c = await pool.connect(); try { await c.query('begin'); const r = await fn(c); await c.query('commit'); return r; } catch (e) { await c.query('rollback').catch(() => { }); throw e; } finally { c.release(); } }
const randU32 = () => crypto.randomBytes(4).readUInt32LE(0);
const secretRng = () => crypto.randomBytes(4).readUInt32LE(0) / 4294967296;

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
    const token = await newSession(u.id); await kickOthers(u.id, token);   // 同一個帳號同時只能一支手機
    return { token, acc: u.acc, gm: u.gm, guest: u.guest, delAt: u.del_at ? +new Date(u.del_at) : 0 };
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
    return { token: await newSession(u.id), rec: recFmt(rec), acc: u.acc, delAt: u.del_at ? +new Date(u.del_at) : 0 };
  },
  // ---------- 訪客：打開遊戲自動建立 ----------
  'POST /guest': async (b, ctx) => {
    if (limited(ctx.ip)) throw new E(429, '嘗試太多次，請稍後再試');
    const acc = 'g' + crypto.randomBytes(6).toString('hex');
    const uid = (await q('insert into adv.users(acc, acc_l, pw, guest) values($1,$1,$2,true) returning id', [acc, await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 6)])).rows[0].id;
    await logLogin(uid, ctx, 'guest');
    return { token: await newSession(uid), acc, guest: true };
  },
  // 訪客綁定成正式帳號（設定帳號密碼），送寶石
  'POST /bind': async (b, ctx, u) => {
    if (!u.guest) throw new E(400, '已經是正式帳號了');
    const acc = String(b.acc || '').trim(), pw = String(b.pw || ''); const er = accErr(acc, pw); if (er) throw new E(400, er);
    const rec = newRec();
    try { await q('update adv.users set acc=$2, acc_l=$3, pw=$4, rec=$5, guest=false where id=$1', [u.id, acc, acc.toLowerCase(), await bcrypt.hash(pw, 10), await bcrypt.hash(rec, 10)]); }
    catch (e) { if (e.code === '23505') throw new E(400, '這個帳號已經有人用了'); throw e; }
    await q(`insert into adv.grants(uid, kind, data, note) values($1,'bind',$2,'綁定帳號福利')`, [u.id, JSON.stringify({ n: BIND_GEM })]);
    await logLogin(u.id, ctx, 'bind');
    return { acc, rec: recFmt(rec), gem: BIND_GEM };
  },
  // 刪除帳號：7 天冷靜期（期間登入可以取消）
  'POST /delete': async (b, ctx, u) => {
    if (!u.guest && !(await bcrypt.compare(String(b.pw || ''), u.pw))) throw new E(400, '密碼錯誤');
    if (String(b.confirm || '') !== '刪除') throw new E(400, '請輸入「刪除」確認');
    const at = new Date(Date.now() + 7 * 864e5);
    await q('update adv.users set del_at=$2 where id=$1', [u.id, at]); await q('delete from adv.sessions where uid=$1', [u.id]);
    return { delAt: +at };
  },
  'POST /undelete': async (b, ctx, u) => { await q('update adv.users set del_at=null where id=$1', [u.id]); return { ok: 1 }; },
  // ---------- 遊戲狀態：伺服器說了算 ----------
  'POST /state': async (b, ctx, u) => tx(async c => {
    const G = makeGame();
    const s = await lockSave(c, u), d = s.data; const grants = [];
    G.setS(d); G.setGm(u.gm ? (d.gm || {}) : null);
    if (!s.srv) { G.fixSave(); const f = scanSave(d); if (f) await c.query('update adv.saves set flags=$2 where uid=$1', [u.id, f]); }
    if (d.introDone) { G.housekeep(); await applyGrants(G, c, u, grants); }
    const ver = s.ver + 1; await writeSave(c, u, G.getS(), ver);
    return { S: G.getS(), ver, now: Date.now(), grants, acc: u.acc, guest: u.guest, gm: u.gm };
  }),
  // 手機還沒登入時玩的進度（只在這台手機上）：第一次交給伺服器時用（伺服器上還沒有進度才行）
  'POST /migrate': async (b, ctx, u) => tx(async c => {
    const G = makeGame();
    const d = b.data; if (!d || typeof d !== 'object' || !d.hero) throw new E(400, '存檔格式不對');
    const s = (await c.query('select data, ver from adv.saves where uid=$1 for update', [u.id])).rows[0];
    if (s && s.data && s.data.introDone) throw new E(409, '伺服器上已經有進度了');
    G.setS(d); G.fixSave(); const f = scanSave(d);
    const raw = JSON.stringify(G.getS()); if (raw.length > MAXSAVE) throw new E(413, '存檔太大了');
    await c.query(`insert into adv.saves(uid, data, ver, srv, flags, name, hero_lv) values($1,$2,1,true,$3,$4,$5) on conflict (uid) do update set data=$2, ver=adv.saves.ver+1, srv=true, flags=$3, name=$4, hero_lv=$5, updated_at=now()`,
      [u.id, raw, f || null, String(d.name || '').slice(0, 20), Math.round(+(d.hero && d.hero.lv) || 0)]);
    return { ok: 1 };
  }),
  // 動作：手機送「我要做什麼」，伺服器用同一份規則算，結果以伺服器為準。aid 是動作編號，重送也不會做兩次
  'POST /act': async (b, ctx, u) => tx(async c => {
    const G = makeGame();
    const acts = Array.isArray(b.acts) ? b.acts.slice(0, 50) : []; if (!acts.length) throw new E(400, '沒有動作');
    const s = await lockSave(c, u), d = s.data; const grants = [], res = [];
    G.setS(d); G.setGm(u.gm ? (d.gm || {}) : null);
    if (!s.srv) G.fixSave();
    for (const a of acts) {
      const aid = String(a.aid || '').slice(0, 40), fn = String(a.fn || ''), args = Array.isArray(a.args) ? a.args.slice(0, 8) : [];
      if (!aid) { res.push({ aid, err: '缺動作編號' }); continue; }
      const old = (await c.query('select res from adv.acts where uid=$1 and aid=$2', [u.id, aid])).rows[0];
      if (old) { res.push({ aid, r: old.res, dup: 1 }); continue; }
      let out;
      if (!SAFE.has(fn)) out = { err: '不支援的動作' };
      else {
        try {
          if (G.getS().introDone) G.housekeep();
          if (G.SECRET.includes(fn)) G.setRng(secretRng);
          out = { r: G.FN[fn](...args) };
        } catch (e) { console.error('act', fn, e); out = { err: '動作失敗' }; }
        finally { G.setRng(null); }
      }
      if (out.r === undefined) out.r = null;
      res.push({ aid, ...out });
      await c.query('insert into adv.acts(uid, aid, res) values($1,$2,$3) on conflict do nothing', [u.id, aid, JSON.stringify(out.r === null ? null : out.r)]);
    }
    if (G.getS().introDone) await applyGrants(G, c, u, grants);
    await c.query('delete from adv.acts where uid=$1 and at < now() - interval \'3 days\'', [u.id]);
    const ver = s.ver + 1; await writeSave(c, u, G.getS(), ver);
    return { S: G.getS(), ver, res, grants, now: Date.now() };
  }),
  // ---------- 玩家：領取 GM 發的東西 ----------
  'POST /claim': async (b, ctx, u) => ({ list: (await q('update adv.grants set claimed_at=now() where uid=$1 and claimed_at is null returning id, kind, data, note, at', [u.id])).rows.map(r => ({ id: +r.id, kind: r.kind, data: r.data, note: r.note, t: +new Date(r.at) })) }),
  // ---------- GM ----------
  'POST /gm/find': async (b, ctx, u) => {
    const acc = String(b.acc || '').trim().toLowerCase();
    const t = (await q(`select u.id, u.acc, u.gm, u.frozen, u.created_at, s.name, s.hero_lv, s.power, s.updated_at, (s.data->'cur'->>'gem')::int as gem,
      (select max(at) from adv.logins l where l.uid=u.id) as last_login from adv.users u left join adv.saves s on s.uid=u.id where u.acc_l=$1`, [acc])).rows[0];
    if (!t) throw new E(404, '找不到這個帳號');
    const gs = (await q('select kind, data, note, at, claimed_at from adv.grants where uid=$1 order by at desc limit 20', [t.id])).rows;
    return { acc: t.acc, gm: t.gm, frozen: t.frozen, created: +new Date(t.created_at), name: t.name, lv: t.hero_lv, power: t.power, gem: t.gem, saved: t.updated_at ? +new Date(t.updated_at) : 0, last: t.last_login ? +new Date(t.last_login) : 0,
      grants: gs.map(g => ({ kind: g.kind, data: g.data, note: g.note, t: +new Date(g.at), claimed: g.claimed_at ? +new Date(g.claimed_at) : 0 })) };
  },
  'POST /gm/grant': async (b, ctx, u) => {
    const acc = String(b.acc || '').trim().toLowerCase(), kind = String(b.kind || ''), data = b.data && typeof b.data === 'object' ? b.data : {};
    if (!GRANTK.has(kind)) throw new E(400, '不支援的項目');
    if (kind === 'gem' && !(Number.isInteger(data.n) && data.n > 0 && data.n <= 100000)) throw new E(400, '寶石數量要是 1～100,000');
    const t = (await q('select id from adv.users where acc_l=$1', [acc])).rows[0]; if (!t) throw new E(404, '找不到這個帳號');
    await q('insert into adv.grants(uid, kind, data, note, by_uid) values($1,$2,$3,$4,$5)', [t.id, kind, JSON.stringify(data), String(b.note || '').slice(0, 60), u.id]);
    return { ok: 1 };
  },
  'POST /gm/freeze': async (b, ctx, u) => {
    const acc = String(b.acc || '').trim().toLowerCase(), on = !!b.on;
    const t = (await q('update adv.users set frozen=$2 where acc_l=$1 and not gm returning id', [acc, on])).rows[0]; if (!t) throw new E(404, '找不到這個帳號（GM 不能被凍結）');
    if (on) await q('delete from adv.sessions where uid=$1', [t.id]);
    return { ok: 1 };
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
    const cur = (await q('select srv from adv.saves where uid=$1', [u.id])).rows[0];
    if (cur && cur.srv) throw new E(409, '遊戲已經更新，請重新整理頁面', { srv: 1 });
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
const NEEDUSER = new Set(['POST /bind', 'POST /delete', 'POST /undelete', 'POST /state', 'POST /migrate', 'POST /act', 'POST /me', 'POST /password', 'POST /reccode', 'POST /logins', 'POST /load', 'POST /save', 'POST /claim', 'POST /gm/find', 'POST /gm/grant', 'POST /gm/freeze']);
const NEEDGM = new Set(['POST /gm/find', 'POST /gm/grant', 'POST /gm/freeze']);
// GM 能發的東西：寶石、儲值方案（照首購雙倍規則）、月卡、通行證進階線、新手禮包
const GRANTK = new Set(['gem', 'topup', 'mcard', 'passprem', 'newbie']);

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
      if (NEEDUSER.has(key)) { u = await userOf(String(b.token || '')); if (!u) throw new E(401, '請重新登入'); if (u.frozen) throw new E(403, '這個帳號已被凍結'); if (u.del_at && key !== 'POST /undelete') throw new E(410, '這個帳號正在刪除中', { delAt: +new Date(u.del_at) }); if (NEEDGM.has(key) && !u.gm) throw new E(403, '沒有 GM 權限'); }
      return json(200, await fn(b, ctx, u), h);
    } catch (e) {
      if (e instanceof E) return json(e.st, { error: e.message, ...(e.extra || {}) }, h);
      console.error(e); return json(500, { error: '伺服器出錯了，請稍後再試' }, h);
    }
  },
};
