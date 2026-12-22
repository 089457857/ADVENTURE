#!/bin/sh
# 把遊戲規則（data/core/shop/battle）包成伺服器用的 game.mjs：伺服器跟手機跑同一份規則
cd /home/claude/advgame
OUT=/home/claude/ADVENTURE/server/game.mjs
{
echo '// 自動產生：遊戲規則（跟手機同一份），不要手動改。產生方式：advgame/tools/mkgame.sh'
echo 'export function makeGame() {'
echo 'const localStorage = { getItem: () => null, setItem() {}, removeItem() {} };'
echo 'const CLOUD = { off: 0 };'
echo 'let GMX = null;'
cat src/data.js src/core.js src/shop.js src/battle.js src/act.js
echo 'const gmFlag = k => !!(GMX && S && S.gm && S.gm[k]);'
echo 'const FN = {}; for (const n of [...ACTS, ...SECRET]) FN[n] = eval(n);
return { getS: () => S, setS: v => { S = v; }, setGm: v => { GMX = v; }, setRng: f => { RNGF = f; }, getB: () => B, simBattle, newState, housekeep, fixSave, applyGrant, FN, ACTS, SECRET };'
echo '}'
} > $OUT
echo "game.mjs $(wc -c < $OUT) bytes"
