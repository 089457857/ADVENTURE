// 公會（伺服器）測試：建立、申請審核、職位權限、簽到捐獻、公會幣商店、公會頭目、週結算、退出冷卻、會長自動轉讓、解散
import { makeGame } from './game.mjs';
export async function run(call, ok, db) {
const G = makeGame();
async function user(lv, gem) {
  const g = (await call('/guest')).j; const d = G.newState('P' + lv + gem); d.introDone = 1; d.acct = { lv, exp: 0 }; d.cur.gem = gem; d.cur.gold = 100000;
  d.comps.leo = { lv: 30, exp: 0, rank: 6, apt: 0, gear: {} }; d.team = [null, 'hero', null, null, 'leo', null, null, null, null]; d.hero.lv = 30;
  await call('/migrate', { token: g.token, data: d }); const s = await call('/state', { token: g.token }); return { t: g.token, S: s.j.S };
}
const A = await user(25, 1000), Bu = await user(25, 0), C = await user(10, 0), D = await user(30, 600);
let r = await call('/guild/create', { token: C.t, name: '低等' }); ok(r.st === 400 && /Lv20/.test(r.j.error), '等級不夠不能建 ' + r.j.error);
r = await call('/guild/create', { token: Bu.t, name: '沒錢' }); ok(r.st === 400 && /寶石/.test(r.j.error), '寶石不夠');
r = await call('/guild/create', { token: A.t, name: '屁眼騎士團' }); ok(r.st === 200 && r.j.S.cur.gem === 500 && r.j.S.guild && r.j.S.guild.rank === 0, '建立公會扣 500、快照');
r = await call('/guild/create', { token: D.t, name: '屁眼騎士團' }); ok(r.st === 400 && /有人用/.test(r.j.error), '名稱重複');
const gid = r.st === 400 ? (await call('/guild/me', { token: A.t })).j.g.id : 0;
r = await call('/guild/list', { token: Bu.t, q: '騎士' }); ok(r.j.list.length === 1 && r.j.list[0].cnt === 1, '搜尋');
r = await call('/guild/apply', { token: C.t, gid }); ok(r.st === 400, '等級不夠不能申請');
r = await call('/guild/apply', { token: Bu.t, gid }); ok(r.st === 200, 'B 申請');
r = await call('/guild/apply', { token: D.t, gid }); ok(r.st === 200, 'D 申請');
r = await call('/guild/me', { token: A.t }); ok(r.j.apps.length === 2 && r.j.me.rank === 0, '會長看到 2 個申請');
r = await call('/guild/review', { token: Bu.t, uid: r.j.apps[0].uid, ok: 1 }); ok(r.st === 403, '非成員不能審核');
const me0 = (await call('/guild/me', { token: A.t })).j; const bUid = me0.apps[0].uid, dUid = me0.apps[1].uid;
r = await call('/guild/review', { token: A.t, uid: bUid, ok: 1 }); ok(r.st === 200 && r.j.mem.length === 2, '同意 B');
r = await call('/guild/rank', { token: A.t, uid: bUid, rank: 1 }); ok(r.st === 200 && r.j.mem.find(m => m.uid === bUid).rank === 1, '任命 B 副會長');
r = await call('/guild/review', { token: Bu.t, uid: dUid, ok: 1 }); ok(r.st === 200 && r.j.mem.length === 3, '副會長審核 D');
r = await call('/guild/rank', { token: Bu.t, uid: dUid, rank: 1 }); ok(r.st === 403, '副會長不能任命副會長');
r = await call('/guild/rank', { token: Bu.t, uid: dUid, rank: 2 }); ok(r.st === 200, '副會長任命幹部');
r = await call('/guild/kick', { token: D.t, uid: bUid }); ok(r.st === 403, '幹部不能踢人');
r = await call('/guild/kick', { token: Bu.t, uid: (await call('/guild/me', { token: A.t })).j.mem.find(m => m.rank === 0).uid }); ok(r.st === 403, '副會長不能踢會長');
r = await call('/guild/notice', { token: Bu.t, text: '大家好' }); ok(r.st === 200 && r.j.g.notice === '大家好', '副會長改公告');
r = await call('/guild/sign', { token: Bu.t }); ok(r.st === 200 && r.j.S.cur.gc === 30 && r.j.info.g.exp === 10, '簽到 公會幣30 經驗10');
r = await call('/guild/sign', { token: Bu.t }); ok(r.st === 400, '一天一次');
r = await call('/guild/donate', { token: A.t, k: 'gem' }); ok(r.st === 200 && r.j.S.cur.gem === 400 && r.j.S.cur.gc === 100, '捐寶石');
for (let i = 0; i < 2; i++) await call('/guild/donate', { token: A.t, k: 'gold' });
r = await call('/guild/donate', { token: A.t, k: 'gold' }); ok(r.st === 400 && /3 次/.test(r.j.error), '每天 3 次');
r = await call('/guild/me', { token: A.t }); ok(r.j.g.exp === 10 + 100 + 60 && r.j.g.lv === 1, '公會經驗 ' + r.j.g.exp);
// 公會幣商店（快照有公會等級）
r = await call('/act', { token: A.t, acts: [{ aid: 'a1', fn: 'buyGCShop', args: ['stone'] }] }); ok(r.j.res[0].r === '' && r.j.S.cur.gc === 110, '公會幣商店 ' + JSON.stringify(r.j.res[0]));
r = await call('/act', { token: A.t, acts: [{ aid: 'a2', fn: 'buyGCShop', args: ['gsr'] }] }); ok(/Lv5/.test(r.j.res[0].r), '等級不夠的商品 ' + r.j.res[0].r);
// 公會頭目：傷害記到公會
r = await call('/act', { token: A.t, acts: [{ aid: 'b1', fn: 'gbossDone', args: [[]] }] }); const dmg = r.j.res[0].r.dmg; ok(dmg > 0 && r.j.S.gb.n === 1, '頭目傷害 ' + dmg);
r = await call('/guild/me', { token: A.t }); ok(r.j.g.boss === dmg && r.j.mem.find(m => m.rank === 0).dmg === dmg, '記到公會與個人');
// 換週結算：把公會的週改成上週
await db.query(`update adv.guilds set week='2026-12-14', boss_dmg=999999999`);
r = await call('/guild/me', { token: Bu.t }); ok(r.j.g.boss === 0, '換週歸零');
r = await call('/state', { token: Bu.t }); const ml = r.j.S.mail.find(m => m.n === '公會頭目週結算'); ok(ml && ml.g.gc === 600, '週結算寄信 ' + JSON.stringify(ml && ml.g));
// 退出與冷卻
r = await call('/guild/leave', { token: A.t }); ok(r.st === 400 && /轉讓/.test(r.j.error), '會長要先轉讓');
r = await call('/guild/transfer', { token: A.t, uid: dUid }); ok(r.st === 200 && r.j.me.rank === 1 || r.j.me.rank === 3, '轉讓給 D，A 變 ' + r.j.me.rank);
r = await call('/guild/leave', { token: A.t }); ok(r.st === 200 && r.j.S.guild === null, '離開');
r = await call('/guild/apply', { token: A.t, gid }); ok(r.st === 400 && /24 小時/.test(r.j.error), '24 小時冷卻');
// 會長 7 天沒上線自動轉讓
await db.query(`update adv.gmem set seen_at=now() - interval '8 days' where rank=0`);
r = await call('/guild/me', { token: Bu.t }); ok(r.j.me.rank === 0, '會長 7 天沒上線 → 副會長接手');
// 踢人
r = await call('/guild/kick', { token: Bu.t, uid: dUid }); ok(r.st === 200 && r.j.mem.length === 1, '新會長踢人');
r = await call('/act', { token: D.t, acts: [{ aid: 'd1', fn: 'buyGCShop', args: ['stone'] }] }); ok(/加入/.test(r.j.res[0].r), '被踢後快照更新');
// 最後一人離開 → 解散
r = await call('/guild/leave', { token: Bu.t }); ok(r.st === 200, '最後一人離開');
r = await call('/guild/list', { token: Bu.t }); ok(r.j.list.length === 0, '公會解散');
}
