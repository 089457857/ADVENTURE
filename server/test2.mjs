// 伺服器說了算：訪客、綁定、動作、戰鬥重播、防作弊、刪除帳號
import { makeGame } from './game.mjs';
export async function run(call, ok, db) {
  // 訪客
  let r = await call('/guest', {}); ok(r.st === 200 && r.j.token && r.j.guest, 'guest created'); const tg = r.j.token;
  r = await call('/state', { token: tg }); ok(r.st === 200 && r.j.S && r.j.S.introDone === 0 && r.j.S.srv === 1, 'new state on server');
  let S = r.j.S;
  // 新手劇情結束
  r = await call('/act', { token: tg, acts: [{ aid: 'a1', fn: 'introFinish', args: ['阿賴'] }] });
  ok(r.st === 200 && r.j.S.introDone === 1 && r.j.S.comps.mira && r.j.S.name === '阿賴', 'introFinish');
  S = r.j.S; const gem0 = S.cur.gem;
  // 重送同一個動作編號不會做兩次
  r = await call('/act', { token: tg, acts: [{ aid: 'a1', fn: 'introFinish', args: ['別人'] }] }); ok(r.j.res[0].dup && r.j.S.name === '阿賴', 'idempotent aid');
  // 不在白名單的動作
  r = await call('/act', { token: tg, acts: [{ aid: 'a2', fn: 'giveBundle', args: [{ gem: 99999 }] }] }); ok(r.j.res[0].err && r.j.S.cur.gem === gem0, 'non-whitelisted rejected');
  // 手機跟伺服器跑同一份規則：本地預測 = 伺服器結果
  const g = makeGame(); g.setS(JSON.parse(JSON.stringify(r.j.S)));
  g.housekeep(); const loc = g.FN.battleDone(0, 1, [[50, 'g', 'heal']]);
  r = await call('/act', { token: tg, acts: [{ aid: 'b1', fn: 'battleDone', args: [0, 1, [[50, 'g', 'heal']]] }] });
  const sv = r.j.S, ls = g.getS();
  ok(r.j.res[0].r && r.j.res[0].r.win === loc.win, 'battle result same as local prediction (win=' + loc.win + ')');
  ok(sv.cur.gold === ls.cur.gold && sv.hero.exp === ls.hero.exp && sv.rs === ls.rs && JSON.stringify(sv.prog) === JSON.stringify(ls.prog), 'server state == local state after battle');
  // 還沒開的關卡
  r = await call('/act', { token: tg, acts: [{ aid: 'b2', fn: 'battleDone', args: [5, 10, []] }] }); ok(r.j.res[0].r && r.j.res[0].r.err, 'locked stage rejected');
  // 抽卡：伺服器決定（保密亂數），扣寶石
  await db.query(`update adv.saves set data = jsonb_set(data, '{cur,gem}', '1000') where uid=(select id from adv.users where acc_l=(select acc_l from adv.users where guest order by id desc limit 1))`);
  r = await call('/act', { token: tg, acts: [{ aid: 'p1', fn: 'pull', args: ['gem', 1] }] });
  ok(r.st === 200 && r.j.S.cur.gem < 1000, 'secret pull spends gems (' + r.j.S.cur.gem + ')');
  // 偏好：隊伍只能放自己有的角色
  const t9 = ['hero', 'mira', null, null, null, null, null, null, null];
  r = await call('/act', { token: tg, acts: [{ aid: 'f1', fn: 'setPrefs', args: [{ team: t9, hsub: 'dex' }] }] }); ok(r.j.S.team.join() === t9.join() && r.j.S.hsub === 'dex', 'prefs team ok');
  r = await call('/act', { token: tg, acts: [{ aid: 'f2', fn: 'setPrefs', args: [{ team: ['hero', 'redmane', null, null, null, null, null, null, null] }] }] }); ok(r.j.S.team.join() === t9.join(), 'prefs reject unowned');
  // 舊的整份上傳被擋
  r = await call('/save', { token: tg, data: { name: 'x', hero: { lv: 99 }, cur: { gem: 99999 } }, ver: 0, force: 1 }); ok(r.st === 409 && r.j.srv, 'legacy upload blocked for srv save');
  // 綁定 → 送寶石（下次 /state 或 /act 套用）
  r = await call('/bind', { token: tg, acc: 'bind12345', pw: 'pass1234' }); ok(r.st === 200 && r.j.rec && r.j.gem === 300, 'bind');
  r = await call('/bind', { token: tg, acc: 'bind12346', pw: 'pass1234' }); ok(r.st === 400, 'bind twice blocked');
  const before = (await call('/state', { token: tg })).j; ok(before.grants.some(x => x.kind === 'bind') && before.S.bound === 1, 'bind gems applied (' + before.S.cur.gem + ')');
  r = await call('/login', { acc: 'bind12345', pw: 'pass1234' }); ok(r.st === 200 && !r.j.guest, 'login bound account'); const tb = r.j.token;
  r = await call('/state', { token: tg }); ok(r.st === 401, 'guest token kicked by login');
  // 舊存檔搬家（手機裡的進度）
  r = await call('/register', { acc: 'mig12345', pw: 'pass1234' }); const tm = r.j.token;
  const old = makeGame(); const od = old.newState('舊玩家'); od.introDone = 1; delete od.sd; delete od.rs; od.cur.gem = 200000;
  r = await call('/migrate', { token: tm, data: od }); ok(r.st === 200, 'migrate local save');
  r = await call('/state', { token: tm }); ok(r.j.S.name === '舊玩家' && r.j.S.sd != null && r.j.S.srv === 1, 'migrated state has seeds');
  const fl = (await db.query("select flags from adv.saves s join adv.users u on u.id=s.uid where u.acc_l='mig12345'")).rows[0].flags; ok(/寶石/.test(fl || ''), 'scan flags suspicious gems: ' + fl);
  r = await call('/migrate', { token: tm, data: od }); ok(r.st === 409, 'migrate only once');
  // GM 發寶石 → /act 時套用
  await db.query("update adv.users set gm=true where acc_l='bind12345'");
  r = await call('/gm/grant', { token: tb, acc: 'mig12345', kind: 'gem', data: { n: 50 } }); ok(r.st === 200, 'gm grant');
  const g0 = (await call('/state', { token: tm })).j; ok(g0.grants.length === 1 && g0.S.cur.gem === 200000 && g0.S.mail.some(m => m.g && m.g.gem === 50), 'grant goes to mailbox on state');
  // GM 改自己的存檔：非 GM 不行、GM 可以
  r = await call('/state', { token: tm }); const md = r.j.S; md.cur.gem = 777777;
  r = await call('/act', { token: tm, acts: [{ aid: 'gm1', fn: 'gmPut', args: [md] }] }); ok(r.j.res[0].r === 'GM 才能用' && r.j.S.cur.gem !== 777777, 'gmPut rejected for non-GM');
  r = await call('/state', { token: tb }); const gd = r.j.S; gd.cur.gem = 888888; gd.hero.lv = 50;
  r = await call('/act', { token: tb, acts: [{ aid: 'gm2', fn: 'gmPut', args: [gd] }] }); ok(r.j.S.cur.gem === 888888 && r.j.S.hero.lv === 50, 'gmPut ok for GM');
  // 刪除帳號（7 天冷靜期）
  r = await call('/delete', { token: tm, pw: 'pass1234', confirm: '刪' }); ok(r.st === 400, 'delete needs confirm word');
  r = await call('/delete', { token: tm, pw: 'pass1234', confirm: '刪除' }); ok(r.st === 200 && r.j.delAt > Date.now() + 6 * 864e5, 'delete scheduled');
  r = await call('/login', { acc: 'mig12345', pw: 'pass1234' }); ok(r.st === 200 && r.j.delAt > 0, 'login shows pending delete'); const td = r.j.token;
  r = await call('/state', { token: td }); ok(r.st === 410, 'blocked while deleting');
  r = await call('/undelete', { token: td }); ok(r.st === 200, 'undelete');
  r = await call('/state', { token: td }); ok(r.st === 200, 'usable after undelete');
  await db.query("update adv.users set del_at=now() - interval '1 day' where acc_l='mig12345'");
  await db.query("delete from adv.users where del_at is not null and del_at < now()");
  r = await call('/login', { acc: 'mig12345', pw: 'pass1234' }); ok(r.st === 400, 'deleted after cooling-off');
}
