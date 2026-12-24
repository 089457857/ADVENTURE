// 自動產生：遊戲規則（跟手機同一份），不要手動改。產生方式：advgame/tools/mkgame.sh
export function makeGame() {
const localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const CLOUD = { off: 0 };
let GMX = null;
// 冒險這件小事 — 遊戲資料
const JOBS = {
  adv:  { n: '冒險家', row: 'front', atk: 'p', base: { hp: 120, pa: 14, ma: 10, pd: 8, md: 8, spd: 100, agi: 10, hit: 95 } },
  kni:  { n: '騎士', row: 'front', atk: 'p', base: { hp: 165, pa: 12, ma: 4, pd: 14, md: 8, spd: 82, agi: 5, hit: 90 } },
  war:  { n: '戰士', row: 'front', atk: 'p', base: { hp: 135, pa: 17, ma: 4, pd: 9, md: 6, spd: 95, agi: 8, hit: 92 } },
  rog:  { n: '盜賊', row: 'front', atk: 'p', base: { hp: 100, pa: 16, ma: 4, pd: 6, md: 6, spd: 125, agi: 20, hit: 98 } },
  arc:  { n: '弓手', row: 'back', atk: 'p', base: { hp: 95, pa: 17, ma: 4, pd: 5, md: 6, spd: 105, agi: 12, hit: 105 } },
  mag:  { n: '法師', row: 'back', atk: 'm', base: { hp: 85, pa: 4, ma: 20, pd: 4, md: 12, spd: 100, agi: 8, hit: 95 } },
  sag:  { n: '賢者', row: 'back', atk: 'm', base: { hp: 95, pa: 4, ma: 15, pd: 6, md: 12, spd: 100, agi: 8, hit: 95 } },
};
const JOBKEYS = ['kni', 'war', 'rog', 'arc', 'mag', 'sag'];
// 主角轉職名稱：選職業(15)、一轉(30)、二轉(45)、三轉(60)、四轉(75)；覺醒(90) 加「覺醒・」
const JOBTIER = {
  kni: ['騎士', '重裝騎士', '聖騎士', '聖殿守護者', '不滅聖盾'],
  war: ['戰士', '狂戰士', '劍豪', '戰神', '天下無雙'],
  rog: ['盜賊', '刺客', '暗影行者', '夜之主宰', '虛無之刃'],
  arc: ['弓手', '獵人', '神射手', '風暴射手', '星辰狙擊手'],
  mag: ['法師', '魔導士', '大魔導師', '元素主宰', '天災魔導'],
  sag: ['賢者', '祭司', '大賢者', '聖者', '天啟之聲'],
};
const STATN = { hp: '血量', pa: '物攻', ma: '魔攻', pd: '物防', md: '魔防', spd: '速度', agi: '敏捷', hit: '命中' };
const STATK = ['hp', 'pa', 'ma', 'pd', 'md', 'spd', 'agi', 'hit'];
const RAR = { R: { n: 'R', g: 1.0 }, SR: { n: 'SR', g: 1.15 }, SSR: { n: 'SSR', g: 1.3 } };

// 階級：21 階，F1～S3
const TIERS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
const RANKN = []; TIERS.forEach(t => [1, 2, 3].forEach(n => RANKN.push(t + n)));
const capOfRank = i => i >= 19 ? REGIONS.length * 15 : 5 * (i + 1);   // 每一階的等級上限（最後一階＝最高等級）
// 升到下一階需要的碎片（index = 目前階級）
// 升階碎片需求（2026-12 砍半：原本一個角色升滿要 1036 個，太難拿）
const RANKSHARD = [0, 0, 0, 4, 4, 15, 8, 8, 25, 12, 12, 45, 20, 20, 75, 30, 30, 110, 50, 50, 0];
const rankGold = i => Math.round(150 * Math.pow(i + 1, 1.7) / 10) * 10;

// 夥伴：id, 名字, 稀有度, 職業, 個性, 特色說明, 特性代碼, 大招(SSR), 台詞, task=任務夥伴
const COMP = [
  ['leo', '雷歐納德', 'SSR', 'kni', '騎士團長，極度正經，但嚴重路痴', '大招「不動要塞」：替全隊承受傷害 4 秒', null, 'fortress', '「全員退後！……呃，這裡是哪裡？」'],
  ['bryn', '布琳希爾', 'SSR', 'kni', '開戰前跟敵人講道理，常講到對方睡著', '大招「聖盾審判」：5 秒內反彈受到的傷害', null, 'reflect', '「聽我說，暴力不能解決問題……所以我先揍你。」'],
  ['grey', '葛雷', 'SR', 'kni', '退休老騎士，每回合抱怨腰痛', '血量越低，防禦越高', 'lowHpDef', null, '「哎喲……我的腰……」'],
  ['sophia', '蘇菲亞', 'SR', 'kni', '貴族千金，鎧甲比命重要', '開場給自己加護盾', 'startShield', null, '「不准碰我的鎧甲！很貴的！」'],
  ['can', '空罐', 'SR', 'kni', '會說話的空盔甲，裡面沒人', '免疫中毒和燃燒', 'immuneDot', null, '「我也不知道我為什麼會動。」'],
  ['barton', '巴頓', 'R', 'kni', '鄉下守門員，憨厚老實', '常常吸引敵人攻擊自己', 'taunt', null, '「沖著我來吧！……不要太大力。」', 1],
  ['david', '大衛', 'R', 'kni', '業務員轉職，一直向敵人推銷保險', '被打時有機率讓敵人發呆', 'stunOnHit', null, '「要不要考慮一下我們的意外險？」'],
  ['dull', '阿呆', 'R', 'kni', '常常被自己的大盾壓住', '物防很高，速度最慢', 'tankSlow', null, '「盾……好重……」'],
  ['redmane', '赤鬃', 'SSR', 'war', '獸人族長，講話一律用吼的', '大招「怒吼戰斧」：重擊敵方前排並降低防禦', null, 'frontSmash', '「吼啊啊啊——！！」'],
  ['elena', '艾蕾娜', 'SSR', 'war', '雙劍女劍士，常常砍錯人', '大招「千刃斬」：對單一敵人連砍 6 次', null, 'multi', '「路見不平！……咦，砍錯了？」'],
  ['bobo', '波波', 'SR', 'war', '堅持赤手空拳的拳擊手', '攻擊有機率連打兩次', 'doubleHit', null, '「武器？那是給弱者用的！」'],
  ['baker', '貝克', 'SR', 'war', '老酒鬼，越醉越強', '命中低，但傷害很高', 'drunk', null, '「嗝……我沒醉……嗝」'],
  ['mord', '莫德', 'SR', 'war', '貴族決鬥家，攻擊前一定先鞠躬', '速度高，常常先出手', 'fast', null, '「請多指教。」（鞠躬）'],
  ['strong', '阿強', 'R', 'war', '村裡的打鐵學徒，熱血單純', '攻擊穩定', 'steady', null, '「打鐵要趁熱，打怪也是！」', 1],
  ['mike', '麥克', 'R', 'war', '健身教練，叫隊友做伏地挺身', '越打物攻越高', 'selfAtkUp', null, '「再一下！再一下就好！」'],
  ['wang', '老王', 'R', 'war', '拿鋤頭上戰場的農夫', '打野獸傷害提高', 'beastBonus', null, '「又來偷吃我的菜！」'],
  ['no2', '二號', 'R', 'war', '沒人記得名字的傭兵', '戰鬥後金幣增加', 'goldBonus', null, '「我叫……算了，付錢就好。」'],
  ['night', '夜影', 'SSR', 'rog', '傳說怪盜，一定留下名片，名片比偷的東西還貴', '大招「影縫」：攻擊敵方後排全體', null, 'backAll', '「名片放這了，不用找。」'],
  ['lilith', '莉莉絲', 'SSR', 'rog', '外表像小女孩的 300 歲刺客，最討厭被叫小妹妹', '大招「斷罪」：對血量最低的敵人造成巨大傷害', null, 'execute', '「再叫一次小妹妹試試看。」'],
  ['ling', '泠', 'SSR', 'rog', '???', '大招「鬼刃・六連」：六刀依序砍不同的敵人並附上鬼火。被打倒時回滿血、召喚鬼神，之後大招變成「鬼王降臨・滅卻」', null, 'ghost6', '???', 1],   // 代號 0；個性、台詞、小技能、取得方式都還沒定（先用 ???，task=1 不進抽卡池）
  ['fox', '狐狸', 'SR', 'rog', '情報販子，問名字也要收錢', '攻擊會消除敵人的增益效果', 'dispel', null, '「這個情報，一千金幣。」'],
  ['mouth', '碎嘴', 'SR', 'rog', '毒藥師，邊下毒邊碎念配方', '攻擊附帶中毒', 'poison', null, '「毒芹三錢、蛇牙一顆、再加一點點……」'],
  ['twins', '左左右右', 'SR', 'rog', '雙胞胎小偷，打架時還在互相吵架', '每次攻擊打兩下，單下傷害較低', 'twin', null, '「是我先的！」「明明是我！」'],
  ['rat', '老鼠', 'R', 'rog', '下水道長大，看到發亮的東西就走不動', '戰鬥後掉寶率提高', 'dropBonus', null, '「亮亮的……是我的了！」'],
  ['afei', '阿飛', 'R', 'rog', '自稱飛簷走壁，其實有懼高症', '迴避率高', 'dodgy', null, '「我、我只是不想爬太高而已。」'],
  ['knife', '小刀', 'R', 'rog', '廚師轉職的刺客，刀工一流', '對中毒或燃燒的敵人傷害提高', 'dotBonus', null, '「切絲還是切片？」'],
  ['sylvie', '希爾薇', 'SSR', 'arc', '精靈神射手，深度近視卻不戴眼鏡', '大招「流星箭雨」：攻擊敵方全體', null, 'arrowRain', '「目標在……那團模糊的東西！」'],
  ['hawk', '霍克', 'SSR', 'arc', '獨眼賞金獵人，每句話不超過三個字', '大招「致命一擊」：必定爆擊，無視防禦', null, 'snipe', '「再見。」'],
  ['gugu', '咕咕', 'SR', 'arc', '靠一隻鴿子幫忙瞄準，鴿子比他聰明', '命中很高', 'accurate', null, '「鴿子說往左一點。」'],
  ['jack', '傑克', 'SR', 'arc', '獵戶，看到獵物就流口水', '打野獸傷害提高', 'beastBonus', null, '「今晚加菜！」'],
  ['vivian', '薇薇安', 'SR', 'arc', '弩手，裝填超慢但一發入魂', '攻擊比較慢，但傷害三倍', 'heavyShot', null, '「等我一下……好了，一發入魂。」'],
  ['lily', '小莉', 'R', 'arc', '村裡獵人的女兒，很努力', '攻擊穩定', 'steady', null, '「爸爸，我會證明給你看！」', 1],
  ['wood', '阿木', 'R', 'arc', '伐木工，手上只有彈弓', '有機率擊暈敵人', 'stunChance', null, '「彈弓也是弓啦。」'],
  ['fatty', '胖哥', 'R', 'arc', '射箭前一定要先吃點東西', '血量比一般弓手高', 'chubby', null, '「等等，我先吃完這口。」'],
  ['laura', '蘿拉', 'R', 'arc', '射箭社社長，社員只有她一個', '速度高', 'fast', null, '「歡迎入社！……有人嗎？」'],
  ['augus', '奧古斯丁', 'SSR', 'mag', '活了五百年的大魔導師，記憶只剩五分鐘', '大招「隕石術」：重擊敵方全體', null, 'meteor', '「我剛剛說到哪？算了，隕石！」'],
  ['karen', '卡蓮', 'SSR', 'mag', '冷酷的冰之魔女，其實超怕冷', '大招「絕對零度」：冰凍敵方全體', null, 'freezeAll', '「……好冷。誰幫我拿件外套。」'],
  ['bibi', '嗶嗶', 'SR', 'mag', '實驗失敗變成青蛙，堅持自己不是青蛙', '每次施放隨機法術', 'randomSpell', null, '「我不是青蛙！呱。」'],
  ['fireguy', '火球哥', 'SR', 'mag', '只會火球術，但練到極致', '單體高傷害，附帶燃燒', 'burn', null, '「火球！火球！還是火球！」'],
  ['nova', '諾娃', 'SR', 'mag', '學院優等生，考試第一，實戰零分', '魔攻很高，血量極低', 'glass', null, '「課本上不是這樣寫的！」'],
  ['erin', '艾琳', 'R', 'mag', '魔法學院的轉學生，常唸錯咒語', '攻擊敵方前排', 'frontAoe', null, '「火焰……水果？啊唸錯了！」', 1],
  ['tom', '湯姆', 'R', 'mag', '街頭魔術師，其實只會變撲克牌', '有機率讓敵人混亂', 'confuse', null, '「你抽的是這張牌嗎？」'],
  ['granny', '葛蘭妮', 'R', 'mag', '用毛線針施法的鄰居奶奶', '降低敵人速度', 'slowChance', null, '「乖，奶奶織件毛衣給你穿。」'],
  ['alicia', '艾莉西亞', 'SSR', 'sag', '教會聖女，慈悲為懷，生氣會用聖典打人', '大招「神聖之光」：全體大量補血，並復活 1 名隊友', null, 'holyLight', '「願神寬恕你……不寬恕的話我來。」'],
  ['bard', '巴德', 'SSR', 'sag', '天才吟遊詩人，歌詞全部自己亂編', '大招「英雄讚歌」：全體攻擊和速度大幅提升', null, 'anthem', '「啦啦啦～勇者打怪真厲害～」'],
  ['brown', '布朗', 'SR', 'sag', '藥草師，藥水難喝到隊友寧願受傷', '讓隊友持續回血', 'regenAll', null, '「良藥苦口，給我喝！」'],
  ['dodo', '多多', 'SR', 'sag', '鼓手，節奏太強隊友會跟著跳舞', '提升全體速度', 'spdAura', null, '「咚咚咚！跟上節奏！」'],
  ['cici', '茜茜', 'SR', 'sag', '占卜師，預言從來沒準過', '隨機給隊友一種增益', 'randomBuff', null, '「我預言……你會贏。大概。」'],
  ['mira', '米拉', 'R', 'sag', '見習修女，心地善良', '單體補血', 'steady', null, '「請不要受傷了……」', 1],
  ['ade', '阿德', 'R', 'sag', '見習僧侶，唸經唸到自己睡著', '補血量隨機，有時很多有時很少', 'randHeal', null, '「南無……zzz……」'],
  ['susan', '蘇珊', 'R', 'sag', '鄰居大嬸，用雞湯幫大家補血', '補血量少，但會解除異常狀態', 'cleanseHeal', null, '「來，喝碗雞湯就好了。」'],
  // 特別夥伴：主線最終頭目「L」，通關後加入（不在招募池、不能用結晶合成）
  ['legend', 'L', 'SSR', 'war', '前任最強冒險家，打遍天下無敵手，無聊到想把世界拆了', '四種型態：赤手、騎士、戰士、盜賊。放完大招就依戰況切換型態', null, 'legend', '「終於……來了個像樣的。」', 1],
].map(a => ({ id: a[0], n: a[1], r: a[2], job: a[3], desc: a[4], feat: a[5], trait: a[6], ult: a[7], line: a[8], task: !!a[9] }));
const CMAP = {}; COMP.forEach(c => CMAP[c.id] = c);

// 職業預設大招
const JOBULT = { adv: 'advStrike', kni: 'guard', war: 'heavy', rog: 'backstab', arc: 'pierce', mag: 'aoe', sag: 'healAll' };
const ULTN = {
  advStrike: '冒險家之劍', guard: '堅守', heavy: '重擊', backstab: '背刺', pierce: '穿透箭', aoe: '元素爆發', healAll: '治癒之光',
  fortress: '不動要塞', reflect: '聖盾審判', frontSmash: '怒吼戰斧', multi: '千刃斬', backAll: '影縫', execute: '斷罪', ghost6: '鬼刃・六連',
  arrowRain: '流星箭雨', snipe: '致命一擊', meteor: '隕石術', freezeAll: '絕對零度', holyLight: '神聖之光', anthem: '英雄讚歌',
  bossBlast: '毀滅一擊',
};

// 區域（名字沿用屁眼王國）
const REGIONS = [
  { n: '蘑菇森林', L: [['果凍史萊姆', '紅帽蘑菇'], ['紅帽蘑菇', '憤怒樹墩'], ['果凍史萊姆', '憤怒樹墩'], ['紅帽蘑菇', '憤怒樹墩'], ['果凍史萊姆', '紅帽蘑菇', '憤怒樹墩']], mid: '樹墩老大', boss: '巨菇王' },
  { n: '冰雪', L: [['雪球史萊姆', '雪原跳兔', '冰晶蟲'], ['冰原狼', '冰柱精靈', '霜甲蟲'], ['冰河企鵝', '碎冰蟹', '冰翼蝙蝠'], ['暴雪鷹', '雪怪', '冰甲騎士'], ['冰晶守衛', '冰霜巫女', '冰晶魔像']], mid: '冰河猛瑪', boss: '冰霜巨人' },
  { n: '熔岩', L: [['熔岩史萊姆', '餘燼蝙蝠', '熔岩蠕蟲'], ['火焰小惡魔', '黑曜甲蟲', '灰燼幽魂'], ['硫磺蟾蜍', '蒸汽精靈', '熔岩蛇'], ['炎犬', '岩漿魔像', '熔岩飛魚'], ['熔岩騎士', '核心守衛', '火靈']], mid: '熔岩九頭蛇', boss: '炎魔王' },
  { n: '海洋', L: [['河豚兵', '海馬騎士', '珊瑚守衛'], ['深海人魚', '鐵甲巨蟹', '幽靈海盜'], ['石像魚人', '遺跡幽靈', '古代守護者'], ['冰晶水母', '獨角鯨', '冰甲海獸'], ['熔岩蟹', '火焰鰻', '熱泉魔像']], mid: '古城守護神', boss: '熔岩海龍' },
  { n: '天空', L: [['墮落天使', '雲朵精靈', '風箏鳥'], ['鷹身女妖', '星辰魔像', '天空騎士'], ['雷電精', '風暴烏鴉', '雲水母'], ['星靈', '星之守衛', '不死鳥'], ['天穹守衛', '大天使', '日輪祭司']], mid: '雷神獸', boss: '天穹泰坦' },
  { n: '暗黑神殿', L: [['暗影騎士', '屍鬼', '骨犬'], ['掘墓人', '石像鬼', '哭泣女妖'], ['吸血鬼', '血蝠群', '死神'], ['地獄犬', '魔騎士', '魅魔'], ['暗黑祭司', '暗影獸', '暗影法師']], mid: '血月伯爵', boss: '黑龍王' },
  { n: '虛空', L: [['虛空獵手', '虛空孢子', '裂隙行者'], ['星骸傀儡', '混沌騎士', '彗星魔'], ['混沌水母', '鏡影', '熵蟲'], ['時之守衛', '深淵魔導師', '悖論魔像'], ['虛無騎士', '虛空祭司', '湮滅者']], mid: '混沌之眼', boss: '虛空之主' },
];
// 依名字判斷怪物職業
function monJob(n) {
  if (/祭司|大天使|巫女/.test(n)) return 'sag';
  if (/法師|魔導|精靈|電精|靈$|幽魂|幽靈|女妖|魅魔|水母|孢子|彗星魔|小惡魔|蟾蜍|史萊姆|鏡影/.test(n)) return 'mag';
  if (/蝙蝠|鷹|鳥|烏鴉|飛魚|天使|獵手|星靈|血蝠|不死鳥|海盜/.test(n)) return 'arc';
  if (/騎士|守衛|魔像|甲|蟹|樹墩|傀儡|守護|石像|鯨|海獸/.test(n)) return 'kni';
  if (/狐|狼|兔|犬|蛇|鰻|蟲|影|死神|吸血鬼|行者|掘墓|屍鬼/.test(n)) return 'rog';
  return 'war';
}
const isBeast = n => /狼|兔|狐|犬|蛇|鰻|蜥|蠍|蟾蜍|鱷|猛瑪|鷹|鳥|鴉|蝙蝠|獸|蟹|企鵝|鯨|蟲|豬|蝠|龍|九頭蛇/.test(n);

// 守護技能
const GSK = {
  heal:    { n: '全體回血', cd: 25, d: '全體回復 20% 血量', how: '一開始就有' },
  emerg:   { n: '緊急治療', cd: 15, d: '血量最低的隊友回復 50% 血量', how: '打倒巨菇王' },
  guard:   { n: '全體防禦', cd: 30, d: '全體受到的傷害減少 40%，持續 5 秒', how: '冰雪第 10 關' },
  warcry:  { n: '戰吼', cd: 35, d: '全體攻擊提升 30%，持續 8 秒', how: '打倒冰霜巨人' },
  cleanse: { n: '淨化', cd: 20, d: '解除全體的異常狀態', how: '熔岩第 10 關' },
  flash:   { n: '閃光彈', cd: 40, d: '敵方全體暈眩 2 秒，可以打斷蓄力', how: '打倒炎魔王' },
  barrier: { n: '守護結界', cd: 35, d: '全體獲得護盾（主角最大血量的 30%）', how: '海洋第 10 關' },
  gale:    { n: '疾風', cd: 35, d: '全體速度提升 50%，持續 6 秒', how: '打倒熔岩海龍' },
  armbrk:  { n: '破甲詛咒', cd: 35, d: '敵方全體防禦降低 30%，持續 8 秒', how: '天空第 10 關' },
  revive:  { n: '復活', cd: 60, d: '復活 1 名隊友（優先主角），回復 30% 血量', how: '打倒天穹泰坦' },
  energy:  { n: '能量灌注', cd: 45, d: '全體大招能量 +50', how: '暗黑神殿第 10 關' },
  invul:   { n: '無敵瞬間', cd: 60, d: '全體無敵 2 秒', how: '打倒黑龍王' },
  timestop:{ n: '時間停止', cd: 90, d: '敵方全體停止行動 4 秒', how: '主角覺醒（90 等）' },
};
const GSK_UNLOCK = { '0-20': 'emerg', '1-10': 'guard', '1-20': 'warcry', '2-10': 'cleanse', '2-20': 'flash', '3-10': 'barrier', '3-20': 'gale', '4-10': 'armbrk', '4-20': 'revive', '5-10': 'energy', '5-20': 'invul' };

// 裝備
const SLOTS = ['wpn', 'head', 'body', 'feet', 'acc'];
const SLOTN = { wpn: '武器', head: '頭部', body: '身體', feet: '腳部', acc: '飾品' };
const TIERMAT = ['木製', '冰霜', '熔岩', '深海', '天穹', '暗影', '虛空'];
const WPNN = { kni: '長劍', war: '大劍', rog: '匕首', arc: '長弓', mag: '法杖', sag: '權杖' };
const GEARN = { head: ['頭盔', '帽子', '頭冠'], body: ['鎧甲', '皮甲', '長袍'], feet: ['長靴', '戰靴', '便鞋'], acc: ['戒指', '項鍊', '護符'] };
const QN = ['普', '良', '稀', '傳'];
const QFULL = ['普通', '精良', '稀有', '傳說'];
const LEGFX = { lifesteal: '吸血：造成傷害的 10% 回復血量', counter: '反擊：被攻擊時 20% 機率反擊', shield: '開場獲得 15% 血量的護盾', crit: '爆擊率 +15%' };
const JOBFX = { kni: '嘲諷能力提升', war: '吸血額外 +5%', rog: '更常攻擊後排', arc: '爆擊率 +10%', mag: '魔攻額外 +8%', sag: '補血量 +15%' };
const ENHRATE = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.5, 0.4, 0.3, 0.15, 0.05];
const enhMul = e => { let m = 0; for (let i = 1; i <= e; i++) m += i <= 10 ? 0.05 : i <= 13 ? 0.08 : 0.12; return 1 + m; };
// 依職業看重的數值（自動裝備評分）
const JOBW = {
  adv: { hp: 1, pa: 1, ma: 1, pd: 1, md: 1, spd: 1, agi: 1, hit: 1 },
  kni: { hp: 1.5, pd: 2, md: 1.6, pa: 0.4, spd: 0.4, agi: 0.6, hit: 0.3 },
  war: { pa: 2, hp: 1.3, pd: 0.6, md: 0.4, spd: 0.6, hit: 0.7, agi: 0.3 },
  rog: { pa: 1.8, spd: 1.5, agi: 1.5, hp: 0.6, hit: 0.7, pd: 0.3 },
  arc: { pa: 2, hit: 1.5, spd: 0.8, agi: 0.5, hp: 0.6, pd: 0.3 },
  mag: { ma: 2, spd: 1.3, hp: 0.7, md: 0.6, hit: 0.5, agi: 0.4 },
  sag: { ma: 2, md: 1.5, hp: 1, spd: 0.8, pd: 0.5, agi: 0.3 },
};

// 星星條件
const STARC = {
  noDeath: '沒有隊友倒下', heroAlive: '主角沒有倒下', fast45: '30 秒內過關', fast60: '45 秒內過關',
  noGsk: '不使用守護技能', gsk1: '守護技能最多使用 1 次', max4: '最多 4 人出戰', max5: '最多 5 人出戰',
  needWar: '隊伍裡至少 1 名戰士', needArc: '隊伍裡至少 1 名弓手', needMag: '隊伍裡至少 1 名法師', needKni: '隊伍裡至少 1 名騎士', needRog: '隊伍裡至少 1 名盜賊',
  noSag: '不得攜帶賢者', onlyR: '夥伴只能用 R', elite: '擊倒菁英怪', half: '全隊血量保持在一半以上', noPot: '不使用藥水',
};

// 轉職任務：門檻依轉職次數提高
const JOBQ = {
  kni: { n: '鋼鐵之壁', d: v => `單場戰鬥中，主角承受 ${v} 點傷害`, k: 'taken', v: [600, 2500, 6000, 12000] },
  war: { n: '一騎當千', d: v => `單場戰鬥中，主角造成 ${v} 點傷害`, k: 'dealt', v: [1500, 5000, 12000, 25000] },
  rog: { n: '暗影一擊', d: v => `開戰 10 秒內擊倒 1 名敵方後排（累計 ${v} 次）`, k: 'backKill', v: [3, 5, 8, 12] },
  arc: { n: '百步穿楊', d: v => `主角累計爆擊 ${v} 次`, k: 'crit', v: [30, 60, 100, 150] },
  mag: { n: '元素風暴', d: v => `主角單次攻擊命中 3 個以上敵人（累計 ${v} 次）`, k: 'multiHit', v: [10, 20, 30, 40] },
  sag: { n: '慈悲之手', d: v => `單場戰鬥中，主角補血 ${v} 點`, k: 'healed', v: [800, 2500, 6000, 12000] },
};

// 協會任務
const GUILDQ = [
  { k: 'kill', n: '討伐', d: (v, r) => `擊倒${REGIONS[r].n}的敵人 ${v} 隻`, v: 20 },
  { k: 'elite', n: '菁英獵人', d: v => `擊倒菁英怪 ${v} 隻`, v: 3 },
  { k: 'collect', n: '收集', d: (v, r) => `收集 ${v} 個「${COLLECT[r]}」（${REGIONS[r].n}的敵人掉落）`, v: 8 },
  { k: 'twoArc', n: '指定隊伍', d: () => '隊伍裡有 2 名弓手，過任意一關', v: 1 },
  { k: 'fastWave', n: '速戰', d: v => `在 45 秒內打完一波（${v} 次）`, v: 3 },
  { k: 'noGsk', n: '苦行', d: v => `不使用守護技能，過任意關卡 ${v} 次`, v: 3 },
  { k: 'onlyR', n: '以小搏大', d: () => '夥伴只用 R，過任意一關', v: 1 },
  { k: 'clear', n: '日常巡邏', d: v => `過關 ${v} 次`, v: 5 },
];
const COLLECT = ['蘑菇孢子', '冰晶碎片', '熔岩核心', '發光海螺', '天使羽毛', '暗影殘片', '虛空結晶'];
// 夥伴委託
const REQ = {
  grey: { n: '腰痛藥膏', d: '收集 5 個蘑菇孢子', k: 'item', item: 0, v: 5 },
  david: { n: '業績不夠', d: '擊倒冰雪的敵人 10 隻', k: 'kill', r: 1, v: 10 },
  wang: { n: '田裡又有野豬', d: '擊倒野獸類敵人 15 隻', k: 'beast', v: 15 },
  baker: { n: '酒喝完了', d: '花掉 5,000 金幣（任何用途）', k: 'spend', v: 5000 },
  bibi: { n: '變回人的材料', d: '收集 3 個發光海螺', k: 'item', item: 3, v: 3 },
  sophia: { n: '鎧甲要保養', d: '強化裝備 3 次', k: 'enhance', v: 3 },
  mike: { n: '一起健身', d: '戰鬥 10 場', k: 'battle', v: 10 },
  mouth: { n: '毒藥實驗', d: '讓敵人中毒 20 次', k: 'poisoned', v: 20 },
  sylvie: { n: '找眼鏡', d: '過熔岩任意關卡 3 次', k: 'clearR', r: 2, v: 3 },
  augus: { n: '我是誰', d: '擊倒頭目 2 次', k: 'boss', v: 2 },
};
const STORY = {
  grey: '葛雷年輕時是王國最強的騎士，腰痛是當年替國王擋下巨龍尾巴留下的。他從來沒跟任何人說過這件事。',
  david: '大衛其實賣出過一張保單——賣給了一隻哥布林。那隻哥布林後來真的出了意外，大衛是第一個去理賠的人。',
  wang: '老王的菜園裡種了一棵會說話的白菜。他上戰場，其實是為了替白菜報仇。',
  baker: '貝克年輕時是滴酒不沾的劍術教官。他開始喝酒，是因為發現醉拳真的比較強。',
  bibi: '嗶嗶找到了變回人的方法，但他發現當青蛙跳得比較高，所以決定再當一陣子。',
  sophia: '蘇菲亞的鎧甲是她奶奶傳下來的。她嘴上說很貴，其實是怕弄壞奶奶的東西。',
  mike: '麥克以前很瘦，被史萊姆追著跑了三條街。從那天起，他再也沒有停止健身。',
  mouth: '碎嘴念的配方其實是他媽媽的燉湯食譜。他一緊張就會念出來。',
  sylvie: '希爾薇其實有一副眼鏡，但她覺得戴眼鏡射中就不算真本事。',
  augus: '奧古斯丁每天早上都會讀一封自己寫給自己的信，信的開頭是：「你是一個很厲害的魔導師，別慌。」',
};

// 成就
const ACH = [
  { id: 'col10', n: '小有人脈', d: '收集 10 位夥伴', k: 'owned', v: 10, m: 1 },
  { id: 'col30', n: '人脈廣闊', d: '收集 30 位夥伴', k: 'owned', v: 30, m: 2 },
  { id: 'col50', n: '人脈王', d: '收集全部 50 位夥伴', k: 'owned', v: 50, m: 3, t: '人脈王' },
  { id: 'win100', n: '身經百戰', d: '累計勝利 100 場', k: 'wins', v: 100, m: 1, t: '身經百戰' },
  { id: 'win1000', n: '千場老將', d: '累計勝利 1,000 場', k: 'wins', v: 1000, m: 3, t: '千場老將' },
  { id: 'rankD', n: '嶄露頭角', d: '主角達到 D 級', k: 'rank', v: 6, m: 1 },
  { id: 'rankB', n: '一流冒險家', d: '主角達到 B 級', k: 'rank', v: 12, m: 2 },
  { id: 'rankS', n: '傳說冒險家', d: '主角達到 S3', k: 'rank', v: 20, m: 3, t: '傳說冒險家' },
  { id: 'apt5', n: '用心栽培', d: '任一夥伴資質 +5', k: 'apt5', v: 1, m: 2 },
  { id: 'enh15', n: '鐵匠的噩夢', d: '任一裝備強化到 +15', k: 'enh15', v: 1, m: 3, t: '鐵匠的噩夢' },
  { id: 'elite100', n: '菁英剋星', d: '擊倒菁英怪 100 隻', k: 'elites', v: 100, m: 2 },
  { id: 'rOnlyBoss', n: '平民英雄', d: '只用 R 夥伴打倒區域頭目', k: 'rOnlyBoss', v: 1, m: 2, t: '平民英雄' },
  { id: 'mosquito', n: '蚊子叮', d: '被造成 1 點傷害 100 次', k: 'oneDmg', v: 100, m: 1, t: '蚊子叮' },
  { id: 'barton', n: '巴頓的悲劇', d: '巴頓倒下 50 次', k: 'bartonDown', v: 50, m: 1, t: '巴頓的悲劇' },
  { id: 'fate', n: '孽緣', d: '同一個夥伴重複抽到 10 次', k: 'dupMax', v: 10, m: 1, t: '孽緣' },
  { id: 'air', n: '空氣殺手', d: '攻擊落空 500 次', k: 'misses', v: 500, m: 1, t: '空氣殺手' },
  { id: 'star', n: '完美主義', d: '任一區域 30 顆星全部拿到', k: 'fullRegion', v: 1, m: 2 },
];

// 每日、每週
const DAILY = [
  ['login', '登入遊戲', 1], ['battle', '戰鬥 5 場', 5], ['sweep', '掃蕩 3 次', 3], ['pull', '招募 1 次', 1], ['enhance', '強化裝備 1 次', 1],
  ['dismantle', '分解 5 件裝備', 5], ['gsk', '使用守護技能 10 次', 10], ['guild', '完成 1 個協會任務', 1], ['trial', '完成 1 次每日試煉', 1],
].map(a => ({ k: a[0], n: a[1], v: a[2] }));
const WEEKLY = [['boss', '擊倒區域頭目 3 次', 3], ['guild', '完成 15 個協會任務', 15], ['star', '收集 10 顆新的星星', 10], ['trial', '完成 15 次每日試煉', 15]].map(a => ({ k: a[0], n: a[1], v: a[2] }));

// 協會商店
const GSHOP = [
  { id: 'gshard', n: '通用碎片', c: 60, give: { gshard: 1 } },
  { id: 'jshard', n: '職業碎片 ×5（自選職業）', c: 80, pick: 1 },
  { id: 'stone', n: '強化石 ×10', c: 30, give: { stone: 10 } },
  { id: 'pot', n: '經驗 ×3 份', c: 40, give: { pot: 3 } },
  { id: 'medal', n: '冒險家勳章', c: 300, give: { medal: 1 } },
];

// ---------- 劇情：蘑菇森林 ----------
// [說話的人, 台詞]；{name} = 主角名字。關卡前（-pre）在第一次挑戰時出現，-post 在第一次打贏後出現
const STORYD = {
  '0-1-pre': [
    ['村長', '喔喔，你就是救了米拉的冒險者吧！我有件小事想拜託你。'],
    ['村長', '最近森林裡的蘑菇長得特別快，還會跑出來嚇人。幫我把它們趕回去就好，真的只是小事！'],
    ['米拉', '蘑菇……會跑？'],
    ['{name}', '冒險就是從小事開始的。走吧！'],
  ],
  '0-10-pre': [
    ['米拉', '{name}大人，你看那邊！那個樹墩……在冒紫色的煙？'],
    ['樹墩老大', '吼——！這片森林……是我的地盤！'],
    ['米拉', '它身上一直噴出紫色的孢子……平常的樹墩不會這樣吧？'],
    ['{name}', '先打倒它再說！'],
  ],
  '0-20-pre': [
    ['米拉', '越往森林深處，紫色的孢子就越多……'],
    ['米拉', '剛剛在路上撿到這個奇怪的徽章，上面畫著一隻眼睛。'],
    ['巨菇王', '渺小的人類……「那個人」給了我力量，這片森林將被孢子覆蓋！'],
    ['{name}', '「那個人」是誰？'],
    ['巨菇王', '打贏我，再來問吧！'],
  ],
  '0-20-post': [
    ['巨菇王', '呃啊……「那個人」……不會放過你們的……'],
    ['米拉', '紫色的孢子消失了！森林恢復正常了！'],
    ['村長', '做得好！不過……這個徽章，我好像在哪裡看過。'],
    ['村長', '對了，最近往冰雪地區的商隊都沒有回來……也許跟這件事有關。'],
    ['{name}', '看來這件小事，沒那麼小。'],
  ],
};
// 新手夥伴加入時的台詞
const JOINL = {
  barton: '我是村口的守門員巴頓。村長說森林最近怪怪的……我、我跟你一起去看看！',
  strong: '我在打鐵舖聽說了，森林裡的蘑菇越長越大。用我打的劍試試看吧！',
  lily: '這隻菁英怪我追了三天……謝啦！我爸說最近的獵物都不太對勁，我要查清楚。',
  erin: '我是魔法學院的轉學生艾琳！我在森林裡感覺到奇怪的魔力，紫色的……應該吧？',
};
// 冒險這件小事 — 核心系統
const SAVEKEY = 'adv-small-v2';
let S = null;
let ACC = null; try { ACC = JSON.parse(localStorage.getItem('adv-acc')); } catch (e) { }   // 登入中的帳號（沒登入是 null）
const saveKeyNow = () => typeof accKey === 'function' ? accKey() : SAVEKEY;
const rnd = (a, b) => a + rand01() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
// 可重現的亂數：手機和伺服器用同一個狀態（S.rs），同樣的動作會得到同樣的結果
function mb32(a) { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return [a, ((t ^ (t >>> 14)) >>> 0) / 4294967296]; }
let RNGF = null;   // 伺服器抽卡時換成真正保密的亂數
function rand01() { if (RNGF) return RNGF(); if (typeof S === 'undefined' || !S) return Math.random(); if (S.rs == null) S.rs = (Math.random() * 4294967296) | 0; const [a, v] = mb32(S.rs); S.rs = a; return v; }
const pick = a => a[Math.floor(rand01() * a.length)];
// 用固定的種子跑一段亂數（不動 S.rs）：關卡敵人、協會任務、每日特價這種「畫面隨時可能先算」的東西用這個，手機和伺服器才不會算到不同的結果
function h32(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function seeded(key, fn) { const old = RNGF; let st = h32(String(key) + '|' + ((S && S.sd) || 0)); RNGF = () => { const [a, v] = mb32(st); st = a; return v; }; try { return fn(); } finally { RNGF = old; } }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => Math.round(n).toLocaleString('en-US');
// 換日固定用台灣時間早上 4 點（手機和伺服器時區不同也一樣）：gday() 的 UTC 欄位＝台灣時間減 4 小時
const gday = () => new Date((typeof NOW === 'function' ? NOW() : Date.now()) + 4 * 3600e3);
const today = () => { const d = gday(); return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate(); };
const wday = () => gday().getUTCDay();   // 0＝星期日
const weekId = () => { const d = gday(); const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - ((d.getUTCDay() + 6) % 7))); return t.getUTCFullYear() + '-' + (t.getUTCMonth() + 1) + '-' + t.getUTCDate(); };

function newState(name) {
  return {
    acct: { lv: 1, exp: 0 }, xpool: 0, sd: (Math.random() * 4294967296) >>> 0, rs: (Math.random() * 4294967296) >>> 0,   // 亂數種子（每個帳號不同）
    v: 1, name: name || '冒險家', title: '',
    hero: { lv: 1, exp: 0, rank: 0, apt: 0, job: 'adv', jt: 0, awak: 0, gear: {} },
    comps: {}, team: [null, 'hero', null, null, null, null, null, null, null],
    gsk: { own: ['heal'], eq: ['heal'] },
    cur: { gold: 500, gem: 0, medal: 0, gp: 0, stone: 0, pot: 0 },
    shard: { kni: 0, war: 0, rog: 0, arc: 0, mag: 0, sag: 0, g: 0 },
    crys: {}, gcrys: { R: 0, SR: 0, SSR: 0 },
    items: {}, uid: 1, qitem: [0, 0, 0, 0, 0, 0, 0],
    prog: { clear: {}, stars: {}, boss1: {}, starRew: {} },
    q: { nb: 0, main: {}, jobq: {}, guild: [], daily: null, weekly: null, ach: {}, req: {}, aff: {}, story: {} },
    st: { wins: 0, elites: 0, oneDmg: 0, bartonDown: 0, misses: 0, dupMax: 0, crit: 0, backKill: 0, multiHit: 0, dup: {} },
    first: null, set: { spd: 1 },
  };
}
function save() { if (!S) return; S.ts = Date.now(); try { localStorage.setItem(saveKeyNow(), JSON.stringify(S)); } catch (e) { } if (typeof cloudPush === 'function') cloudPush(); }
function load() { try { const s = localStorage.getItem(saveKeyNow()); if (s) { S = JSON.parse(s); return true; } } catch (e) { } return false; }

// ---------- 角色 ----------
const charOf = id => id === 'hero' ? S.hero : S.comps[id];
const jobOf = id => id === 'hero' ? S.hero.job : CMAP[id].job;
const nameOf = id => id === 'hero' ? S.name : CMAP[id].n;
const rarOf = id => id === 'hero' ? 'SSR' : CMAP[id].r;
function jobName(id) {
  if (id === 'legend') return '鬥氣・四型態';
  if (id !== 'hero') return JOBS[CMAP[id].job].n;
  const h = S.hero; if (h.job === 'adv') return '冒險家';
  return (h.awak ? '覺醒・' : '') + JOBTIER[h.job][Math.min(4, h.jt - 1)];
}
// 等級上限跟著內容走：每個區域 15 級（7 區＝105 級），開新區域上限自動提高
const MAXLV = REGIONS.length * 15;
// 帳號等級：打仗自動拿經驗，用來開放玩法；不再卡角色等級
const acctLv = () => (S.acct && S.acct.lv) || (S.hero && S.hero.lv) || 1;
// 角色的等級上限照階級決定（升階才能繼續升級）
const capOf = id => Math.min(MAXLV, acctLv());   // 等級只受帳號等級限制，升階是選擇性的（只加數值）
function addAcct(e) { const A = S.acct; let up = 0; if (A.lv >= MAXLV) return 0; A.exp += e; while (A.lv < MAXLV && A.exp >= needAcct(A.lv)) { A.exp -= needAcct(A.lv); A.lv++; up++; } if (A.lv >= MAXLV) A.exp = 0; return up; }
// 角色經驗池：打仗拿到的經驗先放進池子，玩家自己分給想升級的角色（升級只花經驗，不花金幣）
function poolNeed(id, n) { const c = charOf(id), cap = capOf(id); let need = 0, lv = c.lv, ex = c.exp, k = 0; while (lv < cap && k < n) { need += needExp(lv) - ex; ex = 0; lv++; k++; } return { need, lv, k }; }
function poolLevel(id, n) {
  if (id !== 'hero' && !S.comps[id]) return '沒有這個角色';
  const c = charOf(id), cap = capOf(id); if (c.lv >= cap) return c.lv >= MAXLV ? '已經是最高等級' : (id === 'hero' ? '主角的等級不能超過帳號等級' : '等級不能超過帳號等級');
  n = n === 'max' ? 999 : Math.max(1, Math.min(999, n | 0));
  let k = 0; while (k < n && c.lv < cap) { const need = needExp(c.lv) - c.exp; if (S.xpool < need) break; S.xpool -= need; c.exp = 0; c.lv++; k++; }
  if (!k) return '經驗池不夠升 1 級';
  if (c.lv >= cap) c.exp = 0;
  return { up: k };
}
const reqLvOf = r => capOfRank(r);   // 升階需要的等級
const NEEDEXP = [0,40,88,152,229,318,417,525,643,768,902,1043,1192,1347,1509,1678,1853,2034,2221,2414,2612,2816,3026,3241,3461,3686,3916,4151,4391,4635,4884,5138,5397,5660,5927,6199,6475,6755,7039,7328,7621,7917,8218,8523,8831,9144,9460,9780,10104,10432,10763,11098,11437,11779,12125,12475,12827,13184,13544,13907,14274,14644,15017,15394,15774,16157,16543,16933,17326,17722,18122,18524,18930,19339,19751,20165,20583,21004,21428,21855,22285,22718,23154,23593,24035,24480,24927,25378,25831,26287,26746,27208,27672,28140,28610,29083,29558,30037,30518,31002,31488,31977,32469,32964,33461,33961,34463,34968,35476,35986,36499,37014,37532,38052,38575,39101,39629,40160,40693,41228,41766,42307,42850,43395,43943,44494,45046,45601,46159,46719,47281];
// 經驗倍率：10 等前不變（第一次上線很快）、30 等 ×9（約 2 天）、60 等 ×15（約 2 週）、105 等 ×17（約 7 週；已算進離線收益）
const EXPLERP = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
const EXPMUL = lv => lv <= 10 ? 1 : lv <= 30 ? EXPLERP(1, 9, (lv - 10) / 20) : lv <= 60 ? EXPLERP(9, 15, (lv - 30) / 30) : EXPLERP(15, 17, (lv - 60) / 45);
const needExp = lv => Math.round((NEEDEXP[lv] || Math.round(25 * Math.pow(lv, 1.55) + 15)) * EXPMUL(lv));
// 帳號等級用原本的曲線（不跟角色一起變慢，免得功能解鎖被拖慢）
const needAcct = lv => Math.round((NEEDEXP[lv] || Math.round(25 * Math.pow(lv, 1.55) + 15)) * (1 + 1.5 * Math.max(0, Math.min(1, (lv - 10) / 20))));
const GROW = { hp: 0.13, pa: 0.11, ma: 0.11, pd: 0.10, md: 0.10, spd: 0.006, agi: 0.012, hit: 0.006 };
const MAINK = { hp: 1, pa: 1, ma: 1, pd: 1, md: 1 };
function baseStats(job, lv, rar, rank, apt, extra) {
  const b = JOBS[job].base, o = {};
  const rm = RAR[rar].g;
  const rk = 1 + 0.05 * rank + 0.12 * Math.floor(rank / 3);
  for (const k of STATK) {
    let v = b[k] * (1 + GROW[k] * (lv - 1));
    if (MAINK[k]) v *= rm * rk; else v *= Math.sqrt(rm) * (1 + (rk - 1) * 0.3);
    v *= 1 + 0.05 * apt;
    if (extra && MAINK[k]) v *= extra;
    o[k] = v;
  }
  return o;
}
const TRAITMOD = {
  tankSlow: { pd: 1.5, spd: 0.8 }, drunk: { pa: 1.3 }, fast: { spd: 1.25 }, dodgy: { agi: 1.6 }, chubby: { hp: 1.3 },
  glass: { ma: 1.35, hp: 0.7 }, steady: { pa: 1.05, ma: 1.05 }, heavyShot: { pa: 1.0 },
};
function charStats(id) {
  const c = charOf(id), job = jobOf(id);
  let extra = 1;
  if (id === 'hero') extra = 1.05 + 0.08 * c.jt + (c.awak ? 0.1 : 0) + (c.rank >= 20 ? 0.15 : 0);
  const o = baseStats(job, c.lv, rarOf(id), c.rank, c.apt, extra);
  const tr = id === 'hero' ? null : CMAP[id].trait;
  if (tr && TRAITMOD[tr]) for (const k in TRAITMOD[tr]) o[k] *= TRAITMOD[tr][k];
  if (tr === 'drunk') o.hit -= 15; if (tr === 'accurate') o.hit += 30;
  const fx = { crit: 0, lifesteal: 0, counter: 0, shield: 0, jobfx: {} };
  for (const s of SLOTS) {
    const it = c.gear[s] && S.items[c.gear[s]]; if (!it) continue;
    const st = gearStats(it); for (const k in st) o[k] += st[k];
    if (it.fx) fx[it.fx] = (fx[it.fx] || 0) + 1;
    if (it.job) fx.jobfx[it.job] = 1;
  }
  if (fx.jobfx.mag && job === 'mag') o.ma *= 1.08;
  for (const k of STATK) o[k] = Math.round(o[k]);
  o.fx = fx;
  return o;
}
function power(id) { const s = charStats(id); return Math.round(s.hp / 4 + s.pa + s.ma + s.pd * 1.2 + s.md * 1.2 + s.spd / 2 + s.agi / 2 + s.hit / 3); }
// 九宮格：位置 p = 排 × 3 + 路；排 0 前排、1 中排、2 後排；路 0 上、1 中、2 下。最多 6 人
const TEAM_MAX = 6;
const colOfP = p => Math.floor(p / 3), laneOfP = p => p % 3;
const COLN = ['前排', '中排', '後排'], LANEN = ['上路', '中路', '下路'];
const teamIds = () => S.team.filter(Boolean);
const teamFull = () => teamIds().length >= TEAM_MAX;
// 依職業找適合的空格（前排職業從前排找起，後排職業從後排找起；同一排先放中路）
const JOBCOL = { adv: [0, 1, 2], kni: [0, 1, 2], war: [0, 1, 2], rog: [0, 1, 2], arc: [2, 1, 0], mag: [2, 1, 0], sag: [2, 1, 0] };
function freeCellFor(id, t) { t = t || S.team; for (const c of JOBCOL[jobOf(id)]) for (const l of [1, 0, 2]) if (!t[c * 3 + l]) return c * 3 + l; return -1; }
const teamPower = () => teamIds().reduce((a, id) => a + power(id), 0);

function addExp(id, e) {
  const c = charOf(id); let up = 0;
  const lim = capOf(id);
  if (c.lv >= lim) return 0;
  c.exp += e;
  while (c.lv < lim && c.exp >= needExp(c.lv)) { c.exp -= needExp(c.lv); c.lv++; up++; }
  if (c.lv >= lim) c.exp = 0;
  return up;
}
// 「pot」不再是道具：每 1 份＝直接加經驗池（跟著帳號等級變多）
const potXP = () => Math.round(needExp(acctLv()) * 0.8);
function addPot(n) { const x = potXP() * n; S.xpool += x; return x; }

// 升階
function rankUpInfo(id) {
  const c = charOf(id), r = c.rank;
  if (r >= 20) return { max: 1 };
  const need = { gold: rankGold(r), shard: RANKSHARD[r] };
  const out = { need, ok: true, why: '' };
  out.lv = reqLvOf(r); if (c.lv < out.lv) { out.ok = false; out.lvlow = 1; out.why = `等級要先達到 ${out.lv}`; }
  if (id !== 'hero' && r + 1 > S.hero.rank) { out.ok = false; out.why = '夥伴的階級不能超過主角'; }
  if (id === 'hero') {
    if (r === 2 && S.hero.job === 'adv') out.job = 1;
    if ([5, 8, 11, 14].includes(r)) out.adv = 1;
    if (r === 17) out.awak = 1;
    // 主角的轉職、轉職進階、覺醒只看等級：不用轉職任務、碎片、金幣
    if (out.job || out.adv || out.awak) { need.shard = 0; need.gold = 0; }
  }
  const job = jobOf(id);
  if (need.shard && job !== 'adv') { const have = S.shard[job] + S.shard.g; if (have < need.shard) { out.ok = false; out.why = out.why || `${JOBS[job].n}碎片不足`; } }
  if (S.cur.gold < need.gold) { out.ok = false; out.why = out.why || '金幣不足'; }
  return out;
}
function rankUp(id, pickJob) {
  const inf = rankUpInfo(id); if (!inf.ok) return inf.why;
  const c = charOf(id), job = jobOf(id);
  if (inf.job) { if (!JOBKEYS.includes(pickJob)) return '請選擇職業'; S.hero.job = pickJob; S.hero.jt = 1; }
  if (inf.adv) S.hero.jt++;
  if (inf.awak) { S.hero.awak = 1; if (!S.gsk.own.includes('timestop')) S.gsk.own.push('timestop'); }
  spend(inf.need.gold);
  let n = inf.need.shard; if (n) { const use = Math.min(S.shard[job], n); S.shard[job] -= use; S.shard.g -= n - use; }
  c.rank++;
  if (inf.job) for (const sl of SLOTS) { const it = S.hero.gear[sl] && S.items[S.hero.gear[sl]]; if (it && !canWear('hero', it)) unequipSlot('hero', sl); }
  if (id === 'hero') { gskSlotsFix(); qEvent('rank'); }
  return '';
}
// 角色重置：加錯經驗、養錯人可以反悔（主角不能重置）
// 變回 1 級、階級歸零；經驗、升階碎片、升階金幣退 80%；手續費＝目前進度區域打 5 場的金幣；資質不退；穿不了的裝備自動卸下
const RESET_BACK = 0.8, RESET_FIGHTS = 5;
function resetInfo(id) {
  if (id === 'hero') return { no: '主角不能重置' };
  const c = S.comps[id]; if (!c) return { no: '沒有這個角色' };
  if (c.lv <= 1 && !c.exp && !c.rank) return { no: '這個角色還沒培養，不用重置' };
  let exp = c.exp || 0; for (let l = 1; l < c.lv; l++) exp += needExp(l);
  let shard = 0, gold = 0; for (let r = 0; r < c.rank; r++) { shard += RANKSHARD[r]; gold += rankGold(r); }
  return { job: jobOf(id), fee: Math.round(battleGold(curRegion()) * RESET_FIGHTS / 10) * 10, exp: Math.floor(exp * RESET_BACK), shard: Math.floor(shard * RESET_BACK), gold: Math.floor(gold * RESET_BACK / 10) * 10 };
}
function charReset(id) {
  const i = resetInfo(id); if (i.no) return i.no;
  if (S.cur.gold < i.fee) return '金幣不足';
  spend(i.fee);
  const c = S.comps[id]; c.lv = 1; c.exp = 0; c.rank = 0;
  S.xpool += i.exp; S.shard[i.job] += i.shard; S.cur.gold += i.gold;
  for (const sl of SLOTS) { const it = c.gear[sl] && S.items[c.gear[sl]]; if (it && !canWear(id, it)) unequipSlot(id, sl); }
  return '';
}
const gskSlots = () => S.hero.rank >= 9 ? 3 : S.hero.rank >= 3 ? 2 : 1;
function gskSlotsFix() { while (S.gsk.eq.length > gskSlots()) S.gsk.eq.pop(); }

// 資質
const aptCost = a => a + 1;
function aptInfo(id) {
  const c = charOf(id); if (c.apt >= 5) return { max: 1 };
  const n = aptCost(c.apt);
  if (id === 'hero') return { n, have: S.cur.hcrys || 0, ok: (S.cur.hcrys || 0) >= n, what: '主角結晶' };
  const r = CMAP[id].r, own = S.crys[id] || 0, g = S.gcrys[r];
  return { n, have: own + g, own, g, ok: own + g >= n, what: `${nameOf(id)}的結晶（不足時用 ${r} 通用結晶補）` };
}
function aptUp(id) {
  const inf = aptInfo(id); if (inf.max || !inf.ok) return '材料不足';
  const c = charOf(id);
  if (id === 'hero') S.cur.hcrys -= inf.n;
  else { const use = Math.min(inf.own, inf.n); S.crys[id] = inf.own - use; S.gcrys[CMAP[id].r] -= inf.n - use; }
  c.apt++; if (c.apt >= 5) achCheck(); return '';
}
// 結晶兌換
function crysToG(id) { if ((S.crys[id] || 0) < 5) return '需要 5 個'; S.crys[id] -= 5; S.gcrys[CMAP[id].r]++; return ''; }
const RUP = { R: 'SR', SR: 'SSR' }, RDN = { SR: 'R', SSR: 'SR' };
function gUp(r) { if (!RUP[r] || S.gcrys[r] < 10) return '需要 10 個'; S.gcrys[r] -= 10; S.gcrys[RUP[r]]++; return ''; }
function gDown(r) { if (!RDN[r] || S.gcrys[r] < 1) return '數量不足'; S.gcrys[r]--; S.gcrys[RDN[r]] += 10; return ''; }
// 主角結晶：3 個 SSR 通用結晶換 1 個（主角資質用）
function ssrToHcrys() { if (S.gcrys.SSR < 3) return '需要 3 個 SSR 通用結晶'; S.gcrys.SSR -= 3; S.cur.hcrys = (S.cur.hcrys || 0) + 1; return ''; }
function shardToG(j) { if (S.shard[j] < 5) return '需要 5 個'; S.shard[j] -= 5; S.shard.g++; return ''; }
function spend(g) { S.cur.gold -= g; reqEvent('spend', g); }

// ---------- 招募 ----------
const POOLN = COMP.filter(c => !c.task && c.r !== 'SSR');
const POOLP = COMP.filter(c => !c.task && c.r !== 'R' && !c.lim);   // 高級招募（常駐池）：只出 SR、SSR，限定角色不在裡面
// 高級招募規則：SSR 5%、SR 95%；常駐池 50 抽保底 SSR（2026-12 從 10%／60 抽調整）。
// 活動池（新角色、復刻）：一樣 5%／95%、50 抽保底 SSR（兩種活動池共用）；抽到 SSR 時 50% 是活動角色，每歪一次 +5%；累積 100 抽必出活動角色。進度換活動也保留
const GACHA = { ssr: 0.05, pity: 50, featPity: 100, feat0: 0.5, featStep: 0.05 };
// 活動：{ id, n: 名稱, feat: 角色 id（限定角色在 COMP 標 lim）, from, to（毫秒）, rerun: 是否復刻 }
const EVENTS = [];
const evLive = () => EVENTS.filter(e => NOW() >= e.from && NOW() < e.to && CMAP[e.feat]);
const pityS = () => (S.pity = S.pity || { p: 0 });
const evS = () => (S.ev = S.ev || { n: 0, sp: 0, miss: 0 });
// 機率看 pullRates（職業週：該職業的 SR、SSR 每隻機率加倍，總機率變高）
function rollOne(premium, guarantee) {
  const rates = pullRates(premium), pool = premium ? POOLP : POOLN;
  const flat = [].concat(...Object.values(rates));
  let x = rand01();
  if (guarantee) { const sr = flat.filter(([id]) => CMAP[id].r !== 'R'), tot = sr.reduce((a, v) => a + v[1], 0); x *= tot; for (const [id, w] of sr) { if ((x -= w) < 0) return id; } return sr[sr.length - 1][0]; }
  for (const [id, w] of flat) { if ((x -= w) < 0) return id; }
  return premium ? flat[flat.length - 1][0] : pick(pool.filter(c => c.r === 'R')).id;
}
function rollTen(premium) { const a = []; for (let i = 0; i < 10; i++) a.push(rollOne(premium, false)); if (premium && !a.some(id => CMAP[id].r !== 'R')) a[9] = rollOne(true, true); return a; }
// 常駐池一抽（含 50 抽保底）
function rollPerm() {
  const P = pityS(); P.p++;
  if (P.p >= GACHA.pity) { P.p = 0; const rates = pullRates(1).SSR, tot = rates.reduce((a, v) => a + v[1], 0); let x = rand01() * tot; for (const [id, w] of rates) if ((x -= w) < 0) return id; return rates[rates.length - 1][0]; }
  const id = rollOne(1); if (CMAP[id].r === 'SSR') P.p = 0; return id;
}
// 活動池一抽
function rollEvent(ev) {
  const E = evS(); E.n++; E.sp++;
  const feat = () => { E.n = 0; E.miss = 0; E.sp = 0; return ev.feat; };
  if (E.n >= GACHA.featPity) return feat();
  const ssr = E.sp >= GACHA.pity || rand01() < GACHA.ssr;
  if (!ssr) return pick(POOLP.filter(c => c.r === 'SR')).id;
  E.sp = 0;
  if (rand01() < Math.min(1, GACHA.feat0 + GACHA.featStep * E.miss)) return feat();
  E.miss++; return pick(POOLP.filter(c => c.r === 'SSR')).id;
}
function grant(ids) {
  const res = [];
  for (const id of ids) {
    if (S.comps[id]) { S.crys[id] = (S.crys[id] || 0) + 1; S.st.dup[id] = (S.st.dup[id] || 0) + 1; S.st.dupMax = Math.max(S.st.dupMax, S.st.dup[id]); res.push({ id, dup: 1 }); }
    else { S.comps[id] = { lv: 1, exp: 0, rank: 0, apt: 0, gear: {} }; res.push({ id, dup: 0 }); }
  }
  achCheck(); return res;
}
function pull(kind, n, evId) {
  if (kind === 'e' && !evLive().some(e => e.id === evId)) return { err: '活動已經結束' };
  if (kind === 'n') { const cost = n === 10 ? 9000 : 1000; if (S.cur.gold < cost) return { err: '金幣不足' }; spend(cost); }
  else if ((S.cur.ptix || 0) >= n) S.cur.ptix -= n;   // 有高級招募券先用券
  else { const cost = n === 10 ? 900 : 100; if (S.cur.gem < cost) return { err: '寶石不足' }; S.cur.gem -= cost; }
  let ids;
  if (kind === 'e') { const ev = evLive().find(e => e.id === evId); if (!ev) return { err: '活動已經結束' }; ids = []; for (let i = 0; i < n; i++) ids.push(rollEvent(ev)); }
  else if (kind === 'p') { ids = []; for (let i = 0; i < n; i++) ids.push(rollPerm()); }
  else ids = n === 10 ? rollTen(false) : [rollOne(false)];
  if (kind === 'n' && n === 10 && !ids.some(id => CMAP[id].r !== 'R')) { }
  qDaily('pull', 1);
  return { res: grant(ids) };
}
// 首抽：免費十連，保底 SR，最多抽 3 次挑一次
// 首抽：免費單抽 1 次，必定 SR 以上（SSR 約 12%）
function firstRoll() {
  const f = S.first; if (!f || f.done) return null;
  const r = rand01() < 0.12 ? 'SSR' : 'SR';
  const id = pick(POOLP.filter(c => c.r === r)).id;
  f.done = 1; f.got = id; return grant([id]);
}

// ---------- 裝備 ----------
const gscale = t => 1 + 0.11 * (8 + 15 * t);
const AFF = { hp: 12, pa: 2.5, ma: 2.5, pd: 1.8, md: 1.8 };
function affVal(k, t) { return AFF[k] ? AFF[k] * gscale(t) : k === 'spd' ? 2 + 1.2 * t : k === 'agi' ? 2 + t : 3 + 1.5 * t; }
function makeGear(tier, opt) {
  opt = opt || {};
  const slot = opt.slot || pick(SLOTS);
  let job = null;
  if (slot === 'wpn') job = opt.job || pick(JOBKEYS); else if (rand01() < (opt.jobRate || 0.35)) job = opt.job || pick(JOBKEYS);
  const qr = rand01(), qt = opt.boss ? [0.3, 0.7, 0.93] : [0.6, 0.88, 0.98];
  const q = opt.q != null ? opt.q : qr < qt[0] ? 0 : qr < qt[1] ? 1 : qr < qt[2] ? 2 : 3;
  const g = gscale(tier), qm = [1, 1.1, 1.2, 1.35][q] * (job ? 1.2 : 1);
  const base = {};
  if (slot === 'wpn') { const m = JOBS[job].atk === 'm' ? 'ma' : 'pa'; base[m] = 6 * g * qm; }
  if (slot === 'head') { base.hp = 22 * g * qm; base.md = 2.5 * g * qm; }
  if (slot === 'body') { base.hp = 30 * g * qm; base.pd = 3 * g * qm; }
  if (slot === 'feet') { base.spd = (3 + 2 * tier) * qm; base.agi = (2 + 1.5 * tier) * qm; }
  if (slot === 'acc') { base.hit = (3 + 2 * tier) * qm; const m = pick(['pa', 'ma', 'hp']); base[m] = (m === 'hp' ? 14 : 2.5) * g * qm; }
  for (const k in base) base[k] = Math.max(1, Math.round(base[k]));
  const aff = []; const na = [0, 1, 2, 2][q];
  for (let i = 0; i < na; i++) { const k = pick(STATK); aff.push([k, Math.max(1, Math.round(affVal(k, tier) * rnd(0.6, 1)))]); }
  const fx = q === 3 ? pick(Object.keys(LEGFX)) : null;
  const nm = slot === 'wpn' ? TIERMAT[tier] + WPNN[job] : TIERMAT[tier] + pick(GEARN[slot]);
  const it = { uid: 'g' + (S.uid++), slot, job, tier, q, base, aff, fx, enh: 0, n: (job ? JOBS[job].n + '專屬・' : '') + nm, on: null };
  S.items[it.uid] = it; return it;
}
function gearStats(it) {
  const o = {}; const m = enhMul(it.enh);
  for (const k in it.base) o[k] = (o[k] || 0) + it.base[k] * m;
  for (const [k, v] of it.aff) o[k] = (o[k] || 0) + v;
  return o;
}
function gearLine(it) {
  const st = gearStats(it); return Object.keys(st).map(k => `${STATN[k]} +${Math.round(st[k])}`).join('、');
}
function canWear(id, it) {
  const job = jobOf(id);
  if (id === 'legend') return Math.floor(charOf(id).rank / 3) >= it.tier;   // L：什麼裝備都能穿（含各職業專屬）
  if (it.job && job !== 'adv' && it.job !== job) return false;
  if (it.slot === 'wpn' && job !== 'adv' && it.job !== job) return false;
  return Math.floor(charOf(id).rank / 3) >= it.tier;
}
function wearWhy(id, it) {
  const job = jobOf(id);
  if (id !== 'legend' && (it.job || it.slot === 'wpn') && job !== 'adv' && it.job !== job) return `${JOBS[it.job].n}專屬`;
  if (Math.floor(charOf(id).rank / 3) < it.tier) return `需要 ${TIERS[it.tier]} 階`;
  return '';
}
function equip(id, uid) {
  const it = S.items[uid]; if (!it || !canWear(id, it)) return '不能穿';
  if (it.on) unequipSlot(it.on, it.slot);
  const c = charOf(id); if (c.gear[it.slot]) unequipSlot(id, it.slot);
  c.gear[it.slot] = uid; it.on = id; return '';
}
function unequipSlot(id, slot) { const c = charOf(id), uid = c.gear[slot]; if (uid && S.items[uid]) S.items[uid].on = null; delete c.gear[slot]; }
function unequipAll(id) { for (const s of SLOTS) unequipSlot(id, s); }
function gearScore(id, it) {
  const w = JOBW[jobOf(id)], st = gearStats(it); let v = 0;
  const norm = { hp: 0.1, pa: 1, ma: 1, pd: 1.2, md: 1.2, spd: 1, agi: 0.8, hit: 0.5 };
  for (const k in st) v += st[k] * (w[k] || 0) * norm[k];
  if (it.fx) v *= 1.15; if (it.job && it.job === jobOf(id)) v *= 1.05;
  return v;
}
function autoEquip(id) {
  const inTeam = new Set(teamIds()); let n = 0;
  for (const s of SLOTS) {
    const cur = charOf(id).gear[s] && S.items[charOf(id).gear[s]];
    let best = cur, bs = cur ? gearScore(id, cur) : 0;
    for (const uid in S.items) {
      const it = S.items[uid]; if (it.slot !== s || it === cur) continue;
      if (it.on && (inTeam.has(it.on) || it.on === id)) continue;
      if (!canWear(id, it)) continue;
      const sc = gearScore(id, it); if (sc > bs) { best = it; bs = sc; }
    }
    if (best && best !== cur) { equip(id, best.uid); n++; }
  }
  return n;
}
function transferGear(from, to) {
  let moved = 0, back = [];
  for (const s of SLOTS) {
    const uid = charOf(from).gear[s]; if (!uid) continue; const it = S.items[uid];
    unequipSlot(from, s);
    if (canWear(to, it)) { if (charOf(to).gear[s]) unequipSlot(to, s); equip(to, uid); moved++; } else back.push(it.n);
  }
  return { moved, back };
}
function enhanceInfo(it) {
  if (it.enh >= 15) return { max: 1 };
  return { stone: (it.enh + 1) * (it.tier + 1) * 2, gold: (it.enh + 1) * 150 * (it.tier + 1), rate: ENHRATE[it.enh] };
}
function enhance(uid) {
  const it = S.items[uid], inf = enhanceInfo(it); if (inf.max) return { err: '已經 +15 了' };
  if (S.cur.stone < inf.stone) return { err: '強化石不足' }; if (S.cur.gold < inf.gold) return { err: '金幣不足' };
  S.cur.stone -= inf.stone; spend(inf.gold); qDaily('enhance', 1); reqEvent('enhance', 1);
  const ok = rand01() < inf.rate; if (ok) { it.enh++; it.spent = (it.spent || 0) + inf.stone; if (it.enh >= 15) achCheck(); }
  return { ok };
}
function dismantleGain(it) { return { stone: (it.q + 1) * (it.tier + 1) + Math.floor((it.spent || 0) / 2), gold: (it.q + 1) * 50 * (it.tier + 1) }; }
function dismantle(uids) {
  let st = 0, g = 0, n = 0;
  for (const uid of uids) { const it = S.items[uid]; if (!it || it.on) continue; const d = dismantleGain(it); st += d.stone; g += d.gold; delete S.items[uid]; n++; }
  S.cur.stone += st; S.cur.gold += g; qDaily('dismantle', n); return { n, st, g };
}

// ---------- 關卡 ----------
const stageKey = (r, s) => r + '-' + s;
// 每區 20 關、每關一波：第 10 關中頭目、第 20 關區域頭目
const NSTG = 20, MIDS = 10;
const stageLv = (r, s) => r * 15 + 1 + Math.round((s - 1) * 14 / (NSTG - 1));
function isOpen(r, s) { if (r === 0 && s === 1) return true; if (s > 1) return !!S.prog.clear[stageKey(r, s - 1)]; return !!S.prog.clear[stageKey(r - 1, NSTG)]; }
function hashN(str) { let h = 7; for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) % 100003; return h; }
const STARPOOL = Object.keys(STARC).filter(k => k !== 'noPot');
function starConds(r, s) {
  const h = hashN('st' + r + '-' + s); const pool = STARPOOL.slice();
  const a = pool.splice(h % pool.length, 1)[0];
  let b = pool[(h * 7 + 3) % pool.length];
  if (h % 6 === 0) b = 'noPot';   // 新增的條件：不使用藥水（有些關卡會出現）
  return ['clear', a, b];
}
function stageWaves(r, s) { return seeded('w' + r + '-' + s + '-' + ((S && S.rs) >>> 0), () => stageWaves0(r, s)); }
// ---------- 關卡編排：每一關的敵人固定（每個玩家都一樣），用規則排好，再用 STAGEFIX 個別調整 ----------
// 小怪數量：蘑菇森林 2→3→4→5；其他區 第 1～6 關 4 隻、7～13 關 5 隻、14～19 關 6 隻（第 5 區以後 5 隻：後期 6 隻火力太強）；菁英關（5、15）少 1 隻
// 組合：這一批怪輪流出場；補師（sag）最多 1 隻（多了會變成打不死、拖到時間到）；菁英由這批最硬的（坦克＞戰士）擔任，站最前面
// 頭目關：小弟固定（蘑菇森林第 10 關 1 隻，其他 2 隻）
// 怪物強度倍率：每區 7 個數字＝[第 1～4 關這批, 5～8, 9～12, 13～16, 17～20 這批（一般關和菁英關）, 中頭目, 區域頭目]
// 用「標準隊伍」模擬校準（一般關約 85%、中頭目約 60%、區域頭目約 50% 勝率）。血量只加 0.6 次方、攻擊加 1.25 次方：戰鬥不會拖到時間到
const MDIFF = [[1.5,2.1,1.6,1.7,1.6,2.3,1.3],[3.95,2.78,2.42,1.89,2.27,3.77,2.15],[2.66,1.77,1.75,1.35,1.45,2.15,1.78],[2.42,1.65,1.69,1.51,1.49,1.87,1.76],[1.94,1.57,1.53,1.31,1.7,2.47,1.48],[1.71,1.41,1.49,1.32,1.44,2.39,1.89],[1.72,1.46,1.36,1.34,1.5,2.29,1.44]];
const mdiff = (r, k) => (MDIFF[r] || MDIFF[MDIFF.length - 1])[k];
const mMul = v => ({ hpMul: +Math.pow(v, 0.6).toFixed(3), atMul: +Math.pow(v, 1.25).toFixed(3) });
// 區域頭目：血量少加一點、攻擊多加一點，避免拖到時間到
const bMul = v => ({ hpMul: +Math.pow(v, 0.4).toFixed(3), atMul: +Math.pow(v, 1.45).toFixed(3) });
// 推薦戰力：標準隊伍在這一關的戰力（菁英 ×1.1、中頭目 ×1.2、區域頭目 ×1.3）；第一區用新手隊伍算
const RECPOW = [[350,370,400,420,920,870,870,940,980,1520,1270,1320,1370,1460,1600,1510,1560,1610,1610,2160],[3280,3370,3370,3430,3910,3610,3600,3770,3860,4710,3940,3990,4080,4260,4720,4350,4460,4530,4560,6040],[5600,5680,5660,5780,6470,5980,5960,6150,6300,7670,6370,6500,6530,6850,7530,6890,7030,7100,7130,9510],[8450,8580,8610,8640,9630,8860,8840,9150,9340,11330,9470,9500,9670,9920,10900,10100,10200,10310,10260,13740],[11830,12020,12010,12120,13440,12340,12330,12780,12860,15710,13020,13120,13280,13650,15030,13830,13960,14070,14110,18420],[15700,15860,15770,15910,17760,16270,16270,16710,16830,20380,16850,17050,17340,17730,19420,17890,18040,18200,18120,23710],[20100,20130,20170,20290,22450,20680,20540,21030,21120,25720,21500,21610,21790,22000,24060,22100,22340,22380,22440,29380]];
const recPower = (r, s) => (RECPOW[r] || [])[s - 1] || 0;
// 戰力夠不夠：2 = 足夠、1 = 有點吃力、0 = 偏弱
const powTier = (r, s) => { const p = teamPower(), q = recPower(r, s); return !q || p >= q ? 2 : p >= q * 0.85 ? 1 : 0; };
const STAGEFIX = {};   // '區-關': { n: 隻數 } 或 { m: [怪名...] }：模擬後個別調整用
function stageMobCount(r, s) {
  if (s === MIDS || s === NSTG) return r === 0 && s === MIDS ? 1 : 2;
  const c = r === 0 ? (s <= 2 ? 2 : s <= 5 ? 3 : s <= 13 ? 4 : 5) : (s <= 6 ? 4 : s <= 13 ? 5 : r >= 4 ? 5 : 6);
  return s % 5 === 0 ? c - 1 : c;
}
function stageMobs(r, s) {
  const fx = STAGEFIX[(r + 1) + '-' + s] || {};
  if (fx.m) return fx.m.slice();
  const lay = Math.min(4, Math.floor((s - 1) / 4)), pool = REGIONS[r].L[lay], n = fx.n || stageMobCount(r, s);
  const jobOfM = name => monStats({ n: name, lv: 1 }, 0).job, isHeal = name => jobOfM(name) === 'sag';
  const healMax = 1, out = [];
  // 從關卡編號決定起點，同一批的四關組合不會一模一樣
  for (let i = 0, k = s; out.length < n && i < n * 4; i++, k++) {
    const name = pool[k % pool.length];
    if (isHeal(name) && out.filter(isHeal).length >= healMax) continue;
    out.push(name);
  }
  while (out.length < n) out.push(pool.find(x => !isHeal(x)) || pool[0]);
  return out;
}
function stageWaves0(r, s) {
  const lv = stageLv(r, s), names = stageMobs(r, s);
  if (s === MIDS || s === NSTG) {   // 頭目關：頭目＋固定的小弟
    const big = s === NSTG ? 2 : 1, boss = big === 2 ? REGIONS[r].boss : REGIONS[r].mid;
    const lay = Math.min(4, Math.floor((s - 1) / 4)), bm = big === 2 ? bMul(mdiff(r, 6)) : mMul(mdiff(r, 5)), nm = mMul(mdiff(r, lay));
    return [{ boss: { n: boss, lv: lv + 1, big, ...bm }, mobs: names.map(n => ({ n, lv, ...nm })) }];
  }
  const nm = mMul(mdiff(r, Math.min(4, Math.floor((s - 1) / 4)))), ms = names.map(n => ({ n, lv, ...nm }));
  if (s % 5 === 0) {   // 菁英關：這批最硬的當菁英，站最前面
    const rank = m => { const j = monStats({ n: m.n, lv: 1 }, 0).job; return j === 'kni' ? 0 : j === 'war' ? 1 : 2; };
    let bi = 0; ms.forEach((m, i) => { if (rank(m) < rank(ms[bi])) bi = i; });
    const [e] = ms.splice(bi, 1); e.elite = 1; ms.unshift(e);
  }
  return [{ mobs: ms }];
}
const SCALE = { a: 0.009, d: 0.006 }, MRK = 0.075;
const MONMUL = { hp: 1.8, at: 1.1 };   // 怪物整體強度（平衡用）
// 前期減弱：前期玩家多半是 R 角色（只有大招＋被動），Lv 20 以下的怪弱一點，到 Lv 40 恢復正常
const EASE = { lo: 20, hi: 40, v: 0.64 };
const easeOf = lv => lv <= EASE.lo ? EASE.v : lv >= EASE.hi ? 1 : EASE.v + (1 - EASE.v) * (lv - EASE.lo) / (EASE.hi - EASE.lo);
const STGMUL = 2;   // 一關一波後，每隻怪給的經驗、金幣加倍（關卡數也加倍，總量差不多）
function monStats(m, boss) {
  const job = monJob(m.n);
  const o = baseStats(job, m.lv, 'R', 0, 0, 1);
  let mul = { hp: 0.9, at: 0.85, df: 0.9 };
  if (m.elite) mul = { hp: 2.6, at: 1.3, df: 1.15 };
  if (boss === 1) mul = { hp: 8, at: 1.35, df: 1.25 };
  if (boss === 2) mul = { hp: 12, at: 1.55, df: 1.35 };
  const rk = (1 + Math.floor((m.lv - 1) / 5) * MRK) * (1 + SCALE.a * (m.lv - 1)) * (m.lv <= 3 ? 0.55 : m.lv <= 6 ? 0.8 : 1);
  const rd = (1 + Math.floor((m.lv - 1) / 5) * MRK) * (1 + SCALE.d * (m.lv - 1));
  const ez = easeOf(m.lv); o.hp *= mul.hp * rk * MONMUL.hp * ez; o.pa *= mul.at * rk * MONMUL.at * ez; o.ma *= mul.at * rk * MONMUL.at * ez; o.pd *= mul.df * rd; o.md *= mul.df * rd;
  for (const k of STATK) o[k] = Math.round(o[k]);
  o.fx = { crit: 0, lifesteal: 0, counter: 0, shield: 0, jobfx: {} };
  return { o, job };
}
// 過關獎勵（實際戰鬥或掃蕩）
// 關卡掉的碎片：六種職業平均給
function shardJob() { return pick(JOBKEYS); }
// 拉平後這一關該給的金幣：第 1 關至少等於上一區頭目關，之後在區內平均往上加
function stageGoldWant(r, s) { const base = stageGoldBase(r, s); if (r === 0) return base; const lo = stageGoldBase(r - 1, NSTG), hi = stageGoldBase(r, NSTG); return Math.max(base, lo + (hi - lo) * (s - 1) / (NSTG - 1)); }
// 一關的基本經驗（不含加成）
function stageExpBase(r, s) { let e = 0; for (const w of stageWaves0(r, s)) { for (const m of w.mobs) e += (6 + m.lv * 2.2) * (m.elite ? 3 : 1) * STGMUL; if (w.boss) e += (6 + w.boss.lv * 2.2) * (w.boss.big === 2 ? 25 : 15); } return e; }
// 一關的基本金幣（不含加成）：拿來算金幣曲線
const GOLDB = {};
function stageGoldBase(r, s) {
  const k = r + '-' + s; if (GOLDB[k] != null) return GOLDB[k];
  let g = 0; for (const w of stageWaves0(r, s)) { for (const m of w.mobs) g += (5 + m.lv * 3) * (m.elite ? 3 : 1) * STGMUL; if (w.boss) g += (5 + w.boss.lv * 3) * (w.boss.big === 2 ? 25 : 15); }
  return (GOLDB[k] = g);
}
function stageReward(r, s, info) {
  const lv = stageLv(r, s), g = { exp: 0, gold: 0, stone: 0, shard: {}, gshard: 0, gem: 0, gear: [], qitem: 0, pot: 0, medal: 0 };
  const waves = info.waves; let kills = 0;
  for (const w of waves) {
    for (const m of w.mobs) { kills++; const mul = (m.elite ? 3 : 1) * STGMUL; g.exp += (6 + m.lv * 2.2) * mul; g.gold += (5 + m.lv * 3) * mul; }
    if (w.boss) { const mul = w.boss.big === 2 ? 25 : 15; g.exp += (6 + w.boss.lv * 2.2) * mul; g.gold += (5 + w.boss.lv * 3) * mul; }
  }
  // 金幣曲線拉平：進到新區域收入不會掉。第 1 關至少等於上一區頭目關，之後在區內平均往上加到這區頭目關
  { const base = stageGoldBase(r, s), want = stageGoldWant(r, s); if (base > 0 && base < want) g.gold *= want / base; }
  const bonusGold = teamIds().some(id => id !== 'hero' && CMAP[id].trait === 'goldBonus') ? 1.15 : 1;
  const bonusDrop = teamIds().some(id => id !== 'hero' && CMAP[id].trait === 'dropBonus') ? 1.25 : 1;
  g.exp = Math.round(g.exp); g.gold = Math.round(g.gold * bonusGold);
  g.stone = Math.round(2 * rnd(0.5, 1.5) * (1 + r * 0.3));
  // 每場都掉碎片（蘑菇森林也掉：1～2 個；之後的區域越後面越多）
  { const n = ri(1, 2) + r; for (let i = 0; i < n; i++) { const j = shardJob(); g.shard[j] = (g.shard[j] || 0) + 1; } if (r > 0 && rand01() < 0.05) g.gshard++; }
  const eliteN = waves.reduce((a, w) => a + w.mobs.filter(m => m.elite).length, 0);
  if (r > 0) for (let i = 0; i < eliteN * 2; i++) { const j = shardJob(); g.shard[j] = (g.shard[j] || 0) + 1; }
  if (rand01() < 0.35 * bonusDrop) g.gear.push(makeGear(r));
  if (eliteN && rand01() < 0.5) g.gear.push(makeGear(r));
  const boss = waves.find(w => w.boss);
  if (boss) {
    g.gear.push(makeGear(r, { boss: 1 }));
    const key = stageKey(r, s);
    if (!S.prog.boss1[key] && !info.sweep) {
      g.first = 1; g.gem += s === NSTG ? 100 : 50;
      const n = (s === NSTG ? 20 : 10) * Math.max(1, r);
      const nf = r > 0 ? n : (s === NSTG ? 10 : 5);   // 蘑菇森林第一次打倒頭目：5 個（最後一關 10 個）
      for (let i = 0; i < nf; i++) { const j = shardJob(); g.shard[j] = (g.shard[j] || 0) + 1; }
      g.gshard += s === NSTG ? 2 : 1; g.pot += 2;
    } else if (r > 0) { for (let i = 0; i < 3 + r; i++) { const j = shardJob(); g.shard[j] = (g.shard[j] || 0) + 1; } }
  }
  if (rand01() < 0.5) g.qitem = ri(1, 2);
  g.kills = kills;
  return g;
}
function applyReward(r, s, g) {
  const ids = teamIds();
  const lvUp = {};
  g.acct = Math.round(g.exp * 1.5) + (g.first ? Math.round(g.exp * 3) : 0); g.pool = Math.round(g.exp * 6);
  const au = addAcct(g.acct); if (au) lvUp.acct = au; S.xpool += g.pool;
  S.cur.gold += g.gold; S.cur.stone += g.stone; S.cur.gem += g.gem; if (g.pot) { const x = addPot(g.pot); g.pool += x; g.pot = 0; }
  for (const j in g.shard) S.shard[j] += g.shard[j]; S.shard.g += g.gshard;
  S.qitem[r] += g.qitem;
  if (g.first) { S.prog.boss1[stageKey(r, s)] = 1; const gk = GSK_UNLOCK[stageKey(r, s)]; if (gk && !S.gsk.own.includes(gk)) { S.gsk.own.push(gk); g.newGsk = gk; } }
  return lvUp;
}
// 掃蕩次數：每天 5 次（通行證 15 次），可用寶石加購 3 次
const SWBUY = [20, 40, 60];
function swState() { const d = today(); if (!S.sw || S.sw.d !== d) S.sw = { d, used: 0, buy: 0 }; return S.sw; }
const swMax = () => (S.pass ? 15 : 5) + swState().buy;
const swLeft = () => Math.max(0, swMax() - swState().used);
function buySweep() {
  const w = swState(); if (w.buy >= SWBUY.length) return '今天已經買滿 3 次了';
  const c = SWBUY[w.buy]; if (S.cur.gem < c) return `寶石不足（需要 ${c}）`;
  S.cur.gem -= c; w.buy++; return '';
}
function sweep(r, s) {
  if (swLeft() < 1 && !(S.cur.swt > 0)) return { err: '今天的掃蕩次數用完了' };
  const st = S.prog.stars[stageKey(r, s)] || []; if (!(st[0] && st[1] && st[2])) return { err: '三星過關後才能掃蕩' };
  if (S.cur.swt > 0) S.cur.swt--; else swState().used++;
  passGain('sweep');
  const waves = stageWaves(r, s);
  const g = stageReward(r, s, { waves, sweep: 1 }); const lv = applyReward(r, s, g);
  qDaily('sweep', 1); battleQuests({ r, s, win: 1, waves, kills: g.kills, beasts: countBeasts(waves), elites: waves.reduce((a, w) => a + w.mobs.filter(m => m.elite).length, 0), boss: waves.some(w => w.boss), sweep: 1, gskUsed: 0, qitem: g.qitem });
  return { g, lv };
}
const countBeasts = waves => waves.reduce((a, w) => a + w.mobs.filter(m => isBeast(m.n)).length + (w.boss && isBeast(w.boss.n) ? 1 : 0), 0);
function starTotal(r) { let n = 0; for (let s = 1; s <= NSTG; s++) (S.prog.stars[stageKey(r, s)] || []).forEach(x => x && n++); return n; }
const STARREW = [{ need: 20, give: { gem: 50, pot: 2 } }, { need: 40, give: { gem: 100, gshard: 2 } }, { need: 60, give: { gem: 200, hcrys: 1 } }];
function claimStarRew(r, i) {
  const k = r + '-' + i; if (S.prog.starRew[k] || starTotal(r) < STARREW[i].need) return '';
  S.prog.starRew[k] = 1; giveBundle(STARREW[i].give); return bundleText(STARREW[i].give);
}
function giveBundle(b) { for (const k in b) { if (k === 'gshard') S.shard.g += b[k]; else if (k === 'pot') addPot(b[k]); else S.cur[k] = (S.cur[k] || 0) + b[k]; } }
const CURN = { gold: '金幣', gem: '寶石', medal: '冒險家勳章', hcrys: '主角結晶', gc: '公會幣', ptix: '高級招募券', ttix: '試煉次數券', gp: '協會點數', stone: '強化石', pot: '經驗', gshard: '通用碎片', hpS: '小紅藥水', hpL: '大紅藥水', swt: '掃蕩券', rcard: '改名卡' };
const potText = n => `經驗池 +${fmt(potXP() * n)}`;
const bundleText = b => Object.keys(b).map(k => k === 'pot' ? potText(b[k]) : `${CURN[k]} ×${b[k]}`).join('、');

// ---------- 任務 ----------
const NEWBIE = [
  { n: '村口的守門員', d: '完成第一場戰鬥', give: 'barton', chk: () => S.st.wins >= 1 },
  { n: '打鐵舖的學徒', d: '過蘑菇森林第 2 關', give: 'strong', chk: () => S.prog.clear['0-2'] },
  { n: '獵人的女兒', d: '擊倒 1 隻菁英怪（格子左上角有黑色三角形的敵人）', give: 'lily', chk: () => S.st.elites >= 1 },
  { n: '唸錯咒語的轉學生', d: '過蘑菇森林第 4 關', give: 'erin', chk: () => S.prog.clear['0-4'] },
  { n: '酒館開張', d: '湊滿 6 人隊伍', give: 'tavern', chk: () => teamIds().length >= 6 },
];
function mainQuests() {
  const out = [];
  for (let r = 0; r < 7; r++) {
    const R = REGIONS[r].n;
    out.push({ id: 'm' + r + 'a', n: `踏入${R}`, d: `過${R}第 1 關`, chk: () => S.prog.clear[stageKey(r, 1)], give: { gem: 20, gold: 500 * (r + 1) } });
    out.push({ id: 'm' + r + 'b', n: `${R}的守門人`, d: `擊倒第 ${MIDS} 關的${REGIONS[r].mid}`, chk: () => S.prog.clear[stageKey(r, MIDS)], give: { gem: 40, pot: 2 } });
    out.push({ id: 'm' + r + 'c', n: `${R}之王`, d: `擊倒第 ${NSTG} 關的${REGIONS[r].boss}`, chk: () => S.prog.clear[stageKey(r, NSTG)], give: { gem: 80, hcrys: 1 } });
    out.push({ id: 'm' + r + 'd', n: `征服${R}`, d: `${R}收集 40 顆星`, chk: () => starTotal(r) >= 40, give: { gem: 100, gshard: 2 } });
  }
  return out;
}
const MAINQ = mainQuests();
function curMain() { return MAINQ.filter(q => !S.q.main[q.id]).slice(0, 2); }
// 轉職任務
function jobQuest() {
  // 轉職只看等級：轉職任務已取消（等級到了就能轉職、進階、覺醒）
  return null;
  const h = S.hero;
  if (h.job === 'adv') return S.q.jobq.adv ? null : { key: 'adv', n: '冒險家的覺悟', d: '不使用守護技能，打倒蘑菇森林第 10 關的樹墩老大', v: 1, p: 0 };
  const tier = h.jt - 1; if (tier > 3) return null;
  const key = h.job + tier; if (S.q.jobq[key]) return null;
  const Q = JOBQ[h.job], v = Q.v[tier];
  return { key, n: Q.n, d: Q.d(v), v, p: S.q.jobp || 0, k: Q.k };
}
// 協會任務
function newGuildQ() { S.q.gn = (S.q.gn || 0) + 1; return seeded('gq' + S.q.gn, newGuildQ0); }
function newGuildQ0() {
  const maxR = highestRegion();
  const t = pick(GUILDQ), r = ri(Math.max(0, maxR - 1), maxR);
  return { k: t.k, r, v: t.v, p: 0, d: t.d(t.v, r), n: t.n, gp: 20 + r * 5, medal: rand01() < 0.25 ? 1 : 0 };
}
function highestRegion() { let r = 0; for (let i = 0; i < 7; i++) if (isOpen(i, 1)) r = i; return r; }
function guildFill() { let n = 0; while (S.q.guild.length < 3 && n++ < 50) { const q = newGuildQ(); if (!S.q.guild.some(x => x.k === q.k && x.r === q.r)) S.q.guild.push(q); } }
function resetPeriodic() {
  const d = today(), w = weekId();
  if (!S.q.daily || S.q.daily.d !== d) S.q.daily = { d, p: {}, got: {}, all: 0 };
  if (!S.q.weekly || S.q.weekly.d !== w) S.q.weekly = { d: w, p: {}, got: {}, all: 0 };
  qDaily('login', 1);
  trialReset();
}
function qDaily(k, n) { if (!S.q.daily) return; S.q.daily.p[k] = (S.q.daily.p[k] || 0) + n; }
function qWeekly(k, n) { if (!S.q.weekly) return; S.q.weekly.p[k] = (S.q.weekly.p[k] || 0) + n; }
const DAILYGIVE = { gold: 800, pot: 1 }, WEEKGIVE = { gem: 50, stone: 20 };
function claimDaily(k, week) {
  const Q = week ? S.q.weekly : S.q.daily, L = week ? WEEKLY : DAILY, q = L.find(x => x.k === k);
  if (!q || Q.got[k] || (Q.p[k] || 0) < q.v) return '';
  Q.got[k] = 1; const give = week ? WEEKGIVE : DAILYGIVE; giveBundle(give); if (!week) passGain('daily');
  const ax = Math.round(needAcct(acctLv()) * (week ? 0.3 : 0.06)); addAcct(ax);
  let t = bundleText(give) + `、帳號經驗 ${ax}`;
  if (!Q.all && L.every(x => Q.got[x.k] || (x.k === 'trial' && !trialUnlocked()))) { Q.all = 1; const b = week ? { gem: 300, gshard: 3, medal: 10 } : { gem: 60, medal: 2 }; giveBundle(b); t += '；全部完成獎勵：' + bundleText(b); }
  return t;
}
// 夥伴委託
function reqOf(id) { return REQ[id] && S.comps[id] && !(S.q.req[id] && S.q.req[id].done) ? REQ[id] : null; }
function reqEvent(k, n, extra) {
  for (const id in REQ) {
    const q = REQ[id]; if (!S.comps[id]) continue; const st = S.q.req[id] || (S.q.req[id] = { p: 0, done: 0 }); if (st.done) continue;
    if (q.k !== k) continue; if (q.r != null && extra && extra.r !== q.r) continue; if (q.item != null && extra && extra.item !== q.item) continue;
    st.p += n;
  }
}
function claimReq(id) {
  const q = REQ[id], st = S.q.req[id]; if (!q || !st || st.done) return '';
  let have = q.k === 'item' ? S.qitem[q.item] : st.p; if (have < q.v) return '';
  if (q.k === 'item') S.qitem[q.item] -= q.v;
  st.done = 1; S.cur.gp += 40; S.q.aff[id] = (S.q.aff[id] || 0) + 100; return '協會點數 ×40，好感度提升，解鎖了專屬小故事！';
}
// 戰鬥後的任務進度
function battleQuests(b) {
  if (!b.win) return;
  const used = b.gskUsed || 0;
  for (const q of S.q.guild) {
    if (q.k === 'kill' && b.r === q.r) q.p += b.kills;
    if (q.k === 'elite') q.p += b.elites;
    if (q.k === 'twoArc' && !b.sweep && teamIds().filter(id => jobOf(id) === 'arc').length >= 2) q.p++;
    if (q.k === 'fastWave') q.p += b.fastWaves || 0;
    if (q.k === 'noGsk' && !b.sweep && used === 0) q.p++;
    if (q.k === 'onlyR' && !b.sweep && teamIds().every(id => id === 'hero' || CMAP[id].r === 'R')) q.p++;
    if (q.k === 'clear') q.p++;
    q.p = Math.min(q.p, q.v);
  }
  if (b.r != null && b.qitem) { const g = S.q.guild.find(q => q.k === 'collect' && q.r === b.r); if (g) g.p = Math.min(g.v, g.p + b.qitem); }
  reqEvent('kill', b.kills, { r: b.r }); reqEvent('beast', b.beasts || 0); reqEvent('battle', 1); reqEvent('clearR', 1, { r: b.r });
  if (b.boss) { reqEvent('boss', 1); if (b.s === NSTG) qWeekly('boss', 1); }
  qDaily('battle', 1);
  S.st.wins++; S.st.elites += b.elites || 0;
  achCheck();
}
function claimGuild(i) {
  const q = S.q.guild[i]; if (!q || q.p < q.v) return '';
  // 協會任務每次都給 1 個勳章，每天最多 5 個
  const md = (S.q.daily.gm || 0) < 5 ? 1 : 0; S.q.daily.gm = (S.q.daily.gm || 0) + md;
  S.cur.gp += q.gp; S.cur.medal += md; S.q.guild.splice(i, 1); guildFill(); qDaily('guild', 1); qWeekly('guild', 1);
  return `協會點數 ×${q.gp}` + (md ? '、冒險家勳章 ×1' : '');
}
function rerollGuild(i) { if (S.cur.gold < 300) return '金幣不足'; spend(300); S.q.guild.splice(i, 1); guildFill(); return ''; }
function buyShop(id, job) {
  const it = GSHOP.find(x => x.id === id); if (S.cur.gp < it.c) return '協會點數不足';
  S.cur.gp -= it.c; if (it.pick) S.shard[job] += 5; else giveBundle(it.give); return '';
}
// 成就
function achProg(a) {
  switch (a.k) {
    case 'owned': return Object.keys(S.comps).length;
    case 'rank': return S.hero.rank;
    case 'apt5': return Object.values(S.comps).some(c => c.apt >= 5) ? 1 : 0;
    case 'enh15': return Object.values(S.items).some(i => i.enh >= 15) ? 1 : 0;
    case 'fullRegion': return [0, 1, 2, 3, 4, 5, 6].some(r => starTotal(r) >= NSTG * 3) ? 1 : 0;
    default: return S.st[a.k] || 0;
  }
}
function achCheck() { }
function claimAch(id) {
  const a = ACH.find(x => x.id === id); if (!a || S.q.ach[id] || achProg(a) < a.v) return '';
  S.q.ach[id] = 1; S.cur.medal += a.m; return `冒險家勳章 ×${a.m}` + (a.t ? `，獲得稱號「${a.t}」` : '');
}
function newbieCheck() {
  const q = NEWBIE[S.q.nb]; if (!q || !q.chk()) return null;
  return q;
}
function claimNewbie() {
  const q = newbieCheck(); if (!q) return null;
  S.q.nb++;
  if (q.give === 'tavern') { S.first = { done: 0, rolls: [] }; S.cur.gem += 100; S.cur.gold += 3000; return { tavern: 1 }; }
  grant([q.give]);
  autoEquip(q.give);
  return { comp: q.give };
}
function claimMain(id) { const q = MAINQ.find(x => x.id === id); if (!q || S.q.main[id] || !q.chk()) return ''; S.q.main[id] = 1; giveBundle(q.give); return bundleText(q.give); }
function qEvent() { }

// 一鍵上陣：主角留在原本的格子，其他 5 人挑戰力最高的，依職業排位置
function autoTeam() {
  const old = S.team.slice();
  const pickN = Object.keys(S.comps).sort((a, b) => power(b) - power(a)).slice(0, TEAM_MAX - 1);
  const t = Array(9).fill(null);
  const hp = old.indexOf('hero'); t[hp >= 0 ? hp : 1] = 'hero';
  // 前排職業先排，前排才不會被後排職業佔走
  pickN.sort((a, b) => JOBCOL[jobOf(a)][0] - JOBCOL[jobOf(b)][0]);
  for (const id of pickN) { const p = freeCellFor(id, t); if (p >= 0) t[p] = id; }
  const changed = t.filter(id => id && !old.includes(id)).length;
  S.team = t; return { old, changed };
}
// 冒險這件小事 — 商店、裝備抽獎、職業週、每日特價、限時禮包、通行證、儲值
// 時間：有連上伺服器就用伺服器時間（CLOUD.off 是手機和伺服器的時差），改手機時間沒有用
const NOW = () => Date.now() + (typeof CLOUD !== 'undefined' ? CLOUD.off : 0);
const DAYMS = 864e5;

// ---------- 共用 ----------
// 目前打到的區域（價格、裝備等級都看這個）
function curRegion() { for (let r = 6; r > 0; r--) if (isOpen(r, 1)) return r; return 0; }
// 這個區域打一場大約拿多少金幣：價格的基準
const battleGold = r => Math.round(10 * (5 + 3 * (r * 15 + 8)));
// 每日／每週限購次數
function lim(k, week) {
  const d = week ? weekId() : today(); S.buy = S.buy || {};
  const b = S.buy[week ? 'w' : 'd']; if (!b || b.at !== d) S.buy[week ? 'w' : 'd'] = { at: d, n: {} };
  return S.buy[week ? 'w' : 'd'].n;
}
const boughtN = (k, week) => lim(k, week)[k] || 0;
function addBought(k, week) { const n = lim(k, week); n[k] = (n[k] || 0) + 1; }
function payCur(cur, c) { if ((S.cur[cur] || 0) < c) return (CURN[cur] || cur) + '不足'; if (cur === 'gold') spend(c); else S.cur[cur] -= c; return ''; }
// 給東西：bundle 裡可以有 cur 欄位、shard_<job>、gshard、crys_<id>、gcrys_<R/SR/SSR>、hpS／hpL、swt（掃蕩券）、rcard（改名卡）
function giveAny(b) {
  for (const k in b) {
    const v = b[k];
    if (k === 'gshard') S.shard.g += v;
    else if (k.startsWith('shard_')) S.shard[k.slice(6)] += v;
    else if (k.startsWith('crys_')) S.crys[k.slice(5)] = (S.crys[k.slice(5)] || 0) + v;
    else if (k.startsWith('gcrys_')) S.gcrys[k.slice(6)] += v;
    else if (k === 'pot') addPot(v);
    else S.cur[k] = (S.cur[k] || 0) + v;
  }
}
const ITEMN = { hpS: '小紅藥水', hpL: '大紅藥水', swt: '掃蕩券', rcard: '改名卡' };
function anyName(k) {
  if (CURN[k]) return CURN[k]; if (ITEMN[k]) return ITEMN[k];
  if (k.startsWith('shard_')) return JOBS[k.slice(6)].n + '碎片';
  if (k.startsWith('crys_')) return CMAP[k.slice(5)].n + '的結晶';
  if (k.startsWith('gcrys_')) return k.slice(6) + ' 通用結晶';
  return k;
}
const anyText = b => Object.keys(b).map(k => k === 'pot' ? potText(b[k]) : `${anyName(k)} ×${fmt(b[k])}`).join('、');

// ---------- 一般商店（金幣） ----------
// p：價格是「這個區域打一場的金幣」的幾倍；lim：每日限購（0 = 不限）
const NSHOP = [
  { id: 'hpS', n: '小紅藥水', d: '戰鬥中全隊回復 15% 血量', p: 0.5, lim: 0, give: { hpS: 1 } },
  { id: 'hpL', n: '大紅藥水', d: '戰鬥中全隊回復 35% 血量', p: 1.2, lim: 0, give: { hpL: 1 } },
  { id: 'pot', n: '經驗 1 份', d: '直接加進經驗池', p: 1.5, lim: 5, give: { pot: 1 } },
  { id: 'stone', n: '強化石 ×5', d: '強化裝備用', p: 0.8, lim: 5, give: { stone: 5 } },
  { id: 'jshard', n: '職業碎片 ×1（自選）', d: '升階材料', p: 1.5, lim: 2, pick: 1 },
  { id: 'swt', n: '掃蕩券', d: '掃蕩時優先使用，不消耗每日掃蕩次數', p: 2, lim: 3, give: { swt: 1 } },
];
const nPrice = it => Math.round(battleGold(curRegion()) * it.p / 10) * 10;
function buyN(id, job) {
  const it = NSHOP.find(x => x.id === id); if (!it) return '沒有這個商品';
  if (it.lim && boughtN('n_' + id) >= it.lim) return '今天已經買滿了';
  const e = payCur('gold', nPrice(it)); if (e) return e;
  if (it.lim) addBought('n_' + id);
  if (it.pick) S.shard[job] += 1; else giveAny(it.give);
  return '';
}

// ---------- 寶石商店 ----------
const GEMSHOP = [
  { id: 'goldbag', n: '金幣袋', d: '金幣數量跟著目前區域增加', c: 50, lim: 3 },
  { id: 'pot10', n: '經驗 ×10 份', c: 80, lim: 2, give: { pot: 10 } },
  { id: 'stone30', n: '強化石 ×30', c: 80, lim: 2, give: { stone: 30 } },
  { id: 'jshard5', n: '職業碎片 ×5（自選）', c: 120, lim: 3, pick: 1 },
  { id: 'gshard', n: '通用碎片 ×1', c: 150, lim: 2, give: { gshard: 1 } },
  { id: 'rcard', n: '改名卡', d: '改名用，每張固定 100 寶石', c: 100, lim: 0, give: { rcard: 1 } },
];
const goldBag = () => battleGold(curRegion()) * 5;
function buyGem(id, job) {
  const it = GEMSHOP.find(x => x.id === id); if (!it) return '沒有這個商品';
  if (it.lim && boughtN('g_' + id) >= it.lim) return '今天已經買滿了';
  const e = payCur('gem', it.c); if (e) return e;
  if (it.lim) addBought('g_' + id);
  if (id === 'goldbag') S.cur.gold += goldBag();
  else if (it.pick) S.shard[job] += 5; else giveAny(it.give);
  return '';
}
// 專屬結晶：任何夥伴都能買（包含還沒擁有的）
const CRYSP = { R: 20, SR: 150, SSR: 600 }, CRYSLIM = { R: 0, SR: 10, SSR: 5 };
function buyCrys(id, n) {
  const r = CMAP[id].r; n = n || 1;
  if (CRYSLIM[r] && boughtN('c_' + r, 1) + n > CRYSLIM[r]) return `${r} 結晶這週最多買 ${CRYSLIM[r]} 個（還能買 ${CRYSLIM[r] - boughtN('c_' + r, 1)} 個）`;
  const e = payCur('gem', CRYSP[r] * n); if (e) return e;
  for (let i = 0; i < n; i++) addBought('c_' + r, 1);
  S.crys[id] = (S.crys[id] || 0) + n; return '';
}
// 合成：集滿專屬結晶就能得到這個夥伴；通用結晶最多補一半
const SYNTH = { R: 10, SR: 20, SSR: 40 };
function synthInfo(id) {
  const r = CMAP[id].r, need = SYNTH[r], own = S.crys[id] || 0, gUse = Math.min(S.gcrys[r], Math.floor(need / 2), Math.max(0, need - own));
  return { need, own, gUse, ok: !S.comps[id] && own + gUse >= need, owned: !!S.comps[id] };
}
function synth(id) {
  const i = synthInfo(id); if (i.owned) return '已經有這個夥伴了'; if (!i.ok) return `結晶不足（需要 ${i.need} 個，通用結晶最多補一半）`;
  const useOwn = Math.min(i.own, i.need), useG = i.need - useOwn;
  S.crys[id] -= useOwn; S.gcrys[CMAP[id].r] -= useG;
  S.comps[id] = { lv: 1, exp: 0, rank: 0, apt: 0, gear: {} }; achCheck(); return '';
}

// ---------- 改名 ----------
// 第 1 次免費，之後第 2 次 1 張、第 3 次 2 張……最多 10 張
const renameCost = () => Math.min(10, S.renames || 0);
function rename(n) {
  n = String(n || '').trim(); if (!n) return '請輸入名字'; if (n.length > 8) return '名字最多 8 個字'; if (n === S.name) return '跟現在的名字一樣';
  const c = renameCost(); if ((S.cur.rcard || 0) < c) return `需要 ${c} 張改名卡（有 ${S.cur.rcard || 0} 張）`;
  S.cur.rcard = (S.cur.rcard || 0) - c; S.renames = (S.renames || 0) + 1; S.name = n; return '';
}

// ---------- 職業週 ----------
// 6 個職業每週一輪；GM 之後可以手動開（S.evt.jobs）
const WEEK0 = Date.UTC(2026, 11, 21);   // 2026-12-21 星期一：騎士週
function weekJobs() {
  if (S && S.evt && S.evt.jobs && S.evt.until > NOW()) return S.evt.jobs;
  const w = Math.floor((gday().getTime() - WEEK0) / (7 * DAYMS));
  return [JOBKEYS[((w % 6) + 6) % 6]];
}
function weekEnd() { const d = gday(); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + 7) - 4 * 3600e3; }
const isWeekJob = j => weekJobs().includes(j);
// 招募機率：該職業的 SR、SSR 每隻機率加倍，總機率因此變高
// 高級招募（常駐池）：職業週只把機率集中到該職業的角色身上，SSR、SR 的總機率不變
function pullRates(premium) {
  const pool = premium ? POOLP : POOLN, base = premium ? { SSR: GACHA.ssr, SR: 1 - GACHA.ssr } : { SR: 0.05 }, out = {};
  for (const r of Object.keys(base)) {
    const list = pool.filter(c => c.r === r);
    if (premium) { const w = c => isWeekJob(c.job) ? 2 : 1, tot = list.reduce((a, c) => a + w(c), 0); out[r] = list.map(c => [c.id, base[r] * w(c) / tot]); }
    else { const each = base[r] / list.length; out[r] = list.map(c => [c.id, each * (isWeekJob(c.job) ? 2 : 1)]); }
  }
  return out;
}
function rateSum(premium) { const o = pullRates(premium); const s = {}; for (const r in o) s[r] = o[r].reduce((a, x) => a + x[1], 0); return s; }

// ---------- 裝備抽獎 ----------
// 金幣池：普通～稀有，十連保底 1 件稀有，每天最多 30 抽
// 寶石池：稀有～傳說（傳說 5%），連續 50 抽沒有傳說第 50 抽必出
// 指定職業：價格 ×1.5，抽到的每一件都是該職業專屬
const GPOOL = { gold: { q: [0.6, 0.3, 0.1, 0], day: 30 }, gem: { q: [0, 0, 0.95, 0.05], one: 80, ten: 720, pity: 50 } };
const gearGoldPrice = () => Math.round(battleGold(curRegion()) * 1.5 / 10) * 10;
function gachaPrice(pool, n, job) {
  const one = pool === 'gold' ? gearGoldPrice() : GPOOL.gem.one;
  let c = n === 10 ? (pool === 'gold' ? Math.round(one * 9) : GPOOL.gem.ten) : one;
  if (job) c = Math.round(c * 1.5); return c;
}
function rollGear(pool, job, forceQ) {
  const tier = curRegion();
  let j = job;
  if (!j) { const w = JOBKEYS.map(k => isWeekJob(k) ? 2 : 1), tot = w.reduce((a, b) => a + b, 0); let x = rand01() * tot; j = JOBKEYS.find((k, i) => (x -= w[i]) < 0) || JOBKEYS[0]; }
  const qs = GPOOL[pool].q.slice();
  if (pool === 'gem' && isWeekJob(j)) { qs[3] *= 2; qs[2] = 1 - qs[3]; }   // 職業週：該職業傳說機率加倍
  let q = forceQ; if (q == null) { let x = rand01(); q = 0; for (let i = 0; i < 4; i++) { if (x < qs[i]) { q = i; break; } x -= qs[i]; q = i; } }
  return makeGear(tier, { job: j, jobRate: job ? 1 : 0.35, q });
}
function gearPull(pool, n, job) {
  if (pool === 'gold' && boughtN('gg') + n > GPOOL.gold.day) return { err: `金幣池今天最多抽 ${GPOOL.gold.day} 次（還能抽 ${GPOOL.gold.day - boughtN('gg')} 次）` };
  const e = payCur(pool === 'gold' ? 'gold' : 'gem', gachaPrice(pool, n, job)); if (e) return { err: e };
  const out = [];
  for (let i = 0; i < n; i++) {
    let force = null;
    if (pool === 'gem') { S.gpity = (S.gpity || 0) + 1; if (S.gpity >= GPOOL.gem.pity) force = 3; }
    const it = rollGear(pool, job, force);
    if (pool === 'gem' && it.q === 3) S.gpity = 0;
    out.push(it);
  }
  if (pool === 'gold') { for (let i = 0; i < n; i++) addBought('gg'); if (n === 10 && !out.some(it => it.q >= 2)) { delete S.items[out[9].uid]; out[9] = rollGear('gold', job, 2); } }
  return { items: out };
}

// ---------- 每日特價 ----------
// 6 格：第 1 格免費三選一、2～4 格金幣、5～6 格寶石，都打 5～7 折，每格買 1 次
const DEALFREE = () => { const g = battleGold(curRegion()); return [{ gold: g * 2 }, { pot: 2 }, { stone: 10 }, { hpS: 3 }, { hpL: 1 }, { gshard: 1 }]; };
const REFRESH = [0, 20, 40, 80, 160];
function dealGen(keepFree) { S.dealN = (S.dealN || 0) + 1; return seeded('dl' + S.dealN, () => dealGen0(keepFree)); }
function dealGen0(keepFree) {
  const off = () => pick([0.5, 0.6, 0.7]);
  const goldItems = NSHOP.filter(x => !x.pick).map(x => ({ give: x.give, c: nPrice(x) * 3, n: x.n + ' ×3' }));
  const slots = [];
  slots.push(keepFree || { free: 1, opts: DEALFREE().sort(() => rand01() - 0.5).slice(0, 3), got: 0 });
  for (let i = 0; i < 3; i++) { const b = pick(goldItems), o = off(); slots.push({ n: b.n, give: Object.fromEntries(Object.entries(b.give).map(([k, v]) => [k, v * 3])), cur: 'gold', c0: b.c, c: Math.round(b.c * o / 10) * 10, off: o, got: 0 }); }
  for (let i = 0; i < 2; i++) {
    const o = off(); let s;
    const x = rand01();
    if (x < 0.4) {
      // 結晶：職業週的職業比較容易出現
      const r = rand01() < 0.2 ? 'SSR' : 'SR', wj = weekJobs();
      let list = POOLP.filter(c => c.r === r); const fav = list.filter(c => wj.includes(c.job)); if (fav.length && rand01() < 0.5) list = fav;
      const c = pick(list), k = r === 'SSR' ? 2 : 5;
      s = { n: `${c.n}的結晶 ×${k}`, give: { ['crys_' + c.id]: k }, c0: CRYSP[r] * k };
    } else { const g = pick(GEMSHOP.filter(x => !x.pick && x.id !== 'rcard')); s = { n: g.n, give: g.give || { gold: goldBag() }, c0: g.c }; }
    s.cur = 'gem'; s.c = Math.round(s.c0 * o); s.off = o; s.got = 0; slots.push(s);
  }
  return slots;
}
function deals() {
  const d = today();
  if (!S.deal || S.deal.at !== d) S.deal = { at: d, ref: 0, slots: dealGen() };
  return S.deal;
}
function dealFree(i) { const D = deals(), s = D.slots[0]; if (s.got) return '今天已經領過了'; s.got = 1; s.pick = i; giveAny(s.opts[i]); return ''; }
function dealBuy(i) {
  const D = deals(), s = D.slots[i]; if (!s || s.free) return ''; if (s.got) return '這格已經買過了';
  const e = payCur(s.cur, s.c); if (e) return e; s.got = 1; giveAny(s.give); return '';
}
function dealRefresh() {
  const D = deals(); if (D.ref >= REFRESH.length) return '今天的刷新次數用完了';
  const c = REFRESH[D.ref]; if (c) { const e = payCur('gem', c); if (e) return e; }
  D.ref++; D.slots = dealGen(D.slots[0]); return '';
}

// ---------- 限時禮包 ----------
// 成長、新區域：寶石買；新手、節日：真錢（帳號和 GM 系統做好之後由 GM 處理）
// 每個禮包有 2～3 種內容可以選
function growPack(lv) {
  const r = curRegion(), g = battleGold(r);
  return [
    { n: '戰鬥包', give: { stone: 20 + lv, hpL: 3, gold: g * 4 } },
    { n: '培養包', give: { pot: 6 + Math.round(lv / 10), gshard: 1, gold: g * 3 } },
    { n: '碎片包', give: { gshard: 2, gold: g * 2 }, shard: 10 },
  ];
}
const PACKDEF = {
  g20: { n: '成長禮包・20 等', h: 48, c: 120, opts: () => growPack(20) },
  g40: { n: '成長禮包・40 等', h: 48, c: 240, opts: () => growPack(40) },
  g60: { n: '成長禮包・60 等', h: 48, c: 360, opts: () => growPack(60) },
  gjob: { n: '轉職禮包', h: 48, c: 200, opts: () => growPack(30) },
  newbie: { n: '新手禮包', h: 24 * 7, money: 90, d: '寶石 600、自選 SR 夥伴 1 隻、金幣 20,000' },
};
for (let r = 1; r < 7; r++) PACKDEF['r' + r] = { n: `新區域禮包・${REGIONS[r].n}`, h: 72, c: 150 + 50 * r, region: r };
function packCheck() {
  if (!S || !S.introDone) return;
  S.packs = S.packs || {}; const P = S.packs, now = NOW();
  const add = k => { if (!P[k]) P[k] = { until: now + PACKDEF[k].h * 3600e3, got: 0 }; };
  if (!S.born) S.born = now; if (!P.newbie) P.newbie = { until: S.born + PACKDEF.newbie.h * 3600e3, got: 0 };
  for (const lv of [20, 40, 60]) if (acctLv() >= lv) add('g' + lv);
  if (S.hero.job !== 'adv') add('gjob');
  for (let r = 1; r < 7; r++) if (isOpen(r, 1)) add('r' + r);
}
const packLive = () => Object.keys(S.packs || {}).filter(k => PACKDEF[k] && !S.packs[k].got && S.packs[k].until > NOW());
function packOpts(k) {
  const d = PACKDEF[k]; if (d.opts) return d.opts();
  if (d.region) { const g = battleGold(d.region); return [{ n: '武器包', gear: 1, give: { pot: 5, gold: g * 3 } }, { n: '材料包', give: { stone: 40, pot: 8, gold: g * 4 } }]; }
  return [];
}
function buyPack(k, i, job) {
  const d = PACKDEF[k], P = S.packs[k]; if (!P || P.got || P.until <= NOW()) return '這個禮包已經過期了';
  if (d.money) return 'money';
  const o = packOpts(k)[i]; if (!o) return '請先選一種內容';
  const e = payCur('gem', d.c); if (e) return e;
  P.got = 1; giveAny(o.give);
  if (o.shard) S.shard[job || pick(JOBKEYS)] += o.shard;
  if (o.gear) makeGear(d.region, { job: job || pick(JOBKEYS), jobRate: 1, q: 3, slot: 'wpn' });
  return '';
}

// ---------- 儲值方案（目前由 GM 手動加值） ----------
const TOPUP = [
  { id: 't30', n: '一小袋寶石', p: 30, gem: 60 }, { id: 't150', n: '一袋寶石', p: 150, gem: 330 }, { id: 't490', n: '一箱寶石', p: 490, gem: 1100 },
  { id: 't990', n: '一大箱寶石', p: 990, gem: 2300 }, { id: 't2990', n: '一寶箱寶石', p: 2990, gem: 7200 },
];
const MONTHCARD = { p: 150, now: 300, daily: 100, days: 30 };
// GM 加值時呼叫（帳號系統做好之後由伺服器執行）
function topupGrant(id) {
  S.paid = S.paid || {}; const t = TOPUP.find(x => x.id === id); if (!t) return '';
  const dbl = !S.paid[id]; S.paid[id] = (S.paid[id] || 0) + 1; S.cur.gem += t.gem * (dbl ? 2 : 1); return dbl ? '首次購買雙倍' : '';
}
function monthCardGrant() { const now = NOW(), m = S.mcard; const from = m && m.until > now ? m.until : now; S.mcard = { until: from + MONTHCARD.days * DAYMS, last: m ? m.last : '' }; S.cur.gem += MONTHCARD.now; }
function monthCardClaim() { const m = S.mcard; if (!m || m.until <= NOW()) return '沒有有效的月卡'; if (m.last === today()) return '今天已經領過了'; m.last = today(); S.cur.gem += MONTHCARD.daily; return ''; }

// ---------- 通行證 ----------
// 一季 30 天、30 級，每級 100 經驗；進階線之後由 GM 開通（NT$290）
// 第 30 級：這一季只有一個職業有限定造型；不是這個職業的玩家可以改拿補償
const SEASON0 = Date.UTC(2026, 11, 1, 4) - 8 * 3600e3, PASSLV = 30, PASSXP = 100;
const seasonId = () => Math.floor((NOW() - SEASON0) / (30 * DAYMS));
const seasonEnd = () => SEASON0 + (seasonId() + 1) * 30 * DAYMS;
const seasonJob = sid => JOBKEYS[((sid == null ? seasonId() : sid) % 6 + 6) % 6];
const PASSXPG = { win: 8, sweep: 4, daily: 15 };
function pass() {
  const sid = seasonId();
  if (!S.pass || S.pass.sid !== sid) S.pass = { sid, xp: 0, prem: S.pass && S.pass.sid === sid ? S.pass.prem : 0, f: {}, p: {} };
  return S.pass;
}
const passLv = () => Math.min(PASSLV, Math.floor(pass().xp / PASSXP));
function passGain(k, n) { if (!S || !S.introDone) return; pass().xp += (PASSXPG[k] || 0) * (n || 1); }
// 每 5 級是自選箱
function passRew(lv, prem) {
  const g = battleGold(curRegion());
  if (!prem) {
    if (lv % 5 === 0) return { pick: [{ stone: 20 }, { pot: 5 }, { gshard: 1 }], n: '自選箱' };
    return [{ gold: g * 2 }, { stone: 5 }, { pot: 2 }, { hpS: 2 }][lv % 4];
  }
  if (lv === PASSLV) return { skin: 1, n: `${JOBS[seasonJob()].n}限定造型` };
  if (lv % 10 === 0) return { gcrys_SSR: 1 };
  if (lv % 5 === 0) return { pick: 'crys', n: '自選結晶箱（SR 5 個或 SSR 2 個）' };
  return [{ gem: 60 }, { stone: 15 }, { pot: 5 }, { gem: 40 }, { gshard: 1 }][lv % 5];
}
// o：自選箱選第幾個；cid：結晶箱選哪個夥伴；alt：非本季職業選補償（SSR 結晶 20 個）
function passClaim(lv, prem, o) {
  const P = pass(); o = o || {};
  if (lv > passLv()) return '等級還不夠'; if (prem && !P.prem) return '要先開通進階線';
  const box = prem ? P.p : P.f; if (box[lv]) return '已經領過了';
  const r = passRew(lv, prem);
  if (r.skin) {
    if (o.alt) { if (!o.cid || CMAP[o.cid].r !== 'SSR') return '請選一隻 SSR 夥伴'; S.crys[o.cid] = (S.crys[o.cid] || 0) + 20; }
    else { S.skins = S.skins || []; const key = `skin${P.sid}_${seasonJob(P.sid)}`; if (!S.skins.includes(key)) S.skins.push(key); }
  } else if (r.pick === 'crys') { if (!o.cid) return '請選一隻夥伴'; const k = CMAP[o.cid].r === 'SSR' ? 2 : 5; S.crys[o.cid] = (S.crys[o.cid] || 0) + k; }
  else if (r.pick) { if (o.i == null) return '請先選一樣'; giveAny(r.pick[o.i]); }
  else giveAny(r);
  box[lv] = 1; return '';
}
function passBuyLv() {
  const P = pass(); if (passLv() >= PASSLV) return '已經滿級了';
  const e = payCur('gem', 100); if (e) return e; P.xp = (passLv() + 1) * PASSXP; return '';
}
// 造型：只改外觀；過季不復刻（暫定）
const skinName = k => { const m = /^skin(\d+)_(\w+)$/.exec(k); return m ? `第 ${+m[1] + 1} 季・${JOBS[m[2]].n}限定造型` : k; };
const skinJob = k => (/^skin\d+_(\w+)$/.exec(k) || [])[1];
// 冒險這件小事 — 即時戰鬥引擎
// 位置：九宮格 0～8，排 = floor(pos/3)（0 前、1 中、2 後），路 = pos%3（0 上、1 中、2 下）
// 頭目 big=1（中頭目）/2（區域頭目）固定站中排中路（pos 4），算整個中排、每一路都打得到
let B = null;
const WAVE_T = 90;
// 怪物的攻擊倍率 atMul 乘在物攻、魔攻上（原本寫成不存在的 at，從來沒生效）
function mkUnit(side, id, pos) {
  let st, job, n, rar = 'R', trait = null, ult = null, beast = false, big = 0, elite = 0, line = '';
  if (side === 0) {
    st = charStats(id); job = jobOf(id); n = nameOf(id); rar = rarOf(id);
    if (id !== 'hero') { const c = CMAP[id]; ult = c.ult || JOBULT[job]; line = c.line; } else ult = JOBULT[job];   // 夥伴的特色、大招改由技能（skill.js）處理
  } else {
    const m = id; const r = monStats(m, m.big || 0); st = r.o; if (m.hpMul) st.hp = Math.round(st.hp * m.hpMul); if (m.atMul) { st.pa = Math.round(st.pa * m.atMul); st.ma = Math.round(st.ma * m.atMul); } job = r.job; n = m.n; beast = isBeast(m.n); big = m.big || 0; elite = m.elite || 0;
    ult = big ? 'bossBlast' : JOBULT[job];
  }
  const u = {
    side, id: side === 0 ? id : null, lv: side === 0 ? charOf(id).lv : id.lv, n, job, pos, rar, trait, ult, line, beast, big, elite,
    hp: st.hp, mhp: st.hp, st, energy: big ? 0 : brange(0, 20), next: brange(0.3, 1.6), alive: true,
    buffs: [], shield: 0, dot: [], stun: 0, slow: 0, freeze: 0, confuse: 0, charge: 0, flash: 0, atkStack: 0, shots: 0,
    rank: side === 0 ? RANKN[charOf(id).rank] : RANKN[clamp(Math.floor((st && id.lv - 1) / 5), 0, 20)],
  };
  if (side === 1) u.rank = RANKN[clamp(Math.floor((id.lv - 1) / 5), 0, 20)];
  if (st.fx && st.fx.shield) u.shield += u.mhp * 0.15 * st.fx.shield;
  if (side === 0) { u.fac = facOf(id); skInit(u); } else monInit(u, id);
  return u;
}
const TICK = 0.05;
const ENERGY_SEC = 5, ENERGY_SEC_BOSS = 4, ENERGY_HIT = 2;   // 大招能量：每秒、每次出手   // 戰鬥固定每步 0.05 秒（手機卡頓也不會跳步，伺服器重播才會一樣）
function startBattle(r, s, seed, tr) {
  const waves = tr && tr.k === 'arena' ? [{ mobs: [] }] : tr ? trialWaves(tr.k, tr.lv) : stageWaves(r, s);
  B = {
    rs: seed != null ? seed >>> 0 : (rand01() * 4294967296) >>> 0, tick: 0, inp: [], acc: 0,
    r, s, waves, wi: 0, t: 0, wt: 0, over: 0, win: 0, log: [], last: '', hl: {}, gcd: {}, gUsed: 0, spd: S.set.spd || 1,
    trial: tr || null, tl: tr && DMGMODE[tr.k] ? TRIAL_GOLD_T : WAVE_T, heroes: [], foes: [], deaths: 0, heroDied: 0, waveTimes: [], minRatio: 1, eliteKilled: 0, kills: 0, beasts: 0, bossKilled: 0,
    hero: { dealt: 0, taken: 0, healed: 0, crit: 0, backKill: 0, multiHit: 0 }, potUsed: 0, potCd: 0, poisoned: 0, gEffects: [], pause: 0, gap: 0, fx: [],
  };
  S.team.forEach((id, i) => { if (id) B.heroes.push(mkUnit(0, id, i)); });
  B.size = B.heroes.length; B.onlyR = teamIds().every(id => id === 'hero' || CMAP[id].r === 'R');
  B.jobs = new Set(teamIds().map(jobOf));
  for (const u of B.heroes) skRun(u, 'start');   // 開場被動
  bondApply(); facApply();
  spawnWave();
  if (tr && tr.k === 'arena') { B.tl = ARENA_T; arenaFoes(tr.snap); }
  return B;
}
// 敵人自動排位：耐打的放前排、遠程和法術放後排、盜賊放中排；同一排先放中路
const MONCOL = { kni: [0, 1, 2], war: [0, 1, 2], adv: [0, 1, 2], rog: [1, 0, 2], arc: [2, 1, 0], mag: [2, 1, 0], sag: [2, 1, 0] };
function autoPlace(ms, taken) {
  const used = new Set(taken || []), out = [];
  for (const m of ms) {
    let p = -1;
    for (const c of MONCOL[monJob(m.n)]) { for (const l of [1, 0, 2]) if (!used.has(c * 3 + l)) { p = c * 3 + l; break; } if (p >= 0) break; }
    if (p < 0) continue; used.add(p); out.push([m, p]);
  }
  return out;
}
function spawnWave() {
  const w = B.waves[B.wi]; B.foes = []; B.wt = 0; B.bossAlone = 0;
  if (w.boss) {
    // 頭目站中排中路，小怪站在頭目前面（前排）幫忙擋
    const mob = w.mobs.slice(0, 3), lanes = mob.length === 1 ? [1] : mob.length === 2 ? [0, 2] : [0, 1, 2];
    mob.forEach((m, i) => B.foes.push(mkUnit(1, m, lanes[i])));
    B.foes.push(mkUnit(1, w.boss, 4));
    logp(`${w.boss.n}出現了！`, 1);
  } else autoPlace(w.mobs).forEach(([m, p]) => B.foes.push(mkUnit(1, m, p)));
  for (const h of B.heroes) { h.buffs = h.buffs.filter(b => b.aura); h.next = brange(0.2, 1.2); h.charge = 0; h.stun = h.freeze = h.confuse = 0; h._shd = 0; }
}
const alive = a => a.filter(u => u.alive);
const colOf = u => u.big ? 1 : Math.floor(u.pos / 3);   // 開場的格子（只用在統計）
// 前排、後排、哪一路：全部看「現在站的位置」（引擎座標 x 8～192，y 約 0／40／80 是上中下三路）
const posX = u => u.x != null ? u.x : homeE(u).x, posY = u => u.y != null ? u.y : homeE(u).y;
const laneOf = u => u.big ? -1 : posY(u) < 20 ? 0 : posY(u) < 60 ? 1 : 2;   // -1：頭目，每一路都算
// 一邊的「戰線」：離對方最近的那個人的 x
function lineX(list) { const al = alive(list); if (!al.length) return null; const xs = al.map(posX); return al[0].side === 0 ? Math.max(...xs) : Math.min(...xs); }
// 最前面那一排：離戰線 18 以內的人（頭目身體大，放寬到 30）
function frontOf(list) { const al = alive(list); if (!al.length) return []; const L = lineX(al); return al.filter(u => Math.abs(posX(u) - L) <= (u.big ? 30 : 18)); }
// 後排：離戰線超過 25 的人（只有一排時沒有後排）
function backOf(list) { const al = alive(list); if (!al.length) return []; const L = lineX(al); return al.filter(u => !u.big && Math.abs(posX(u) - L) > 25); }
const isFront = u => { const side = u.side === 0 ? B.heroes : B.foes; return frontOf(side).includes(u); };
const laneDist = (a, b) => laneOf(a) < 0 || laneOf(b) < 0 ? 0 : Math.abs(laneOf(a) - laneOf(b));
// 每個瀏覽器、伺服器算出來都一樣的距離（Math.hypot 各家結果可能差一點點）
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const R2 = Math.SQRT1_2, DIR8 = [[1, 0], [R2, R2], [0, 1], [-R2, R2], [-1, 0], [-R2, -R2], [0, -1], [R2, -R2]];
// 戰鬥專用亂數：開打時給種子，同一個種子＋同樣的操作 → 同樣的結果（伺服器重播驗證用）
function brnd() { if (!B || B.rs == null) return rand01(); const [a, v] = mb32(B.rs); B.rs = a; return v; }
const bpick = a => a[Math.floor(brnd() * a.length)];
const brange = (a, b) => a + brnd() * (b - a);
const dist = (a, b) => hyp(posX(a) - posX(b), posY(a) - posY(b));
// 優先打同一路；同一路沒有就打最近的那一路，一樣近就選距離最近的
function pickNear(u, pool) { if (!pool.length) return null; const d = Math.min(...pool.map(x => laneDist(u, x))); const c = pool.filter(x => laneDist(u, x) === d); return c.reduce((a, x) => dist(u, x) < dist(u, a) ? x : a, c[0]); }
// 弓手貫穿：從弓手到目標這條直線上（左右 12 以內、在弓手前方）的敵人
function lineMates(list, t, u) {
  const ax = posX(u), ay = posY(u), dx = posX(t) - ax, dy = posY(t) - ay, L = hyp(dx, dy) || 1, nx = dx / L, ny = dy / L;
  return alive(list).filter(x => { if (x === t) return true; const px = posX(x) - ax, py = posY(x) - ay, along = px * nx + py * ny, side = Math.abs(px * ny - py * nx); return along > 0 && side <= (x.big ? 24 : 12); });
}
// 法師範圍：目標附近一圈
const nearMates = (list, t, r) => alive(list).filter(x => x === t || dist(x, t) <= r + (x.big ? 12 : 0));
// s：這個效果是哪個大招／技能打出來的（只給畫面用，決定特效大小和顏色）
function fx(k, u, v, c) { if (B && B.fx && u) { B.fx.push({ k, u, v, c, s: B._fxs || null }); if (B.fx.length > 200) B.fx.splice(0, 100); } }
function logp(t, imp) { B.log.push(t); if (B.log.length > 40) B.log.shift(); if (imp) B.last = t; }
function bval(u, k) { let v = 0; for (const b of u.buffs) if (b.k === k) v += b.v; return v; }
function eff(u, k) {
  let v = u.st[k];
  if (k === 'pa' || k === 'ma') v *= 1 + bval(u, 'atk') + Math.min(0.2, u.atkStack);
  if (k === 'pd' || k === 'md') v *= 1 + bval(u, 'def') - bval(u, 'defDown');
  if (k === 'spd') { v *= 1 + bval(u, 'spd'); if (u.slow > 0) v *= 0.7; }
  if (u.skh) v *= skMul(u, 'stat', k);
  return Math.max(1, v);
}
const interval = u => clamp(2.2 * 100 / eff(u, 'spd'), 0.45, 6);

// ---------- 移動 ----------
// 每個人只有三種狀態：走路、站定攻擊、排隊。
// 站定的人不會被任何人推動，所以戰線不會被擠著滑走；只有「走路中」的人會互相讓開。
// 換目標只有四種情況：目標死了、被主動嘲諷、被嘲諷型的騎士打到、排隊等太久（每 2 秒重新找空位）。
const EX0 = [70, 47, 24], EX1 = [130, 153, 176], EY = [0, 40, 80];
const MELEE = { adv: 1, kni: 1, war: 1, rog: 1 };
const isMelee = u => u.side === 0 ? !!MELEE[u.job] : !u.big && !!(JOBS[u.job] && JOBS[u.job].row === 'front');
// 射程：弓手長、法師中、賢者短（近戰是貼身）
const RANGE = { arc: 120, mag: 95, sag: 75 };
const rangeOf = u => u.big ? 999 : isMelee(u) ? 0 : (RANGE[u.job] || 95);
function homeE(u) {
  if (u.side === 1 && u.big) return { x: u.big === 2 ? 160 : 156, y: 72 };
  return { x: (u.side === 0 ? EX0 : EX1)[Math.floor(u.pos / 3)], y: EY[u.pos % 3] };
}
const MOVESPD = 55;
const reachOf = t => t.big ? 30 : 19;          // 近戰站在目標旁邊多遠
const reachU = (u, t) => reachOf(t) + (u.lsk && u.form === 'kni' ? 12 : 0);   // L 騎士型態：長矛搆得比較遠
// 站位：目標周圍 8 個方向（左、左上、上、右上、右、右下、下、左下）。有人站了一格，那格和左右相鄰兩格都不能再站人，同一隻最多 4 個人、不會擠成一團
// 例外：目標正在嘲諷時，只佔自己那一格（不佔相鄰兩格），8 格都能站，大家被拉過去擠成一團，但不會疊在同一格
const RING8 = [[-1, 0], [-0.8, -0.85], [0, -1], [0.8, -0.85], [1, 0], [0.8, 0.85], [0, 1], [-0.8, 0.85]];
const ringSpot = (u, t, i) => ({ x: clamp(posX(t) + RING8[i][0] * reachU(u, t), 8, 192), y: clamp(posY(t) + RING8[i][1] * (t.big ? 30 : 17), -8, 88) });
function openSlots(u, t) {
  const tz = bval(t, 'taunt') > 0, bad = new Set();
  for (const x of meleeOn(t, u)) if (x.slot >= 0) for (const d of tz ? [0] : [-1, 0, 1]) bad.add((x.slot + d + 8) % 8);
  const r = []; for (let i = 0; i < 8; i++) if (!bad.has(i)) r.push(i); return r;
}
const passiveTaunter = x => x.ptaunt || (x.job === 'kni' && x.side === 0 && x.st.fx.jobfx.kni);
const myTeam = u => u.side === 0 ? B.heroes : B.foes, opTeam = u => u.side === 0 ? B.foes : B.heroes;
const meleeOn = (t, except) => myTeam(except).filter(x => x !== except && x.alive && isMelee(x) && x.tgt === t);
function freeSlot(u, t, skip) {   // 挑離自己最近、還能站的那一格（被畫面邊緣擠到跟目標重疊的格子最後才挑）
  let best = -1, bd = 1e9;
  for (const i of openSlots(u, t)) { if (skip && skip(i)) continue; const p = ringSpot(u, t, i), d = hyp(p.x - u.x, p.y - u.y) + (hyp(p.x - posX(t), p.y - posY(t)) < reachU(u, t) * 0.6 ? 500 : 0); if (d < bd) { bd = d; best = i; } }
  return best;
}
function setTgt(u, t) { u._queued = 0; u._to = null; u.tgt = t; u.mode = 'walk'; u.slot = t && isMelee(u) ? freeSlot(u, t) : 0; u.waitT = 0; u._stall = 0; u._dSpot = null; }
// 選目標（只在需要換目標時呼叫）
function chooseTarget(u) {
  const al = alive(opTeam(u)).filter(x => !x._shd); if (!al.length) return null;
  const forced = al.filter(x => bval(x, 'taunt') > 0);
  if (forced.length) return pickNear(u, forced);                      // 主動嘲諷：一定被拉去，不管有沒有空位
  // L 赤手（渴戰）：專挑最強的打；但最強的身邊已經被圍滿就先打別人，不然會一直排隊、永遠出不了手
  if (u.form === 'bare' && u.lsk) { const k = legStrong(u); if (k && freeSlot(u, k) >= 0) return k; }
  const passive = al.filter(passiveTaunter);
  // L 盜賊型態是刺客：不理會坦克的被動嘲諷，直接找血最少的
  if (passive.length && !(u.lsk && u.form === 'rog') && brnd() < 0.6) { const k = pickNear(u, passive); if (!isMelee(u) || freeSlot(u, k) >= 0) return k; }
  const melee = isMelee(u), open = x => !melee || freeSlot(u, x) >= 0;
  if (u.job === 'rog') {                                              // 盜賊：剩下血量最少的（開場就是最脆的後排）
    const c = al.filter(open); const pool = c.length ? c : al;
    return pool.reduce((a, x) => x.hp < a.hp || (x.hp === a.hp && dist(u, x) < dist(u, a)) ? x : a, pool[0]);
  }
  if (!melee) {                                                       // 遠程：只選走得到射程內的（有標記的優先）
    const ok = al.filter(x => rangedReach(u, x)); const mk = ok.filter(x => bval(x, 'mark') > 0); if (mk.length) return pickNear(u, mk); const fr = frontOf(al).filter(x => ok.includes(x));
    return pickNear(u, fr.length ? fr : ok.length ? ok : frontOf(al));
  }
  // 近戰：最前面那一排、同一路、還有空位、人少的優先；前排都圍滿了就去打下一隻最近的
  const cnt = x => meleeOn(x, u).length;
  const fr = frontOf(al).filter(open);
  if (fr.length) { const d = Math.min(...fr.map(x => laneDist(u, x))); return fr.filter(x => laneDist(u, x) === d).sort((a, b) => cnt(a) - cnt(b) || dist(u, a) - dist(u, b))[0]; }
  const any = al.filter(open).sort((a, b) => dist(u, a) - dist(u, b));
  return any[0] || pickNear(u, frontOf(al));                          // 真的都滿了：先選前排，之後排隊
}
// 遠程最多走到我方近戰的後面（沒有近戰就不限制）
function advLimit(u) { const m = alive(myTeam(u)).filter(isMelee); if (!m.length) return u.side === 0 ? 192 : 8; const L = u.side === 0 ? Math.max(...m.map(posX)) - 12 : Math.min(...m.map(posX)) + 12; return L; }
function rangedReach(u, t) { const lim = advLimit(u), x = u.side === 0 ? Math.min(Math.max(posX(u), posX(t) - rangeOf(u)), lim) : Math.max(Math.min(posX(u), posX(t) + rangeOf(u)), lim); return hyp(posX(t) - x, posY(t) - posY(u)) <= rangeOf(u) * 1.05 || hyp(posX(t) - lim, posY(t) - posY(u)) <= rangeOf(u); }
function needNew(u) {
  if (!u.tgt || !u.tgt.alive || u.tgt._shd) return u._why = 'dead';
  const forced = alive(opTeam(u)).filter(x => bval(x, 'taunt') > 0);
  if (forced.length && !forced.includes(u.tgt)) return u._why = 'taunt';
  if (u.mode === 'wait' && u.waitT >= 2) return u._why = 'wait';
  if (!isMelee(u) && !u.big && u.mode === 'stuck' && u.waitT >= 1) return u._why = 'stuck';
  return false;
}
// 站著的自己人（站定、站著射擊、排隊站好的）
const standers = u => alive(myTeam(u)).filter(x => x !== u && !x.walk && !x.big);
const crowdedAt = (u, x, y) => standers(u).some(o => hyp(o.x - x, o.y - y) < 12);
// 要停下來的時候，腳下已經有人：找附近最近的空位走過去（半徑 13～26，8 個方向）
function freeNear(u, cx, cy) {
  let best = null, bd = 1e9;
  for (const r of [13, 19, 26]) { for (let i = 0; i < 8; i++) { const a = DIR8[i], x = clamp(cx + a[0] * r, 8, 192), y = clamp(cy + a[1] * r, -8, 88); if (crowdedAt(u, x, y)) continue; const d = hyp(x - u.x, y - u.y); if (d < bd) { bd = d; best = { x, y }; } } if (best) break; }
  return best;
}
// 停下來：腳下沒人就停；有人就先走到旁邊的空位（回傳 true 表示已經站好）
// 找到的空位會記住，走到之前不會重算（不然會在兩個點之間來回）
function settle(u, dt) {
  if (u._to) { if (stepToward(u, u._to.x, u._to.y, dt)) { u._to = null; u.walk = 0; return true; } return false; }
  if (!crowdedAt(u, u.x, u.y)) { u.walk = 0; return true; }
  const p = freeNear(u, u.x, u.y); if (!p) { u.walk = 0; return true; }
  u._to = p; stepToward(u, p.x, p.y, dt); return false;
}
function stepToward(u, tx, ty, dt) {
  const dx = tx - u.x, dy = ty - u.y, d = hyp(dx, dy), sp = MOVESPD * (u.job === 'rog' ? 1.4 : 1) * (u.slow > 0 ? 0.7 : 1) * dt;
  if (d < 0.5) { u.walk = 0; return true; }
  u._dx = dx / d; u._dy = dy / d;   // 走路的方向（繞過擋路的人時要用）
  if (d <= sp) { u.x = tx; u.y = ty; u.walk = 1; return true; }
  u.x += dx / d * sp; u.y += dy / d * sp; u.walk = 1; return false;
}
function moveU(u, dt) {
  u.inR = 0;
  if (!u.alive) return;
  if (u.big) { u.inR = 1; u.walk = 0; return; }                     // 頭目不移動
  if (u._shd) { u.walk = 0; return; }                                 // L 影遁中：不動
  if (u.stun > 0 || u.freeze > 0 || u.charge > 0 || (u.side === 1 && B.timeStop > 0)) { u.walk = 0; return; }
  if (!alive(opTeam(u)).length) { u.tgt = null; const h = homeE(u); stepToward(u, h.x, h.y, dt); return; }
  if (needNew(u)) setTgt(u, chooseTarget(u));
  const t = u.tgt; if (!t) { u.walk = 0; return; }
  u.waitT += dt;
  if (u._to) { if (settle(u, dt)) { u.mode = isMelee(u) ? (u.mode === 'wait' ? 'wait' : 'fight') : 'stand'; u.inR = u.mode !== 'wait' && dist(u, t) <= (isMelee(u) ? reachU(u, t) + (t.big ? 30 : 16) : rangeOf(u) * 1.1) ? 1 : 0; if (!u.inR && u.mode !== 'wait') u.mode = 'walk'; } return; }
  if (isMelee(u)) {
    const reach = reachU(u, t), d = dist(u, t);
    // 站定：已經貼到目標旁邊（不必剛好在格子上）就站住開打，不會再移動、也不會被推
    // 嘲諷結束後還跟別人擠在相鄰格：排在後面的那個人換到還能站的格子（沒有就去排隊／換目標）
    if (u.slot >= 0 && bval(t, 'taunt') <= 0) { const tm = myTeam(u), adj = x => x.slot >= 0 && ((x.slot - u.slot + 8) % 8 <= 1 || (u.slot - x.slot + 8) % 8 <= 1);
      if (meleeOn(t, u).some(x => adj(x) && tm.indexOf(x) < tm.indexOf(u))) { u.slot = freeSlot(u, t); u.mode = 'walk'; u._to = null; u._dSpot = null; } }
    if (u.mode === 'fight' && d <= reach + (t.big ? 30 : 16)) { u.inR = 1; u.walk = 0; return; }
    const crowded = () => crowdedAt(u, u.x, u.y);
    // 已經貼到目標旁邊：腳下沒人就站定；有人就先挪到旁邊的空位
    if (u.slot < 0) u.slot = freeSlot(u, t);
    const dir = u.side === 0 ? -1 : 1;
    if (u.slot < 0) {                                               // 圍滿了：在後面排隊，每 2 秒重找
      if (u.mode !== 'wait') { u.mode = 'wait'; u.waitT = 0; }
      const qx = clamp(posX(t) + dir * (reach + 24), 8, 192), qy = clamp(posY(t), -8, 88);
      if (hyp(qx - u.x, qy - u.y) < 3 || u._queued) { u._queued = 1; settle(u, dt); return; }
      stepToward(u, qx, qy, dt); return;
    }
    u.mode = 'walk';
    // 站位被自己人（已經站定的）佔住了：換一個空的站位
    const spotOf = i => ringSpot(u, t, i);
    const blocked = p => alive(myTeam(u)).some(x => x !== u && !x.walk && hyp(x.x - p.x, x.y - p.y) < 12);
    if (blocked(spotOf(u.slot))) { const i = freeSlot(u, t, j => blocked(spotOf(j))); if (i >= 0) u.slot = i; }
    let sp = spotOf(u.slot);
    if (blocked(sp)) sp = freeNear(u, sp.x, sp.y) || sp;   // 每個站位都被佔了：站到旁邊最近的空位
    // 走不過去（被擋住）又已經很靠近目標：就地站定開打
    const dSpot = hyp(sp.x - u.x, sp.y - u.y);
    if (u._dSpot != null && dSpot > u._dSpot - 0.2) u._stall = (u._stall || 0) + dt; else u._stall = 0;
    u._dSpot = dSpot;
    // 走到站位了，或走不過去但已經很靠近目標：站定開打
    if (dSpot < 3 || (u._stall > 0.6 && d <= reach + (t.big ? 30 : 16))) { if (settle(u, dt)) { u.mode = 'fight'; u.inR = 1; u._stall = 0; } return; }
    // 卡超過 1.5 秒又離目標很遠：當作沒有位置，去排隊、之後重新找目標
    if (u._stall > 1.5) { u.slot = -1; u._stall = 0; u.mode = 'wait'; u.waitT = 0; return; }
    stepToward(u, sp.x, sp.y, dt);
    return;
  }
  // 遠程：超出射程 10% 才走，走到射程 90% 以內才停（中間留緩衝，不會走走停停）
  const R = rangeOf(u), d = dist(u, t);
  if (u.mode === 'stand' && d <= R * 1.1) { u.inR = 1; if (!u.walk) return; settle(u, dt); return; }
  if (d <= R * 0.9) { if (settle(u, dt)) { u.mode = 'stand'; u.inR = 1; } else u.inR = 1; return; }
  const lim = advLimit(u), dx = posX(t) - u.x, dy = posY(t) - u.y, L = hyp(dx, dy) || 1;
  let tx = u.x + dx / L * (d - R * 0.85), ty = u.y + dy / L * (d - R * 0.85);
  tx = u.side === 0 ? Math.min(tx, lim) : Math.max(tx, lim);
  if (u.side === 0 ? u.x >= lim - 0.5 && tx <= u.x + 0.5 : u.x <= lim + 0.5 && tx >= u.x - 0.5) {
    // 已經走到最前面還打不到：站著，1 秒後換一個打得到的目標
    if (u.mode !== 'stuck') { u.mode = 'stuck'; u.waitT = 0; } u.walk = 0; if (d <= R * 1.1) u.inR = 1; return;
  }
  u.mode = 'walk'; stepToward(u, tx, clamp(ty, -8, 88), dt); if (d <= R * 1.1) u.inR = 1;
}
// 被嘲諷型的騎士打到：轉頭改打騎士
function tauntHit(a, t) {
  if (!a || !t || !t.alive || t.big || t.side === a.side || !passiveTaunter(a) || t.tgt === a) return;
  if (alive(myTeam(a)).some(x => bval(x, 'taunt') > 0 && x !== a)) return;   // 別人在主動嘲諷時不搶
  setTgt(t, a); t._why = 'knight';
}
// 只有「走路中」的人互相推開；站定、站著射擊、頭目都不會動；站定時不會站在別人身上（見 crowded）
function separate(dt) {
  for (const side of [B.heroes, B.foes]) {
    const al = side.filter(u => u.alive);
    for (let i = 0; i < al.length; i++) for (let j = i + 1; j < al.length; j++) {
      const a = al[i], b = al[j], R = a.big || b.big ? 30 : 17;
      let dx = b.x - a.x, dy = b.y - a.y; const d = hyp(dx, dy) || 0.01; if (d >= R) continue;
      const ma = !a.big && a.walk, mb = !b.big && b.walk;
      const k = (R - d) * Math.min(1, dt * 8), nx = dx / d, ny = dy / d;
      // 兩個都站著卻疊在一起（同一瞬間站定）：後面那個挪到旁邊的空位
      if (!ma && !mb) { if (d < 9 && !a.big && !b.big && !b._to) { const p = freeNear(b, b.x, b.y); if (p) b._to = p; } continue; }
      // 只有兩個都在走路才互相讓開；走路的人可以從站著的自己人身邊穿過去（不會被一整排站定的人擋死）
      if (!(ma && mb)) continue;
      a.x -= nx * k * 0.25; a.y -= ny * k * 0.25; b.x += nx * k * 0.25; b.y += ny * k * 0.25;   // 輕輕讓開就好，不然會一路互相彈來彈去
      for (const u of [a, b]) { u.x = clamp(u.x, 8, 192); u.y = clamp(u.y, -10, 90); }
    }
  }
}

function step(dt) {
  if (!B || B.over || B.pause) return;
  if (B.intro && introScript()) return;
  B.t += dt; B.wt += dt;
  for (const k in B.gcd) B.gcd[k] = Math.max(0, B.gcd[k] - dt);
  B.potCd = Math.max(0, B.potCd - dt);
  if (B.gap > 0) {
    // 兩波之間：全員走回自己的布陣位置
    for (const u of alive(B.heroes)) { u.tgt = null; u.mode = 'walk'; const h = homeE(u); if (u.x == null) { u.x = h.x; u.y = h.y; } stepToward(u, h.x, h.y, dt); }
    B.gap -= dt; if (B.gap <= 0) spawnWave(); return;
  }
  const all = B.heroes.concat(B.foes);
  for (const u of all) {
    if (!u.alive) continue;
    for (const b of u.buffs) b.t -= dt; u.buffs = u.buffs.filter(b => b.t > 0);
    u.stun = Math.max(0, u.stun - dt); u.slow = Math.max(0, u.slow - dt); u.freeze = Math.max(0, u.freeze - dt); u.flash = Math.max(0, u.flash - dt);
    for (const d of u.dot) { d.t -= dt; d.acc += d.dps * dt; if (d.acc >= 1 && (d.acc >= u.mhp * 0.02 || d.acc >= 30)) { const x = Math.floor(d.acc); d.acc -= x; fx('dot', u, hurt(u, x, null, 1)); if (!u.alive) break; } }
    u.dot = u.dot.filter(d => d.t > 0);
    if (u.regen && u.alive) { u.regen.t -= dt; heal(u, u.mhp * 0.01 * dt, null, 2); if (u.regen.t <= 0) u.regen = null; }
  }
  for (const u of all) if (u.alive && u.ska && !B.over) skTick(u, dt);
  for (const u of all) if (u.alive && !u.stun && !u.freeze && !u.charge && !(u.side === 1 && B.timeStop > 0)) u.energy = Math.min(100, u.energy + (u.big ? ENERGY_SEC_BOSS : ENERGY_SEC) * dt * (u.skh ? skMul(u, 'energy') : 1));
  if (B.timeStop > 0) B.timeStop -= dt;
  for (const u of all) if (u.x == null) { const h = homeE(u); u.x = h.x; u.y = h.y; }
  for (const u of all) moveU(u, dt);
  separate(dt);
  for (const u of all) {
    if (!u.alive || B.over) continue;
    if (u.side === 1 && B.timeStop > 0) continue;
    if (u._shd) { if (B.t >= u._shd) legEmerge(u); continue; }   // L 影遁：時間到就冒出來
    if (u.stun > 0 || u.freeze > 0) continue;
    if (u.charge > 0) { u.charge -= dt; if (u.charge <= 0) bossBlast(u); continue; }
    u.next -= dt;
    if (u.next <= 0 && !u.inR) { u.next = 0; continue; } // 還沒走到（近戰）或還沒進射程（遠程）就先不出手
    if (u.next <= 0) { u.next = interval(u); if (u.confuse > 0) { u.confuse = 0; logp(`${u.n}一臉困惑，忘了要做什麼。`); continue; } act(u); }
  }
  const hp = alive(B.heroes).reduce((a, u) => a + u.hp, 0), mhp = B.heroes.reduce((a, u) => a + u.mhp, 0);
  B.minRatio = Math.min(B.minRatio, hp / mhp);
  if (!alive(B.heroes).length) return B.trial && DMGMODE[B.trial.k] ? end(1, '全隊倒下了，結算傷害。') : end(0, '全隊倒下了……');
  if (!alive(B.foes).length) {
    B.waveTimes.push(B.wt);
    if (B.wi >= B.waves.length - 1) return end(1, '過關！');
    B.wi++; B.gap = 1.3; logp(`第 ${B.wi + 1} 波敵人來了！`, 1); return;
  }
  if (B.wt >= B.tl) return B.trial && B.trial.k === 'arena' ? end(arenaHpRatio(B.heroes) > arenaHpRatio(B.foes) ? 1 : 0, '時間到！比剩餘血量。') : B.trial && DMGMODE[B.trial.k] ? end(1, '時間到！結算傷害。') : end(0, '時間到，撤退了。');
}
function end(win, msg) { B.over = 1; B.win = win; logp(msg, 1); }
// MVP：傷害 + 治療 × 1.5（補師的數字通常比較小，加權後才有機會）
function mvpOf() {
  let best = null, bs = -1, dmg = 0, hl = 0;
  for (const u of B.heroes) { const d = u.dmgT || 0, h = u.healT || 0; dmg += d; hl += h; const sc = d + h * 1.5; if (sc > bs) { bs = sc; best = u; } }
  return best ? { id: best.id, dmg: best.dmgT || 0, heal: best.healT || 0, teamDmg: dmg, teamHeal: hl } : null;
}

// 出手時打誰：有鎖定的目標就打它（移動時已經決定好了）
function pickTarget(u) {
  if (u.tgt && u.tgt.alive && !needNew(u)) return u.tgt;
  const t = chooseTarget(u); if (t && !u.big) setTgt(u, t); return t;
}
function act(u) {
  fx('atk', u);
  if (u.energy >= 100) { u.energy = 0; const i0 = B.fx.length, r = ultimate(u), g = B.ugn = (B.ugn || 0) + 1; for (let j = Math.min(i0, B.fx.length); j < B.fx.length; j++) B.fx[j].ug = g; return r; }   // ug：同一個大招產生的畫面事件（只給畫面排隊用）
  // 大招能量：大部分照時間集（每秒 +5，見 step），出手再 +2，攻速快一點點有幫助
  u.energy = Math.min(100, u.energy + ENERGY_HIT * (u.skh ? skMul(u, 'energy') : 1));
  if (u.job === 'sag') {
    const al = alive(u.side === 0 ? B.heroes : B.foes).filter(x => x === u || u.big || dist(u, x) <= rangeOf(u) * 1.1); const low = al.reduce((a, x) => x.hp / x.mhp < a.hp / a.mhp ? x : a, al[0]);   // 只補得到射程內的隊友
    if (low && low.hp / low.mhp < 0.85) { fx('strike', u, low);
      heal(low, eff(u, 'ma') * 1.2 * (u.st.fx.jobfx.sag ? 1.15 : 1), u);
      skRun(u, 'healed', low);
      return;
    }
  }
  const t = pickTarget(u); if (!t) return;
  if (!skRun(u, 'normalAtk', t)) attack(u, t, 1);
  skRun(u, 'normal', t);
}
function countMulti(u, n) { if (u.id === 'hero' && u.side === 0 && n >= 3) B.hero.multiHit++; }
function attack(u, t, mul, o) {
  o = o || {};
  if (!t || !t.alive || t._shd) return 0;
  const magic = JOBS[u.job].atk === 'm';
  fx('strike', u, t);
  o.m = magic;
  const hitC = clamp(0.85 + (eff(u, 'hit') - eff(t, 'agi')) / 200 - bval(t, 'dodge') - (t.skh ? skSum(t, 'dodge', u) : 0), 0.15, 0.95);
  if (!o.sure && !(u.skh && skRun(u, 'sure', t)) && brnd() > hitC) {
    if (u.skh) skRun(u, 'miss', t); if (t.skh) skRun(t, 'dodged', u);
    if (u.side === 0) S.st.misses++;
    if (brnd() < 0.25) logp(bpick([`${u.n}自信滿滿地一擊……打到了空氣。`, `${t.n}輕鬆閃過了${u.n}的攻擊。`, `${u.n}的攻擊落空了。`]));
    fx('miss', t); return 0;
  }
  const atk = eff(u, magic ? 'ma' : 'pa');
  let def = eff(t, magic ? 'md' : 'pd'); if (o.pierce) def *= 1 - o.pierce;
  let d = atk * atk / (atk + def) * mul * brange(0.92, 1.08);
  if (u.skh) d *= skMul(u, 'out', t, o);
  if (t.skh) d *= skMul(t, 'inc', u, o);
  d *= facMul(u, t);   // 陣營克制
  d *= 1 + bval(t, 'vuln') + (bval(t, 'mark') > 0 ? 0.1 : 0);
  // 站位：前排受到傷害 -10%、後排造成傷害 +10%（頭目不算）
  if (!u.big && colOf(u) === 2) d *= 1.1;
  if (!t.big && colOf(t) === 0) d *= 0.9;
  if (u._nextMul && !o.ex) { d *= u._nextMul; u._nextMul = 0; }
  // 戰士・狂怒：每損失 10% 血量，傷害 +4%（最多 +36%）
  if (u.side === 0 && u.job === 'war') d *= 1 + 0.04 * Math.min(9, Math.floor((1 - u.hp / u.mhp) * 10));
  let critC = 0.05 + (u.job === 'arc' ? 0.1 : 0) + 0.15 * (u.st.fx.crit || 0) + (u.st.fx.jobfx.arc && u.job === 'arc' ? 0.1 : 0) + bval(u, 'crit') + (u.skh ? skSum(u, 'crit', t) : 0);
  const crit = o.crit || (u._nextCrit && !o.ex) || brnd() < critC; if (u._nextCrit && !o.ex) u._nextCrit = 0;
  if (crit) { d *= 1.6 + (u.skh ? skSum(u, 'critDmg') : 0); if (u.id === 'hero' && u.side === 0) { B.hero.crit++; S.st.crit++; } }
  const dealt = hurt(t, d, u);
  fx('hit', t, dealt, crit);
  tauntHit(u, t);
  if (u.st.fx.lifesteal) heal(u, dealt * 0.1 * u.st.fx.lifesteal, null, 2);
  // 戰士・吸血：回復造成傷害的 8%（大招 30%，職業裝備再 +5%）
  if (u.side === 0 && u.job === 'war' && u.alive) heal(u, dealt * ((o.ult ? 0.3 : 0.08) + (u.st.fx.jobfx.war ? 0.05 : 0)), null, 2);
  if (u.skh && u.alive) skRun(u, 'hit', t, dealt, o, crit);
  if (t.alive) {
    if (o.poison) stA(t, 'poison', 5, u);
    if (o.burn) stA(t, 'burn', 4, u);
    if (t.skh) skRun(t, 'hurt', u, dealt, o);
    if (t.st.fx.counter && brnd() < 0.2) attack(t, u, 0.6);
    if (!t.big) t.energy = Math.min(100, t.energy + 1);
  }
  return dealt;
}
function addDot(t, dps, dur, k) { if (t.immDot) return; const ex = t.dot.find(d => d.k === k); if (ex) { ex.t = dur; ex.dps = Math.max(ex.dps, dps); } else t.dot.push({ k, dps, t: dur, acc: 0 }); }
function hurt(t, d, src, isDot) {
  if (!t.alive || t._shd) return 0;   // L 影遁：沉在影子裡，什麼都打不到
  if (typeof gmFlag === 'function') { if (t.side === 0 && gmFlag('god')) return 0; if (t.side === 1 && src && src.side === 0 && gmFlag('ohk')) d = Math.max(d, t.hp + 1e6); }   // GM：無敵、一擊必殺
  if (t.side === 0 && B.invul > B.t) return 0;
  d *= 1 - Math.min(0.9, bval(t, 'guard'));
  // 不動要塞：替隊友承受
  if (t.side === 0 && !isDot) { const fort = B.heroes.find(x => x.alive && x !== t && bval(x, 'fortress') > 0); if (fort) { t = fort; d *= 0.5; } }
  // L 騎士型態（硬接）：隊友血量低於 30% 時替他承受 40%
  if (t.side === 0 && !isDot && !t.lsk && t.hp < t.mhp * 0.3) { const L = B.heroes.find(x => x.alive && x.lsk && x.form === 'kni'); if (L) { const part = d * 0.4; d -= part; fx('hit', L, hurt(L, part * skMul(L, 'inc', src, {}), src, 2)); } }
  d = Math.max(1, Math.round(d));
  if (t.side === 0 && d === 1 && !isDot) S.st.oneDmg++;
  let rest = d;
  if (t.shield > 0) { const a = Math.min(t.shield, rest); t.shield -= a; rest -= a; }
  t.hp -= rest;
  if (B.intro && t.hp < 1 && (t.side === 0 || B.phase < 4)) t.hp = 1;
  if (src && src.side === 0) src.dmgT = (src.dmgT || 0) + d;
  if (src && src.side === 0 && src.id === 'hero') B.hero.dealt += d;
  if (t.id === 'hero' && t.side === 0) B.hero.taken += d;
  if (t.hp <= 0 && bval(t, 'insure') > 0) t.hp = 1;   // 保險理賠：留 1 滴血
  if (t.hp <= 0 && t.skh && t.skh.lethal) skRun(t, 'lethal', src);   // 泠：被打到 0 → 回滿血、召喚鬼神（一場一次）
  if (src && bval(t, 'reflect') > 0 && src.alive) { const rf = Math.round(d * Math.min(1, bval(t, 'reflect'))); src.hp -= rf; if (src.hp <= 0) kill(src, t); }
  if (t.hp <= 0) kill(t, src);
  return d;
}
function kill(t, src) {
  t.hp = 0; t.alive = false; t.charge = 0; t.dot = [];
  if (src && src.skh && src.alive) skRun(src, 'kill', t);
  for (const x of alive(t.side === 0 ? B.heroes : B.foes)) if (x.skh) skRun(x, 'allyDie', t);
  if (t.side === 0) { B.deaths++; if (t.id === 'hero') { B.heroDied = 1; logp(`${t.n}倒下了！守護技能的冷卻時間加倍！`, 1); } else logp(`${t.n}倒下了。`, 1); if (t.id === 'barton') S.st.bartonDown++; }
  else {
    if (t.aff === 'split') splitSpawn(t);
    B.kills++; if (t.beast) B.beasts++; if (t.elite) B.eliteKilled++;
    if (t.big) { B.bossKilled = 1; logp(`${t.n}被打倒了！`, 1); } else logp(`${t.n}被打倒了。`);
    if (src && src.id === 'hero' && src.side === 0 && colOf(t) > 0 && B.wt <= 10) { B.hero.backKill++; S.st.backKill++; }
    // 小怪全倒，頭目站出來
    const boss = B.foes.find(x => x.alive && x.big);
    if (boss && !B.bossAlone && !B.foes.some(x => x.alive && !x.big)) { B.bossAlone = 1; logp(`${boss.n}：「沒用的東西，還是得靠我自己！」`, 1); }
  }
}
function heal(t, v, src, quiet) {
  if (!t.alive) return 0;
  if (src && src.skh && quiet !== 2) v *= skMul(src, 'healOut', t, quiet);
  if (t.skh) v *= skMul(t, 'healIn');
  v = Math.round(v); const real = Math.min(v, t.mhp - t.hp); t.hp += real;
  if (src && src.skh && v > real && quiet !== 2) skRun(src, 'over', t, v - real);
  if (src && src.side === 0) src.healT = (src.healT || 0) + real;
  if (src && src.id === 'hero' && src.side === 0) B.hero.healed += real;
  if (quiet !== 2 && real > 0) fx('heal', t, real);
  return real;
}
function cleanseU(u) { u.dot = []; u.stun = u.slow = u.freeze = u.confuse = 0; u.buffs = u.buffs.filter(b => b.k !== 'defDown'); }
function randomBuff(u) { const al = alive(u.side === 0 ? B.heroes : B.foes); const t = bpick(al); const k = bpick(['atk', 'def', 'spd']); t.buffs.push({ k, v: 0.25, t: 5 }); }
function bossBlast(u) {
  if (!u.alive) return;
  if (u.bossK) { logp(`${u.n}放出了「${u.ultN}」！`, 1); fx('ult', u); B._fxs = { u, lv: 2, n: u.ultN }; BOSSU[u.bossK][1](u); B._fxs = null; return; }
  const ts = alive(B.heroes); logp(`${u.n}放出了「毀滅一擊」！`, 1); fx('ult', u);
  ts.forEach(t => attack(u, t, 1.5, { sure: 1 }));
}
function ultimate(u) {
  const my = u.side === 0 ? B.heroes : B.foes, op = u.side === 0 ? B.foes : B.heroes;
  if (u.skU) { logp(`${u.n}施放了「${u.ultN}」！` + (u.line && brnd() < 0.6 ? ' ' + u.line : ''), 1); fx('ult', u, u.ultN); B._fxs = { u, lv: 2, n: u.ultN }; skUlt(u); B._fxs = null; return; }
  const name = ULTN[u.ult] || '大招';
  if (u.ult === 'bossBlast') { u.charge = 2.5; logp(`${u.n}正在蓄力${u.ultN ? '「' + u.ultN + '」' : ''}……（快用閃光彈或無敵瞬間！）`, 1); return; }
  logp(`${u.n}施放了「${name}」！` + (u.line && brnd() < 0.6 ? ' ' + u.line : ''), 1); fx('ult', u);
  const t = pickTarget(u); if (!t && u.ult !== 'healAll' && u.ult !== 'holyLight' && u.ult !== 'anthem' && u.ult !== 'guard' && u.ult !== 'fortress' && u.ult !== 'reflect') return;
  switch (u.ult) {
    case 'advStrike': if (t) attack(u, t, 1.8); heal(u, u.mhp * 0.1, null, 1); break;
    case 'guard': u.buffs.push({ k: 'def', v: 0.5, t: 5 }, { k: 'taunt', v: 1, t: 5 }); break;
    case 'heavy': if (t) attack(u, t, 2.5, { ult: 1 }); break;
    case 'backstab': { const backs = backOf(op); attack(u, backs.length ? pickNear(u, backs) : t, 2.2); break; }
    case 'pierce': if (t) { const ts = lineMates(op, t, u); fx('lane', u, t); ts.forEach(x => attack(u, x, 1.6, { pierce: 0.5 })); countMulti(u, ts.length); } break;
    case 'aoe': { const ts = t ? nearMates(op, t, 28) : frontOf(op); fx('col', u, ts); ts.forEach(x => attack(u, x, 1.4)); countMulti(u, ts.length); break; }
    case 'healAll': alive(my).forEach(x => heal(x, x.mhp * 0.25, u, 1)); break;
    case 'fortress': u.buffs.push({ k: 'fortress', v: 1, t: 4 }, { k: 'def', v: 0.3, t: 4 }); break;
    case 'reflect': u.buffs.push({ k: 'reflect', v: 1, t: 5 }, { k: 'taunt', v: 1, t: 5 }); break;
    case 'frontSmash': { const fr = frontOf(op); (fr.length ? fr : alive(op)).forEach(x => { attack(u, x, 1.8); x.buffs.push({ k: 'defDown', v: 0.3, t: 6 }); }); break; }
    case 'multi': for (let i = 0; i < 6; i++) { const x = t && t.alive ? t : pickTarget(u); if (x) attack(u, x, 0.6); } break;
    case 'backAll': { const backs = backOf(op); (backs.length ? backs : alive(op)).forEach(x => attack(u, x, 1.6)); break; }
    case 'ghost6': { const al = alive(op); for (let i = 0; i < 6 && al.length; i++) { const x = al[i % al.length]; if (x.alive) attack(u, x, 0.8); } break; }
    case 'execute': { const al = alive(op); const low = al.reduce((a, x) => x.hp / x.mhp < a.hp / a.mhp ? x : a, al[0]); if (low) attack(u, low, 4); break; }
    case 'arrowRain': { const ts = alive(op); ts.forEach(x => attack(u, x, 1.3)); break; }
    case 'snipe': if (t) attack(u, t, 3, { crit: 1, pierce: 1, sure: 1 }); break;
    case 'meteor': { const ts = alive(op); ts.forEach(x => attack(u, x, 1.6)); break; }
    case 'freezeAll': { alive(op).forEach(x => { attack(u, x, 0.8); if (x.alive && !x.big) x.freeze = 2.5; else if (x.alive) x.freeze = 1.2; }); break; }
    case 'holyLight': { alive(my).forEach(x => heal(x, x.mhp * 0.4, u, 1)); const dead = my.find(x => !x.alive && x.id === 'hero') || my.find(x => !x.alive); if (dead) revive(dead, 0.3); break; }
    case 'anthem': alive(my).forEach(x => x.buffs.push({ k: 'atk', v: 0.3, t: 6 }, { k: 'spd', v: 0.3, t: 6 })); break;
    default: if (t) attack(u, t, 2);
  }
}
function revive(u, r) { u.alive = true; u.hp = Math.round(u.mhp * r); u.next = 0.5; logp(`${u.n}復活了！`, 1); }

// 守護技能
function gskReady(k) { return !(B.gcd[k] > 0) && !B.over; }
// ---------- 戰鬥藥水 ----------
// 全隊回血：大紅 35%、小紅 15%，優先用大紅；冷卻 10 秒，每場最多 5 瓶；倒下的人不會被救起來
const POT_CD = 10, POT_MAX = 5;
const potLeft = () => (S.cur.hpL || 0) + (S.cur.hpS || 0);
const potReady = () => B && !B.over && !B.intro && B.gap <= 0 && B.potCd <= 0 && B.potUsed < POT_MAX && potLeft() > 0;
function usePot() {
  if (B && B.trial && B.trial.k === 'arena') return '';
  if (!potReady()) return '';
  if (B.inp && !B.replay) B.inp.push([B.tick, 'p']);
  const big = (S.cur.hpL || 0) > 0, k = big ? 'hpL' : 'hpS', r = big ? 0.35 : 0.15;
  S.cur[k]--; B.potUsed++; B.potCd = POT_CD;
  alive(B.heroes).forEach(x => heal(x, x.mhp * r, null, 1));
  logp(`喝下${big ? '大' : '小'}紅藥水，全隊回復 ${r * 100}% 血量！`, 1);
  return k;
}
function useGsk(k) {
  if (B && B.trial && B.trial.k === 'arena') return;
  if (!B || B.over || !gskReady(k)) return;
  if (B.inp && !B.replay) B.inp.push([B.tick, 'g', k]);
  const my = alive(B.heroes), op = alive(B.foes), hero = B.heroes.find(x => x.id === 'hero');
  const heroDown = hero && !hero.alive;
  switch (k) {
    case 'heal': my.forEach(x => heal(x, x.mhp * 0.2, null, 1)); break;
    case 'emerg': { const low = my.reduce((a, x) => x.hp / x.mhp < a.hp / a.mhp ? x : a, my[0]); if (low) heal(low, low.mhp * 0.5, null, 1); break; }
    case 'guard': my.forEach(x => x.buffs.push({ k: 'guard', v: 0.4, t: 5 })); break;
    case 'warcry': my.forEach(x => x.buffs.push({ k: 'atk', v: 0.3, t: 8 })); break;
    case 'cleanse': my.forEach(cleanseU); break;
    case 'flash': op.forEach(x => { x.stun = 2; if (x.charge > 0) { x.charge = 0; logp(`${x.n}的蓄力被打斷了！`, 1); } }); break;
    case 'barrier': { const v = (hero ? hero.mhp : 300) * 0.3; my.forEach(x => x.shield += v); break; }
    case 'gale': my.forEach(x => x.buffs.push({ k: 'spd', v: 0.5, t: 6 })); break;
    case 'armbrk': op.forEach(x => x.buffs.push({ k: 'defDown', v: 0.3, t: 8 })); break;
    case 'revive': { const dead = B.heroes.find(x => !x.alive && x.id === 'hero') || B.heroes.find(x => !x.alive); if (!dead) return; revive(dead, 0.3); break; }
    case 'energy': my.forEach(x => x.energy = Math.min(100, x.energy + 50)); break;
    case 'invul': B.invul = B.t + 2; break;
    case 'timestop': B.timeStop = 4; break;
  }
  B.gcd[k] = GSK[k].cd * (heroDown && k !== 'revive' ? 2 : 1);
  B.gUsed++; S.st.gskEver = 1; qDaily('gsk', 1);
  logp(`守護技能「${GSK[k].n}」！`, 1);
}

// 戰鬥結算
function finishBattle() {
  const r = B.r, s = B.s, key = stageKey(r, s), res = { win: B.win };
  if (!B.win) { save(); return res; }
  const conds = starConds(r, s), old = S.prog.stars[key] || [0, 0, 0], got = old.slice();
  conds.forEach((c, i) => { if (!got[i] && starMet(c)) got[i] = 1; });
  const newStars = got.filter(Boolean).length - old.filter(Boolean).length;
  S.prog.stars[key] = got; if (newStars > 0) qWeekly('star', newStars);
  S.prog.clear[key] = 1; passGain('win');
  const g = stageReward(r, s, { waves: B.waves });
  res.g = g; res.lv = applyReward(r, s, g); res.newStars = newStars; res.stars = got;
  // 轉職任務
  const jq = jobQuest();
  if (jq) {
    if (jq.key === 'adv') { if (r === 0 && s === MIDS && B.gUsed === 0) { S.q.jobq.adv = 1; res.jobDone = jq.n; } }
    else {
      const k = JOBQ[S.hero.job].k; let v = 0;
      if (k === 'taken' || k === 'dealt' || k === 'healed') v = B.hero[k];
      if (['taken', 'dealt', 'healed'].includes(k)) { if (v >= jq.v) { S.q.jobq[jq.key] = 1; res.jobDone = jq.n; } else S.q.jobp = Math.max(S.q.jobp || 0, v); }
      else { S.q.jobp = (S.q.jobp || 0) + B.hero[k]; if (S.q.jobp >= jq.v) { S.q.jobq[jq.key] = 1; S.q.jobp = 0; res.jobDone = jq.n; } }
      if (res.jobDone) S.q.jobp = 0;
    }
  }
  const fast = B.waveTimes.filter(t => t <= 45).length;
  battleQuests({ r, s, win: 1, waves: B.waves, kills: B.kills, beasts: B.beasts, elites: B.eliteKilled, boss: B.bossKilled, gskUsed: B.gUsed, fastWaves: fast, qitem: g.qitem });
  if (B.bossKilled && s === NSTG && B.onlyR) S.st.rOnlyBoss = 1;
  save();
  return res;
}
function starMet(c) {
  const ids = teamIds();
  switch (c) {
    case 'clear': return B.win;
    case 'noDeath': return B.deaths === 0;
    case 'heroAlive': return !B.heroDied;
    case 'fast45': return B.t <= 30;
    case 'fast60': return B.t <= 45;
    case 'noGsk': return B.gUsed === 0;
    case 'gsk1': return B.gUsed <= 1;
    case 'noPot': return !B.potUsed;
    case 'max4': return B.size <= 4;
    case 'max5': return B.size <= 5;
    case 'needWar': return B.jobs.has('war');
    case 'needArc': return B.jobs.has('arc');
    case 'needMag': return B.jobs.has('mag');
    case 'needKni': return B.jobs.has('kni');
    case 'needRog': return B.jobs.has('rog');
    case 'noSag': return !B.jobs.has('sag');
    case 'onlyR': return B.onlyR;
    case 'elite': return B.eliteKilled > 0;
    case 'half': return B.minRatio >= 0.5;
  }
  return false;
}

// ---------- 開場教學戰鬥 ----------
function startIntro() {
  B = {
    r: 0, s: 0, intro: 1, phase: 0, waves: [{ mobs: [{ n: '果凍史萊姆', lv: 1 }, { n: '果凍史萊姆', lv: 1 }, { n: '果凍史萊姆', lv: 2 }] }], wi: 0, t: 0, wt: 0, over: 0, win: 0, log: [], last: '', gcd: {}, gUsed: 0, spd: 1,
    heroes: [], foes: [], deaths: 0, heroDied: 0, waveTimes: [], minRatio: 1, eliteKilled: 0, kills: 0, beasts: 0, bossKilled: 0,
    hero: { dealt: 0, taken: 0, healed: 0, crit: 0, backKill: 0, multiHit: 0 }, potUsed: 0, potCd: 0, poisoned: 0, pause: 0, gap: 0, fx: [], size: 2, onlyR: 1, jobs: new Set(),
  };
  const m = mkUnit(0, 'mira', 1); m.next = 99; B.heroes.push(m);
  spawnWave();
  B.foes.forEach(f => { f.st.pa = Math.round(f.st.pa * 0.6); f.st.ma = Math.round(f.st.ma * 0.6); f.hp = f.mhp = f.mhp * 2; f.next = brange(0.3, 0.9); });
  logp('米拉：「不、不要過來！我只是來採藥草的！」', 1);
  return B;
}
// 回傳 true 表示這一格時間不要再往下跑
function introScript() {
  const m = B.heroes.find(x => x.id === 'mira');
  if (B.phase === 0 && B.t > 2.6) {
    B.phase = 1;
    const h = mkUnit(0, 'hero', 1); h.next = 0.6; B.heroes.push(h); m.pos = 7; m.next = 1.2;
    logp('——就在這時，一個人影擋在了米拉前面！', 1); B.rebuild = 1; B.pause = 1; B.tutStep = 'intro1'; return true;
  }
  if (B.phase === 1 && B.t > 6) { B.phase = 2; B.pause = 1; B.tutStep = 'intro4'; return true; }
  if (B.phase === 2 && B.t > 8) {
    B.phase = 3; B.heroes.forEach(x => { x.hp = Math.max(1, Math.round(x.mhp * 0.35)); });
    logp('史萊姆們一起撲了過來！', 1); B.pause = 1; B.tutStep = 'intro5'; return true;
  }
  return false;
}

// 不用畫面、直接把一場戰鬥跑完（伺服器重播驗證用；手機也可以拿來測試）
function simBattle(r, s, seed, inputs, maxTick, tr) {
  startBattle(r, s, seed, tr); B.replay = 1; B.spd = 1;
  const inp = inputs || []; let i = 0; const lim = maxTick || 40000;
  while (!B.over && B.tick < lim) {
    while (i < inp.length && inp[i][0] <= B.tick) { const x = inp[i++]; if (x[1] === 'g') useGsk(x[2]); else if (x[1] === 'p') usePot(); }
    step(TICK); B.tick++;
  }
  return B;
}

// ---------- 每日試煉（訓練所） ----------
const TRIALS = {
  gold: { n: '金幣試煉', d: '60 秒內打金幣怪，傷害越高金幣越多，輸了也有' },
  exp: { n: '經驗試煉', d: '打倒 3 波敵人，經驗直接進經驗池' },
  stone: { n: '強化石試煉', d: '打倒試煉守護者，拿強化石' },
  shard: { n: '碎片試煉', d: '打倒 3 波敵人和頭目，自選職業拿碎片' },
};
const TRIALK = ['gold', 'exp', 'stone', 'shard'];
const TRIALDAY = [TRIALK, ['gold', 'exp'], ['stone', 'shard'], ['gold', 'exp'], ['stone', 'shard'], ['gold', 'shard'], ['exp', 'stone']];   // 0＝星期日
const TRIALREW = {
  gold: [6000, 13000, 20000, 28000, 35000, 42000, 48000, 57000, 63000, 87000],
  exp: [30000, 62000, 94000, 126000, 157000, 186000, 216000, 253000, 279000, 387000],
  stone: [40, 50, 55, 60, 70, 75, 80, 90, 100, 110],
  shard: [10, 30, 45, 55, 65, 70, 85, 90, 100, 115],
};
const TRIAL_FREE = 3, TRIAL_BUY = [50, 100], TRIAL_MAX = 10, TRIAL_GOLD_T = 60, TRIAL_GOLD_MIN = 0.3;
const DAYN = ['日', '一', '二', '三', '四', '五', '六'];
const trialUnlocked = () => !!(S.prog && S.prog.clear[stageKey(0, MIDS)]);   // 打完蘑菇森林第 10 關就開放
const trialOpen = k => TRIALDAY[wday()].includes(k);
const trialDays = k => [1, 2, 3, 4, 5, 6, 0].filter(d => TRIALDAY[d].includes(k));
function trialSt() { if (!S.trial) S.trial = { d: '', n: {}, b: {}, best: {}, gr: {}, job: 'kni' }; return S.trial; }
function trialReset() { const T = trialSt(), d = today(); if (T.d !== d) { T.d = d; T.n = {}; T.b = {}; T.t = {}; } }
const trialNow = () => { const T = trialSt(); return T.d === today() ? T : { n: {}, b: {}, t: {} }; };   // 過了換日還沒重置，也當作新的一天
const trialLeft = k => { const T = trialNow(); return TRIAL_FREE + (T.b[k] || 0) + ((T.t || {})[k] || 0) - (T.n[k] || 0); };
// 試煉次數券：今天這個試煉多 1 次（不算在寶石購買的次數裡）
function trialTix(k) { if (!TRIALS[k] || !trialUnlocked()) return '還沒開放'; trialReset(); if (!trialOpen(k)) return '今天沒開'; if ((S.cur.ttix || 0) < 1) return '沒有試煉次數券'; S.cur.ttix--; const T = trialSt(); T.t = T.t || {}; T.t[k] = (T.t[k] || 0) + 1; return ''; }
const trialFreeLeft = k => Math.max(0, TRIAL_FREE - (trialNow().n[k] || 0));
const trialBought = k => trialNow().b[k] || 0;
const trialBest = k => trialSt().best[k] || 0;
// 第 L 級的強度對應主線第 7L 關附近
function trialStage(lv) { const n = lv * 14; return [Math.floor((n - 1) / NSTG), (n - 1) % NSTG + 1]; }
const DMGMODE = { gold: 1, gboss: 1 };   // 打傷害的戰鬥：時間到或全倒都算打完，看造成多少傷害
function trialWaves(k, lv) {
  if (k === 'tower') return towerWaves(lv);
  if (k === 'gboss') return [{ boss: { n: gbossName(), lv: gbossLv(lv), big: 2, hpMul: 400, atMul: 0.8 }, mobs: [] }];
  const [r, s] = trialStage(lv);
  return seeded(`t-${k}-${lv}`, () => {
    const L = REGIONS[r].L, mobs = L[Math.min(4, Math.floor((s - 1) / 2))], ml = stageLv(r, s);
    const pack = (n, l) => { const a = []; for (let i = 0; i < n; i++) a.push({ n: pick(mobs), lv: l }); return a; };
    if (k === 'gold') {
      // 金幣怪很耐打、打人不太痛；血量＝這一級對應關卡全部怪物的血量（打得倒＝這一級過關）
      let hp = 0; for (const w of stageWaves0(r, s)) { for (const m of w.mobs) hp += monStats(m, 0).o.hp; if (w.boss) hp += monStats(w.boss, w.boss.big).o.hp; }
      const base = monStats({ n: '金幣怪', lv: ml + 1 }, 2).o.hp;
      return [{ boss: { n: '金幣怪', lv: ml + 1, big: 2, hpMul: hp * 1.0 / base, atMul: 0.35, gold: 1 }, mobs: [] }];
    }
    if (k === 'exp') return [{ mobs: pack(4, ml) }, { mobs: pack(5, ml) }, { mobs: pack(5, ml) }];
    if (k === 'stone') return [{ boss: { n: '試煉守護者', lv: ml + 1, big: 2, hpMul: 0.7 }, mobs: pack(2, ml) }];
    return [{ mobs: pack(4, ml) }, { mobs: pack(5, ml) }, { boss: { n: REGIONS[r].mid, lv: ml + 1, big: 1 }, mobs: pack(2, ml) }];
  });
}
// 能不能打這一級（伺服器也用同一套檢查）
function trialCheck(k, lv, sweep) {
  if (!TRIALS[k]) return '沒有這個試煉';
  if (!trialUnlocked()) return '打完蘑菇森林第 10 關才開放';
  trialReset();
  if (!trialOpen(k)) return `${TRIALS[k].n}今天沒開`;
  if (!(lv >= 1 && lv <= TRIAL_MAX && lv === Math.floor(lv))) return '級數不對';
  if (sweep ? !(k === 'gold' ? trialSt().gr[lv] > 0 : lv <= trialBest(k)) : lv > trialBest(k) + 1) return sweep ? '這一級還沒打過' : '要先打過上一級';
  if (trialLeft(k) < 1) return '今天的次數用完了';
  return '';
}
// 發獎勵（打贏、或金幣試煉依傷害比例）
function trialGive(k, lv, ratio, job) {
  const T = trialSt(), full = TRIALREW[k][lv - 1], g = { gold: 0, pool: 0, stone: 0, shard: {} };
  if (k === 'gold') { g.gold = Math.round(full * Math.max(TRIAL_GOLD_MIN, Math.min(1, ratio)) / 10) * 10; S.cur.gold += g.gold; }
  else if (k === 'exp') { g.pool = full; S.xpool += full; }
  else if (k === 'stone') { g.stone = full; S.cur.stone += full; }
  else { const j = JOBKEYS.includes(job) ? job : 'kni'; T.job = j; g.shard[j] = full; S.shard[j] += full; }
  T.n[k] = (T.n[k] || 0) + 1; qDaily('trial', 1); qWeekly('trial', 1);
  return g;
}
// 打完一場試煉（手機先算，伺服器用同樣的輸入重播一次）
function finishTrial(job) {
  const { k, lv } = B.trial, res = { win: B.win, trial: { k, lv } };
  if (!B.win) { save(); return res; }
  const e = trialCheck(k, lv, 0); if (e) { res.win = 0; res.err = e; save(); return res; }
  let ratio = 1;
  if (k === 'gold') { const g = B.foes.find(u => u.big); ratio = g ? Math.min(1, (g.mhp - Math.max(0, g.hp)) / g.mhp) : 1; if (g && !g.alive) ratio = 1; res.ratio = ratio; }
  const T = trialSt();
  if (k === 'gold') { T.gr[lv] = Math.max(T.gr[lv] || 0, Math.round(ratio * 1000) / 1000); if (ratio >= 1 && lv > trialBest(k)) { T.best[k] = lv; res.newBest = lv; } }
  else if (lv > trialBest(k)) { T.best[k] = lv; res.newBest = lv; }
  if (res.newBest) { res.medal = lv <= 3 ? 1 : lv <= 7 ? 2 : 3; S.cur.medal += res.medal; }   // 每一級第一次過關給勳章
  res.g = trialGive(k, lv, ratio, job); passGain('win'); save();
  return res;
}
function trialDone(k, lv, job, inp) {
  const e = trialCheck(k, lv, 0); if (e) return { err: e };
  if (!teamIds().includes('hero')) return { err: '主角要在隊伍裡' };
  const [r, s] = trialStage(lv);
  simBattle(r, s, undefined, Array.isArray(inp) ? inp.slice(0, 600) : [], undefined, { k, lv });
  return finishTrial(job);
}
function trialSweep(k, lv, job) {
  const e = trialCheck(k, lv, 1); if (e) return { err: e };
  const ratio = k === 'gold' ? trialSt().gr[lv] : 1;
  const g = trialGive(k, lv, ratio, job); passGain('sweep'); return { g, ratio };
}
// 一鍵掃蕩：今天有開的試煉，剩下的免費次數全部用打過的最高級掃完（不會花寶石）
function trialBestSweepLv(k) {
  if (k !== 'gold') return trialBest(k);
  const gr = trialSt().gr; let best = 0, bv = 0;
  for (let l = 1; l <= TRIAL_MAX; l++) if (gr[l] > 0) { const v = TRIALREW.gold[l - 1] * Math.max(TRIAL_GOLD_MIN, gr[l]); if (v >= bv) { bv = v; best = l; } }
  return best;
}
function trialSweepAll(job) {
  if (!trialUnlocked()) return { err: '打完蘑菇森林第 10 關才開放' };
  trialReset(); const out = [];
  for (const k of TRIALK) {
    if (!trialOpen(k)) continue;
    const lv = trialBestSweepLv(k); if (!lv) continue;
    let n = trialFreeLeft(k);
    while (n-- > 0 && trialLeft(k) > 0) { const x = trialSweep(k, lv, job); if (x.err) break; out.push({ k, lv, g: x.g }); }
  }
  if (!out.length) return { err: '沒有可以掃蕩的試煉' };
  return { list: out };
}
// ================= 試煉之塔 =================
// 一層一場，沒有次數限制、打輸沒有懲罰；每層第一次過關給獎勵，每 10 層有寶石
const TOWER_MAX = 140;
function towerSt() { if (!S.tower) S.tower = { f: 0 }; return S.tower; }
const towerBest = () => towerSt().f;
// 第 f 層的強度：主線第 f+5 關的怪等級；一般層再強一點（血 ×1.05、攻 ×1.1），頭目層用第 f 關那一區的頭目（原本的等級 +2）、不另外加強
// 超過最後一關之後每層再加 1.5%
function towerStage(f) { const n = Math.min(REGIONS.length * NSTG, f + 5); return [Math.floor((n - 1) / NSTG), (n - 1) % NSTG + 1]; }
function towerWaves(f) {
  const boss = !(f % 10), [r0, s] = towerStage(f), r = boss ? Math.min(REGIONS.length - 1, Math.floor((f - 1) / NSTG)) : r0, lv = boss ? stageLv(r, f % 20 ? MIDS : NSTG) + 2 : stageLv(r, s), over = 1 + 0.015 * Math.max(0, f + 5 - REGIONS.length * NSTG);
  const hm = boss ? 1 : 1.05 * over, am = boss ? 1 : 1.1 * over;
  return seeded(`tw-${f}`, () => {
    const ns = s === MIDS || s === NSTG ? s - 1 : s, src = boss ? stageWaves0(r, f % 20 ? MIDS : NSTG) : stageWaves0(r, ns);
    const up = m => Object.assign({}, m, { lv: m.big ? lv + 1 : lv, hpMul: +((m.hpMul || 1) * hm).toFixed(3), atMul: +((m.atMul || 1) * am).toFixed(3) });
    return src.map(w => Object.assign({}, w, { mobs: w.mobs.map(up) }, w.boss ? { boss: up(w.boss) } : {}));
  });
}
function towerCheck(f) {
  if (!trialUnlocked()) return '打完蘑菇森林第 10 關才開放';
  if (!(f >= 1 && f <= TOWER_MAX && f === Math.floor(f))) return '層數不對';
  if (f <= towerBest()) return '這一層已經打過了';
  if (f > towerBest() + 1) return '要先打過上一層';
  return '';
}
const towerRew = f => { const [r, s] = towerStage(f); return { gold: Math.round(stageGoldWant(r, s) * 3 / 10) * 10, stone: 10 + Math.floor(f / 2), gem: f % 10 ? 0 : 100 }; };
function finishTower() {
  const f = B.trial.lv, res = { win: B.win, tower: f };
  if (!B.win) { save(); return res; }
  const e = towerCheck(f); if (e) { res.win = 0; res.err = e; save(); return res; }
  const g = towerRew(f); S.cur.gold += g.gold; S.cur.stone += g.stone; S.cur.gem += g.gem; towerSt().f = f;
  res.g = g; passGain('win'); save(); return res;
}
function towerDone(f, inp) {
  const e = towerCheck(f); if (e) return { err: e };
  if (!teamIds().includes('hero')) return { err: '主角要在隊伍裡' };
  const [r, s] = towerStage(f);
  simBattle(r, s, undefined, Array.isArray(inp) ? inp.slice(0, 600) : [], undefined, { k: 'tower', lv: f });
  return finishTower();
}
function trialBuy(k) {
  if (!TRIALS[k]) return '沒有這個試煉';
  if (!trialUnlocked()) return '打完蘑菇森林第 10 關才開放';
  trialReset(); if (!trialOpen(k)) return `${TRIALS[k].n}今天沒開`;
  const T = trialSt(), b = T.b[k] || 0; if (b >= TRIAL_BUY.length) return '今天已經買滿了';
  if (S.cur.gem < TRIAL_BUY[b]) return '寶石不足';
  S.cur.gem -= TRIAL_BUY[b]; T.b[k] = b + 1; return '';
}
// 冒險這件小事 — 角色技能
// 每個角色 4 個技能：U 大招、其他三格是 A（冷卻好了自動放）或 P（被動）
// v：每個數值一組陣列（大招 Lv1～3、其他 Lv1～2）；說明裡的 #0 #1… 換成數值
// P 的 h 是「掛勾」：戰鬥引擎在對的時間點呼叫（見 battle.js 裡的 skMul / skSum / skRun）
const SKU = (n, d, v, f) => ({ k: 'U', n, d, v, f });
const SKA = (n, cd, d, v, f, self) => ({ k: 'A', n, cd, d, v, f, self: !!self });
const SKP = (n, d, v, h) => ({ k: 'P', n, d, v, h });

// ---------- 小工具 ----------
const skE = u => alive(opTeam(u)).filter(x => !x._shd), skAl = u => alive(myTeam(u));
const skFront = u => { const f = frontOf(opTeam(u)); return f.length ? f : skE(u); };
const skBack = u => { const b = backOf(opTeam(u)); return b.length ? b : skE(u); };
const skNear = (u, t, r) => t ? nearMates(opTeam(u), t, r) : [];
const lowR = l => l.length ? l.reduce((a, x) => x.hp / x.mhp < a.hp / a.mhp ? x : a, l[0]) : null;
const lowHp = l => l.length ? l.reduce((a, x) => x.hp < a.hp ? x : a, l[0]) : null;
const highHp = l => l.length ? l.reduce((a, x) => x.hp > a.hp ? x : a, l[0]) : null;
const uh = (u, t, m, o) => t && t.alive ? attack(u, t, m, Object.assign({ sk: 1, u: 1, ult: 1 }, o)) : 0;   // 大招的一擊
const ah = (u, t, m, o) => t && t.alive ? attack(u, t, m, Object.assign({ sk: 1 }, o)) : 0;                // 小技能的一擊
const bf = (t, k, v, dur, aura) => { if (t && t.alive) t.buffs.push({ k, v, t: dur, aura: aura ? 1 : 0 }); };
const NEGB = { defDown: 1, vuln: 1, mark: 1 };
const posBuffs = t => t.buffs.filter(b => !b.aura && !NEGB[b.k]);
const dispelU = t => { t.buffs = t.buffs.filter(b => b.aura || NEGB[b.k]); };
const atkOf = u => eff(u, JOBS[u.job].atk === 'm' ? 'ma' : 'pa');
const pct = v => v / 100;
// 狀態：燃燒 burn、中毒 poison、冰凍 freeze、暈眩 stun、減速 slow、破甲 brk、易傷 vuln、標記 mark（另外還有混亂 confuse）
function stA(t, k, dur, src, v) {
  if (!t || !t.alive) return false;
  const cc = k === 'stun' || k === 'freeze' || k === 'confuse';
  if (cc && t.immCC) return false;
  if (k === 'slow' && t.immSlow) return false;
  const d = t.big && (k === 'stun' || k === 'freeze') ? dur * 0.4 : dur;   // 頭目只吃 40% 時間
  switch (k) {
    case 'burn': addDot(t, atkOf(src) * 0.2 * (v || 1), dur, 'burn'); break;
    case 'poison': addDot(t, atkOf(src) * 0.15 * (v || 1), dur, 'poison'); B.poisoned++; if (src && src.side === 0) reqEvent('poisoned', 1); break;
    case 'stun': t.stun = Math.max(t.stun, d); break;
    case 'freeze': t.freeze = Math.max(t.freeze, d); break;
    case 'slow': t.slow = Math.max(t.slow, dur); break;
    case 'confuse': t.confuse = 1; break;
    case 'brk': bf(t, 'defDown', v || 0.25, dur); break;
    case 'vuln': bf(t, 'vuln', v || 0.2, dur); break;
    case 'mark': if (bval(t, 'mark') > 0) { const b = t.buffs.find(x => x.k === 'mark'); b.t = Math.max(b.t, dur); } else bf(t, 'mark', 1, dur); break;
  }
  if (src && (k === 'stun' || k === 'confuse')) skRun(src, 'daze', t);
  return true;
}
function stHas(t, k) {
  switch (k) {
    case 'burn': case 'poison': return t.dot.some(d => d.k === k);
    case 'dot': return t.dot.length > 0;
    case 'stun': return t.stun > 0;
    case 'freeze': return t.freeze > 0;
    case 'slow': return t.slow > 0;
    case 'brk': return bval(t, 'defDown') > 0;
    case 'vuln': return bval(t, 'vuln') > 0;
    case 'mark': return bval(t, 'mark') > 0;
    case 'any': return t.dot.length > 0 || t.stun > 0 || t.freeze > 0 || t.slow > 0 || t.confuse > 0 || bval(t, 'defDown') > 0 || bval(t, 'vuln') > 0 || bval(t, 'mark') > 0;
  }
  return false;
}
const healPct = (src, t, p) => heal(t, t.mhp * p, src, 1);
const every = (u, key, dt, sec) => { u[key] = (u[key] || 0) + dt; if (u[key] >= sec) { u[key] -= sec; return true; } return false; };

const SK = {};
// ================= 主角 =================
SK.h_adv = [
  SKU('冒險家之劍', '打目標 #0 倍，自己回 10% 血', [[1.8, 2.1, 2.4]], (u, V, t) => { uh(u, t, V[0]); healPct(u, u, 0.1); }),
  SKP('初心', '全隊攻擊 +#0%', [[5, 8]], { start: (u, V) => skAl(u).forEach(x => bf(x, 'atk', pct(V[0]), 9999, 1)) }),
];
SK.h_kni = [
  SKU('聖盾壁壘', '全隊護盾（主角血量 #0%），自己嘲諷 4 秒', [[20, 25, 30]], (u, V) => { skAl(u).forEach(x => x.shield += u.mhp * pct(V[0])); bf(u, 'taunt', 1, 4); }),
  SKA('盾擊', 8, '#0 倍並暈 1 秒', [[1.3, 1.6]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'stun', 1, u); }),
  SKP('守護意志', '物防、魔防 +#0%', [[15, 25]], { stat: (u, V, k) => k === 'pd' || k === 'md' ? 1 + pct(V[0]) : 1 }),
  SKA('挑釁', 14, '嘲諷 3 秒，期間受傷 -#0%', [[30, 40]], (u, V) => { bf(u, 'taunt', 1, 3); bf(u, 'guard', pct(V[0]), 3); }, 1),
];
SK.h_war = [
  SKU('旋風斬', '目標和周圍敵人 #0 倍', [[1.6, 1.9, 2.2]], (u, V, t) => { const ts = skNear(u, t, 30); fx('col', u, ts); ts.forEach(x => uh(u, x, V[0])); countMulti(u, ts.length); }),
  SKA('破甲斬', 7, '#0 倍並破甲 5 秒', [[1.3, 1.6]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'brk', 5, u); }),
  SKP('戰意', '每擊殺一個敵人攻擊 +#0%，最多 5 層', [[6, 10]], { kill: u => { u._ws = Math.min(5, (u._ws || 0) + 1); }, stat: (u, V, k) => k === 'pa' ? 1 + (u._ws || 0) * pct(V[0]) : 1 }),
  SKA('衝鋒', 12, '衝向後排血最少的敵人 #0 倍並暈 0.8 秒', [[1.5, 1.8]], (u, V) => { const x = lowHp(skBack(u)); ah(u, x, V[0]); stA(x, 'stun', 0.8, u); }),
];
SK.h_rog = [
  SKU('影襲', '血量最低的 3 個敵人各 #0 倍', [[1.5, 1.8, 2.1]], (u, V) => { const ts = skE(u).sort((a, b) => a.hp - b.hp).slice(0, 3); ts.forEach(x => uh(u, x, V[0])); countMulti(u, ts.length); }),
  SKA('毒刃', 6, '#0 倍並中毒', [[1.1, 1.4]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'poison', 5, u); }),
  SKP('趁虛而入', '對有負面狀態的敵人 +#0%', [[20, 30]], { out: (u, V, t) => stHas(t, 'any') ? 1 + pct(V[0]) : 1 }),
  SKA('煙霧彈', 15, '閃避 +#0% 4 秒，並標記目標', [[40, 50]], (u, V, t) => { bf(u, 'dodge', pct(V[0]), 4); stA(t, 'mark', 6, u); }),
];
SK.h_arc = [
  SKU('穿透箭', '一直線上的敵人 #0 倍，無視一半防禦', [[1.7, 2.0, 2.3]], (u, V, t) => { if (!t) return; const ts = lineMates(opTeam(u), t, u); fx('lane', u, t); ts.forEach(x => uh(u, x, V[0], { pierce: 0.5 })); countMulti(u, ts.length); }),
  SKA('標記射擊', 8, '#0 倍並標記 6 秒', [[1.2, 1.5]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'mark', 6, u); }),
  SKP('鷹眼', '爆擊率 +#0%', [[10, 15]], { crit: (u, V) => pct(V[0]) }),
  SKA('連射', 10, '連射 3 箭，各 #0 倍', [[0.6, 0.75]], (u, V, t) => { for (let i = 0; i < 3; i++) { const x = t && t.alive ? t : chooseTarget(u); ah(u, x, V[0]); } }),
];
SK.h_mag = [
  SKU('元素爆發', '目標附近 #0 倍並燃燒', [[1.5, 1.8, 2.1]], (u, V, t) => { const ts = skNear(u, t, 28); fx('col', u, ts); ts.forEach(x => { uh(u, x, V[0]); stA(x, 'burn', 4, u); }); countMulti(u, ts.length); }),
  SKA('火球', 7, '#0 倍並燃燒', [[1.4, 1.7]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'burn', 4, u); }),
  SKP('元素共鳴', '對燃燒或冰凍的敵人 +#0%', [[20, 30]], { out: (u, V, t) => stHas(t, 'burn') || stHas(t, 'freeze') ? 1 + pct(V[0]) : 1 }),
  SKA('寒冰箭', 11, '#0 倍並減速 3 秒', [[1.2, 1.5]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'slow', 3, u); }),
];
SK.h_sag = [
  SKU('治癒之光', '全體回 #0% 血', [[25, 32, 40]], (u, V) => skAl(u).forEach(x => healPct(u, x, pct(V[0])))),
  SKA('祝福', 10, '血量最低的隊友護盾 #0%', [[15, 22]], (u, V) => { const x = lowR(skAl(u)); if (x) x.shield += x.mhp * pct(V[0]); }, 1),
  SKP('慈悲', '治療量 +#0%', [[15, 25]], { healOut: (u, V) => 1 + pct(V[0]) }),
  SKA('淨化', 14, '解除全體負面狀態並回 #0% 血', [[8, 12]], (u, V) => skAl(u).forEach(x => { cleanseU(x); healPct(u, x, pct(V[0])); }), 1),
];

// 突進類技能：施展完留在目標旁邊繼續打，不會走回原地
// 記下出發點（_dashFrom），畫面才能從原本的位置衝過去
function dashTo(u, t) {
  if (!u || !t || !u.alive) return;
  u._dashFrom = { x: posX(u), y: posY(u), t: B.t };
  u.x = clamp(posX(t) + (u.side === 0 ? -12 : 12), 8, 192); u.y = posY(t);
  if (t.alive) setTgt(u, t);
}
// ================= 騎士 =================
SK.leo = [
  SKU('不動要塞', '替全隊承受傷害（只吃一半）#0 秒', [[4, 5, 6]], (u, V) => { bf(u, 'fortress', 1, V[0]); bf(u, 'def', 0.3, V[0]); }),
  SKP('統帥', '開場全隊防禦 +#0%', [[10, 15]], { start: (u, V) => skAl(u).forEach(x => bf(x, 'def', pct(V[0]), 9999, 1)) }),
  SKA('迷途突擊', 12, '衝向隨機一個敵人 1.5 倍並暈 #0 秒', [[1, 1.5]], (u, V) => { const x = bpick(skE(u)); dashTo(u, x); ah(u, x, 1.5); stA(x, 'stun', V[0], u); }),
  SKP('堅守陣線', '站前排時受傷再 -#0%', [[10, 15]], { inc: (u, V) => colOf(u) === 0 ? 1 - pct(V[0]) : 1 }),
];
SK.bryn = [
  SKU('聖盾審判', '嘲諷 5 秒，反彈受到傷害的 #0%', [[40, 50, 60]], (u, V) => { bf(u, 'reflect', pct(V[0]), 5); bf(u, 'taunt', 1, 5); }),
  SKA('勸誡', 12, '目標聽到想睡：減速 4 秒、能量 -#0', [[30, 45]], (u, V, t) => { if (!t) return; stA(t, 'slow', 4, u); if (!t.big) t.energy = Math.max(0, t.energy - V[0]); }),
  SKP('聖盾', '被打時 #0% 機率擋下一半傷害', [[15, 25]], { inc: (u, V) => { if (brnd() < pct(V[0])) { fx('block', u); return 0.5; } return 1; } }),   // 擋下時通知畫面播聖盾格擋
  SKA('審判之錘', 14, '#0 倍，目標減速中就再暈 1 秒', [[2, 2.4]], (u, V, t) => { const s = t && stHas(t, 'slow'); ah(u, t, V[0]); if (s) stA(t, 'stun', 1, u); }),
];
SK.grey = [
  SKU('老兵不死', '自己回 #0% 血，防禦 +40% 5 秒', [[30, 40, 50]], (u, V) => { healPct(u, u, pct(V[0])); bf(u, 'def', 0.4, 5); }),
  SKP('舊傷', '血越低防禦越高，最多 +#0%', [[60, 90]], { stat: (u, V, k) => k === 'pd' || k === 'md' ? 1 + pct(V[0]) * (1 - u.hp / u.mhp) : 1 }),
  SKP('百戰之軀', '血量低於 50% 時攻擊 +#0%', [[20, 30]], { stat: (u, V, k) => k === 'pa' && u.hp < u.mhp * 0.5 ? 1 + pct(V[0]) : 1 }),
  SKA('杖擊', 9, '#0 倍，目標減速中改成暈 1 秒', [[1.2, 1.5]], (u, V, t) => { const s = t && stHas(t, 'slow'); ah(u, t, V[0]); stA(t, s ? 'stun' : 'slow', s ? 1 : 3, u); }),
];
SK.sophia = [
  SKU('炫光鎧甲', '自己護盾 #0%，前排敵人被反光減速 4 秒', [[40, 50, 60]], (u, V) => { u.shield += u.mhp * pct(V[0]); skFront(u).forEach(x => stA(x, 'slow', 4, u)); }),
  SKP('貴族之盾', '開場護盾 #0% 血量', [[20, 30]], { start: (u, V) => { u.shield += u.mhp * pct(V[0]); } }),
  SKP('華甲', '有護盾時受傷 -#0%', [[15, 25]], { inc: (u, V) => u.shield > 0 ? 1 - pct(V[0]) : 1 }),
  SKA('甲冑修復', 12, '自己護盾 #0%', [[15, 20]], (u, V) => { u.shield += u.mhp * pct(V[0]); }, 1),
];
SK.can = [
  SKU('空殼衝擊', '衝進敵陣，周圍 #0 倍並破甲', [[1.5, 1.8, 2.1]], (u, V, t) => { const ts = skNear(u, t, 30); ts.forEach(x => { uh(u, x, V[0]); stA(x, 'brk', 5, u); }); countMulti(u, ts.length); }),
  SKP('無我', '免疫中毒和燃燒', [], { start: u => { u.immDot = 1; } }),
  SKP('汲毒', '場上每有一個中毒或燃燒的敵人，物防 +#0%', [[5, 8]], { stat: (u, V, k) => k === 'pd' ? 1 + pct(V[0]) * skE(u).filter(x => x.dot.length).length : 1 }),
  SKA('鐵壁反震', 10, '#0 倍並破甲 5 秒', [[1, 1.3]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'brk', 5, u); }),
];
SK.barton = [
  SKU('鐵門', '嘲諷 5 秒，防禦 +#0%', [[50, 65, 80]], (u, V) => { bf(u, 'taunt', 1, 5); bf(u, 'def', pct(V[0]), 5); }),
  SKP('引敵', '敵人常常改打他', [], { start: u => { u.ptaunt = 1; } }),
  SKA('盾推', 10, '#0 倍並減速 3 秒', [[1.1, 1.4]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'slow', 3, u); }),
  SKP('堅韌', '受傷 -#0%', [[8, 12]], { inc: (u, V) => 1 - pct(V[0]) }),
];
SK.david = [
  SKU('保全契約', '#0 秒內隊友受到致命傷會留 1 滴血', [[4, 5, 6]], (u, V) => skAl(u).forEach(x => bf(x, 'insure', 1, V[0]))),
  SKP('話術', '被打時 #0% 機率讓攻擊者發呆 1 秒', [[15, 20]], { hurt: (u, V, src) => { if (src && src.alive && src.side !== u.side && brnd() < pct(V[0])) { stA(src, 'stun', 1, u); if (brnd() < 0.3) logp(`${u.n}：「要不要考慮一下保險？」${src.n}聽得發呆了。`); } } }),
  SKA('迷惑', 12, '目標混亂（下一次行動跳過），能量 -#0', [[20, 35]], (u, V, t) => { if (!t) return; stA(t, 'confuse', 1, u); if (!t.big) t.energy = Math.max(0, t.energy - V[0]); }),
  SKP('成交', '每讓一個敵人發呆，自己回 #0% 血', [[3, 5]], { daze: (u, V) => { healPct(u, u, pct(V[0])); } }),
];
SK.dull = [
  SKU('大盾壓頂', '前排敵人 #0 倍並暈 1 秒', [[1.4, 1.7, 2.0]], (u, V) => { const ts = skFront(u); ts.forEach(x => { uh(u, x, V[0]); stA(x, 'stun', 1, u); }); countMulti(u, ts.length); }),
  SKP('巨盾', '受到物理傷害 -#0%', [[10, 15]], { inc: (u, V, src, o) => o && !o.m ? 1 - pct(V[0]) : 1 }),
  SKA('盾倒', 14, '自己倒地 2 秒不能動，但受傷 -#0%', [[60, 70]], (u, V) => { u.stun = Math.max(u.stun, 2); bf(u, 'guard', pct(V[0]), 2); }, 1),
  SKP('不動如山', '不會被暈、冰凍；Lv2 也不會被減速', [[1, 2]], { start: (u, V) => { u.immCC = 1; if (V[0] >= 2) u.immSlow = 1; } }),
];

// ================= 戰士 =================
SK.redmane = [
  SKU('怒吼戰斧', '前排敵人 #0 倍並破甲 6 秒', [[1.8, 2.1, 2.4]], (u, V) => { const ts = skFront(u); dashTo(u, ts.includes(u.tgt) ? u.tgt : ts[0]); ts.forEach(x => { uh(u, x, V[0]); stA(x, 'brk', 6, u, 0.3); }); countMulti(u, ts.length); }),
  SKP('族長之吼', '每次放完大招，全隊攻擊 +#0% 6 秒', [[10, 15]], { ultDone: (u, V) => skAl(u).forEach(x => bf(x, 'atk', pct(V[0]), 6)) }),
  SKA('裂地跳斬', 10, '目標 #0 倍，周圍敵人 0.8 倍', [[1.5, 1.8]], (u, V, t) => { dashTo(u, t); if (!t) return; const ts = skNear(u, t, 26); ah(u, t, V[0]); ts.forEach(x => { if (x !== t) ah(u, x, 0.8); }); }),
  SKP('不屈', '血量低於 30% 時吸血 +#0%', [[15, 25]], { hit: (u, V, t, d) => { if (u.hp < u.mhp * 0.3) heal(u, d * pct(V[0]), null, 2); } }),
];
SK.elena = [
  SKU('千刃斬', '對單一敵人連砍 6 次，每次 #0 倍', [[0.6, 0.7, 0.8]], (u, V, t) => { dashTo(u, t); for (let i = 0; i < 6; i++) { const x = t && t.alive ? t : chooseTarget(u); uh(u, x, V[0]); } }),
  SKP('漣漪', '普攻 #0% 機率順手砍到旁邊另一個敵人 0.8 倍', [[20, 30]], { normal: (u, V, t) => { if (brnd() < pct(V[0])) { const o = skNear(u, t, 30).filter(x => x !== t); if (o.length) attack(u, bpick(o), 0.8, { ex: 1 }); } } }),
  SKA('雙劍交錯', 8, '砍 2 下各 #0 倍，第二下必爆擊', [[0.8, 1.0]], (u, V, t) => { dashTo(u, t); ah(u, t, V[0]); ah(u, t, V[0], { crit: 1 }); }),
  SKP('劍舞', '每次爆擊速度 +#0%，最多 5 層', [[5, 8]], { hit: (u, V, t, d, o, c) => { if (c) u._dance = Math.min(5, (u._dance || 0) + 1); }, stat: (u, V, k) => k === 'spd' ? 1 + (u._dance || 0) * pct(V[0]) : 1 }),
];
SK.bobo = [
  SKU('連環拳', '連打 8 下，每下 #0 倍', [[0.35, 0.42, 0.5]], (u, V, t) => { for (let i = 0; i < 8; i++) { const x = t && t.alive ? t : chooseTarget(u); uh(u, x, V[0]); } }),
  SKP('連擊', '攻擊 #0% 機率多打一次', [[25, 35]], { normal: (u, V, t) => { if (t && t.alive && brnd() < pct(V[0])) attack(u, t, 1, { ex: 1 }); } }),
  SKP('熱身', '連續打同一個目標，每次 +#0%，最多 5 層', [[5, 8]], { out: (u, V, t) => { if (u._lt !== t) { u._lt = t; u._heat = 0; } return 1 + (u._heat || 0) * pct(V[0]); }, hit: u => { u._heat = Math.min(5, (u._heat || 0) + 1); } }),
  SKA('上勾拳', 11, '#0 倍，目標暈眩或冰凍中傷害加倍', [[1.3, 1.6]], (u, V, t) => { if (!t) return; ah(u, t, V[0] * (t.stun > 0 || t.freeze > 0 ? 2 : 1)); }),
];
SK.baker = [
  SKU('醉拳亂舞', '隨機砸 5 次，每次 #0 倍', [[0.7, 0.85, 1.0]], (u, V) => { for (let i = 0; i < 5; i++) { const l = skE(u); if (!l.length) break; uh(u, bpick(l), V[0]); } }),
  SKP('醉步', '被攻擊時 #0% 機率搖搖晃晃閃開', [[15, 25]], { dodge: (u, V) => pct(V[0]) }),
  SKP('酒勁', '攻擊落空後，下一擊 +#0%', [[40, 60]], { miss: (u, V) => { u._nextMul = 1 + pct(V[0]); } }),
  SKA('酒焰', 12, '目標附近 #0 倍，燃燒中的敵人傷害加倍', [[0.8, 1.0]], (u, V, t) => skNear(u, t, 24).forEach(x => ah(u, x, V[0] * (stHas(x, 'burn') ? 2 : 1)))),
];
SK.mord = [
  SKU('決鬥', '挑血量最高的敵人 #0 倍', [[2.5, 3.0, 3.5]], (u, V) => { uh(u, highHp(skE(u)), V[0]); }),
  SKP('先手', '開場第一擊必爆擊；Lv2 再 +#0%', [[0, 50]], { start: (u, V) => { u._nextCrit = 1; if (V[0]) u._nextMul = 1 + pct(V[0]); } }),
  SKP('禮儀', '攻擊滿血敵人 +#0%', [[30, 45]], { out: (u, V, t) => t.hp >= t.mhp ? 1 + pct(V[0]) : 1 }),
  SKA('致意', 12, '閃避 +30% 3 秒，下一擊 #0 倍', [[2, 2.4]], (u, V) => { bf(u, 'dodge', 0.3, 3); u._nextMul = V[0]; }, 1),
];
SK.strong = [
  SKU('赤鐵錘', '#0 倍，燃燒＋破甲', [[1.6, 1.9, 2.2]], (u, V, t) => { uh(u, t, V[0]); stA(t, 'burn', 4, u); stA(t, 'brk', 5, u); }),
  SKP('熾鐵', '普攻 #0% 機率燃燒', [[15, 25]], { normal: (u, V, t) => { if (brnd() < pct(V[0])) stA(t, 'burn', 4, u); } }),
  SKA('鍛打', 9, '#0 倍並破甲 4 秒', [[1.2, 1.5]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'brk', 4, u); }),
  SKP('熱血', '隊友倒下時攻擊 +#0%', [[20, 30]], { allyDie: (u, V) => bf(u, 'atk', pct(V[0]), 60) }),
];
SK.mike = [
  SKU('激勵', '全隊攻擊 +#0% 6 秒', [[15, 20, 25]], (u, V) => skAl(u).forEach(x => bf(x, 'atk', pct(V[0]), 6))),
  SKP('狂戰士', '每次攻擊物攻 +#0%，最多 +20%', [[2, 3]], { normal: (u, V) => { u.atkStack += pct(V[0]); } }),
  SKA('鐵軀', 10, '自己護盾 #0%', [[12, 18]], (u, V) => { u.shield += u.mhp * pct(V[0]); }, 1),
  SKP('督促', '前排隊友攻擊 +#0%', [[5, 8]], { start: (u, V) => skAl(u).filter(x => colOf(x) === 0).forEach(x => bf(x, 'atk', pct(V[0]), 9999, 1)) }),
];
SK.wang = [
  SKU('犁地橫掃', '前排敵人 #0 倍並減速', [[1.5, 1.8, 2.1]], (u, V) => { const ts = skFront(u); ts.forEach(x => { uh(u, x, V[0]); stA(x, 'slow', 3, u); }); countMulti(u, ts.length); }),
  SKP('驅獸', '打野獸 +#0%', [[30, 45]], { out: (u, V, t) => t.beast ? 1 + pct(V[0]) : 1 }),
  SKA('毒肥', 12, '目標中毒（#0 倍強度）＋減速', [[1, 1.4]], (u, V, t) => { stA(t, 'poison', 5, u, V[0]); stA(t, 'slow', 3, u); }),
  SKP('耐勞', '每 5 秒回 #0% 血', [[2, 3]], { tick: (u, V, dt) => { if (every(u, '_tw', dt, 5)) heal(u, u.mhp * pct(V[0]), u, 2); } }),
];
SK.no2 = [
  SKU('傭兵突擊', '單體 #0 倍並中毒', [[2.2, 2.6, 3.0]], (u, V, t) => { uh(u, t, V[0]); stA(t, 'poison', 5, u); }),
  SKP('傭金', '戰鬥後金幣 +15%', [], {}),
  SKA('刺擊', 8, '#0 倍並中毒', [[1.3, 1.6]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'poison', 5, u); }),
  SKP('無影', '閃避 +#0%', [[10, 15]], { dodge: (u, V) => pct(V[0]) }),
];

// ================= 盜賊 =================
SK.night = [
  SKU('影縫', '敵方後排全體 #0 倍', [[1.6, 1.9, 2.2]], (u, V) => { const ts = skBack(u); dashTo(u, ts[0]); ts.forEach(x => uh(u, x, V[0])); countMulti(u, ts.length); }),
  SKP('名片', '每次攻擊留下名片（標記）；大招打有名片的敵人 +#0%', [[40, 60]], { hit: (u, V, t, d, o) => { if (!o.u) stA(t, 'mark', 6, u); }, out: (u, V, t, o) => o.u && stHas(t, 'mark') ? 1 + pct(V[0]) : 1 }),
  SKA('影步', 9, '閃到後排血最少的敵人旁 #0 倍並標記', [[1.5, 1.8]], (u, V) => { const x = lowHp(skBack(u)); dashTo(u, x); ah(u, x, V[0]); stA(x, 'mark', 6, u); }),
  SKP('怪盜', '擊殺時能量 +#0', [[30, 50]], { kill: (u, V) => { u.energy = Math.min(100, u.energy + V[0]); } }),
];
SK.lilith = [
  SKU('斷罪', '血量比例最低的敵人 #0 倍', [[4, 4.8, 5.6]], (u, V) => { const x = lowR(skE(u)); dashTo(u, x); uh(u, x, V[0]); if (x && !x.alive) skRun(u, 'exec'); }),
  SKP('噤聲', '斷罪殺死目標時，返還 #0 能量', [[50, 80]], { exec: (u, V) => { u.energy = Math.min(100, u.energy + V[0]); } }),
  SKA('暗刃', 7, '#0 倍並中毒', [[1.3, 1.6]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'poison', 5, u); }),
  SKP('處決者', '對血量低於 30% 的敵人 +#0%', [[25, 40]], { out: (u, V, t) => t.hp < t.mhp * 0.3 ? 1 + pct(V[0]) : 1 }),
];
SK.ling = [   // 泠（代號 0）
  SKU('鬼刃・六連', '六刀依序砍不同的敵人，每刀 #0 倍並附上鬼火（燃燒 4 秒）；鬼神型態時改放「鬼王降臨・滅卻」：敵方全體 #0×3 倍並附上鬼火', [[0.8, 0.95, 1.1]], (u, V) => {
    const es = skE(u); if (!es.length) return;
    if (u.oni) { es.forEach(x => { uh(u, x, V[0] * 3); if (x.alive) stA(x, 'burn', 4, u); }); countMulti(u, es.length); return; }   // 鬼王降臨・滅卻
    dashTo(u, es[0]); for (let i = 0; i < 6; i++) { const al = skE(u); if (!al.length) break; const x = al.includes(es[i % es.length]) ? es[i % es.length] : al[i % al.length]; uh(u, x, V[0]); if (x.alive) stA(x, 'burn', 4, u); } countMulti(u, Math.min(6, es.length)); }),
  SKP('???', '血量歸零時直接回滿血、召喚鬼神，切換成鬼神型態直到戰鬥結束（一場一次）', [], { lethal: u => { if (u._oni) return false; u._oni = 1; u.oni = 1; u.hp = u.mhp; u.dot = []; u.stun = u.freeze = u.confuse = 0; u.ultN = '鬼王降臨・滅卻'; fx('oni', u); logp(`${u.n}：鬼神，降臨。`, 1); return true; } }),
  SKA('鬼刃・裂空', 9, '一道劍氣貫穿整條直線上的敵人 #0 倍', [[1.6, 1.9]], (u, V, t) => { if (!t) return; const ts = lineMates(opTeam(u), t, u); ts.forEach(x => ah(u, x, V[0])); countMulti(u, ts.length); }),
  SKA('鬼刃・落花斬', 12, '斬擊後挑起一刀，在目標身上炸開落花：目標 #0 倍，周圍的敵人 #1 倍', [[2.0, 2.4], [0.8, 1.0]], (u, V, t) => { if (!t) return; ah(u, t, V[0]); const ns = opTeam(u).filter(x => x.alive && x !== t && dist(x, t) < 36); ns.forEach(x => ah(u, x, V[1])); countMulti(u, 1 + ns.length); }),
];
SK.fox = [
  SKU('情報網', '全部敵人標記＋破甲 #0 秒', [[5, 6, 7]], (u, V) => skE(u).forEach(x => { stA(x, 'mark', V[0], u); stA(x, 'brk', V[0], u); })),
  SKP('瓦解', '攻擊會消除敵人的增益', [], { hit: (u, V, t) => dispelU(t) }),
  SKP('情報交易', '打標記的敵人爆擊率 +#0%', [[20, 30]], { crit: (u, V, t) => stHas(t, 'mark') ? pct(V[0]) : 0 }),
  SKA('偷襲', 10, '#0 倍，目標沒有增益時再 +50%', [[1.4, 1.7]], (u, V, t) => { if (!t) return; ah(u, t, V[0] * (posBuffs(t).length ? 1 : 1.5)); }),
];
SK.mouth = [
  SKU('劇毒秘方', '全體敵人強力中毒（#0 倍強度）', [[1.5, 1.8, 2.1]], (u, V) => skE(u).forEach(x => stA(x, 'poison', 6, u, V[0]))),
  SKP('淬毒', '攻擊附帶中毒（#0 倍強度）', [[1, 1.3]], { hit: (u, V, t, d, o) => { if (!o.ex && !o.u) stA(t, 'poison', 5, u, V[0]); } }),
  SKP('毒理', '對中毒的敵人 +#0%', [[20, 30]], { out: (u, V, t) => stHas(t, 'poison') ? 1 + pct(V[0]) : 1 }),
  SKA('毒霧', 12, '目標附近中毒（#0 倍強度）＋減速', [[1, 1.3]], (u, V, t) => skNear(u, t, 26).forEach(x => { stA(x, 'poison', 5, u, V[0]); stA(x, 'slow', 3, u); })),
];
SK.twins = [
  SKU('雙星合擊', '兩人各挑一個敵人連砍 3 下，每下 #0 倍', [[0.55, 0.65, 0.75]], (u, V, t) => { const o = skE(u).filter(x => x !== t); const t2 = o.length ? pickNear(u, o) : t; for (const x of [t, t2]) for (let i = 0; i < 3; i++) uh(u, x, V[0], { second: i > 0 }); }),
  SKP('雙子', '每次攻擊打兩下，各 #0 倍', [[0.6, 0.7]], { normalAtk: (u, V, t) => { attack(u, t, V[0]); if (t.alive) attack(u, t, V[0], { second: 1 }); return true; } }),
  SKP('爭鋒', '同一個目標被打第二下時 +#0%', [[15, 25]], { out: (u, V, t, o) => o.second ? 1 + pct(V[0]) : 1 }),
  SKA('分襲', 12, '前排、後排各一個敵人 #0 倍', [[1, 1.3]], (u, V) => { ah(u, bpick(skFront(u)), V[0]); ah(u, bpick(skBack(u)), V[0]); }),
];
SK.rat = [
  SKU('順手牽羊', '#0 倍，偷走增益、能量 -30', [[1.8, 2.1, 2.4]], (u, V, t) => { if (!t) return; uh(u, t, V[0]); dispelU(t); if (!t.big) t.energy = Math.max(0, t.energy - 30); }),
  SKP('閃亮亮', '戰鬥後掉寶 +25%', [], {}),
  SKA('齧咬', 8, '#0 倍並中毒', [[1.1, 1.4]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'poison', 5, u); }),
  SKP('鑑寶', '打精英怪 +#0%', [[15, 25]], { out: (u, V, t) => t.elite ? 1 + pct(V[0]) : 1 }),
];
SK.afei = [
  SKU('空中迴旋', '前排敵人 #0 倍，自己閃避 +50% 3 秒', [[1.4, 1.7, 2.0]], (u, V) => { const ts = skFront(u); ts.forEach(x => uh(u, x, V[0])); countMulti(u, ts.length); bf(u, 'dodge', 0.5, 3); }),
  SKP('閃避', '閃避 +#0%', [[10, 15]], { dodge: (u, V) => pct(V[0]) }),
  SKA('飛刀', 9, '#0 倍並減速', [[1.1, 1.4]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'slow', 3, u); }),
  SKP('翻身反擊', '閃避成功後，下一擊 +#0%', [[40, 60]], { dodged: (u, V) => { u._nextMul = 1 + pct(V[0]); } }),
];
SK.knife = [
  SKU('滿漢全席', '#0 倍，中毒＋燃燒', [[1.5, 1.8, 2.1]], (u, V, t) => { uh(u, t, V[0]); stA(t, 'poison', 5, u); stA(t, 'burn', 4, u); }),
  SKP('庖丁解牛', '對中毒或燃燒的敵人 +#0%', [[40, 55]], { out: (u, V, t) => t.dot.length ? 1 + pct(V[0]) : 1 }),
  SKA('細切', 8, '#0 倍並中毒', [[1, 1.3]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'poison', 5, u); }),
  SKP('刀工', '爆擊率 +#0%', [[8, 12]], { crit: (u, V) => pct(V[0]) }),
];

// ================= 弓手 =================
SK.sylvie = [
  SKU('流星箭雨', '敵方全體 #0 倍', [[1.3, 1.55, 1.8]], (u, V) => { const ts = skE(u); ts.forEach(x => uh(u, x, V[0])); countMulti(u, ts.length); }),
  SKP('迷矢', '25% 機率射偏到隨機敵人，但傷害 +#0%', [[50, 70]], { normalAtk: (u, V, t) => { if (brnd() >= 0.25) return false; attack(u, bpick(skE(u)), 1 + pct(V[0])); return true; } }),
  SKA('精靈之箭', 10, '貫穿一直線 #0 倍', [[1.2, 1.5]], (u, V, t) => { if (!t) return; fx('lane', u, t); lineMates(opTeam(u), t, u).forEach(x => ah(u, x, V[0])); }),
  SKP('精靈之風', '放完大招速度 +#0% 5 秒', [[20, 30]], { ultDone: (u, V) => bf(u, 'spd', pct(V[0]), 5) }),
];
SK.hawk = [
  SKU('致命一擊', '#0 倍，必爆擊、無視防禦', [[3, 3.6, 4.2]], (u, V, t) => { uh(u, t, V[0], { crit: 1, pierce: 1, sure: 1 }); }),
  SKP('獨眼', '爆擊傷害 +#0%', [[30, 50]], { critDmg: (u, V) => pct(V[0]) }),
  SKA('瞄準', 12, '標記目標 #0 秒，下一擊必爆擊', [[6, 9]], (u, V, t) => { stA(t, 'mark', V[0], u); u._nextCrit = 1; }),
  SKP('賞金', '擊殺標記的敵人能量 +#0', [[40, 60]], { kill: (u, V, t) => { if (stHas(t, 'mark')) u.energy = Math.min(100, u.energy + V[0]); } }),
];
SK.gugu = [
  SKU('群鴿亂舞', '敵方全體 #0 倍並標記', [[0.9, 1.1, 1.3]], (u, V) => { const ts = skE(u); ts.forEach(x => { uh(u, x, V[0]); stA(x, 'mark', 6, u); }); countMulti(u, ts.length); }),
  SKP('鴿眼', '打標記的敵人必中且 +#0%', [[15, 25]], { sure: (u, V, t) => stHas(t, 'mark'), out: (u, V, t) => stHas(t, 'mark') ? 1 + pct(V[0]) : 1 }),
  SKA('偵察', 11, '標記血最少的敵人 #0 秒', [[6, 9]], (u, V) => { stA(lowHp(skE(u)), 'mark', V[0], u); }, 1),
  SKP('鴿啄', '普攻 #0% 機率多啄一下 0.4 倍', [[20, 30]], { normal: (u, V, t) => { if (t && t.alive && brnd() < pct(V[0])) attack(u, t, 0.4, { ex: 1 }); } }),
];
SK.jack = [
  SKU('陷阱網', '目標附近 #0 倍並減速 4 秒', [[1.2, 1.5, 1.8]], (u, V, t) => { const ts = skNear(u, t, 28); fx('col', u, ts); ts.forEach(x => { uh(u, x, V[0]); stA(x, 'slow', 4, u); }); countMulti(u, ts.length); }),
  SKP('獵人本能', '對減速的敵人 +#0%', [[25, 40]], { out: (u, V, t) => stHas(t, 'slow') ? 1 + pct(V[0]) : 1 }),
  SKP('狩獵', '打野獸 +#0%', [[30, 45]], { out: (u, V, t) => t.beast ? 1 + pct(V[0]) : 1 }),
  SKA('捕獸夾', 10, '#0 倍，減速＋暈 0.5 秒', [[1, 1.3]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'slow', 3, u); stA(t, 'stun', 0.5, u); }),
];
SK.vivian = [
  SKU('攻城弩', '#0 倍並暈 1.5 秒', [[3, 3.5, 4]], (u, V, t) => { uh(u, t, V[0]); stA(t, 'stun', 1.5, u); }),
  SKP('一發入魂', '攻擊慢很多，但每發 #0 倍', [[3, 3.3]], { stat: (u, V, k) => k === 'spd' ? 1 / 1.9 : 1, normalAtk: (u, V, t) => { attack(u, t, V[0]); return true; } }),
  SKP('先發制人', '打滿血敵人 +#0%', [[40, 60]], { out: (u, V, t) => t.hp >= t.mhp ? 1 + pct(V[0]) : 1 }),
  SKA('快速裝填', 14, '立刻射一發 #0 倍', [[2, 2.4]], (u, V, t) => { ah(u, t, V[0]); }),
];
SK.lily = [
  SKU('三連矢', '對目標連射 3 箭，各 #0 倍', [[0.8, 0.95, 1.1]], (u, V, t) => { for (let i = 0; i < 3; i++) { const x = t && t.alive ? t : chooseTarget(u); uh(u, x, V[0]); } }),
  SKP('絆足箭', '普攻 #0% 機率減速', [[15, 25]], { normal: (u, V, t) => { if (brnd() < pct(V[0])) stA(t, 'slow', 3, u); } }),
  SKA('火矢', 9, '#0 倍並燃燒', [[1.2, 1.5]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'burn', 4, u); }),
  SKP('獵人傳承', '打前排敵人 +#0%', [[10, 15]], { out: (u, V, t) => isFront(t) ? 1 + pct(V[0]) : 1 }),
];
SK.wood = [
  SKU('彈弓連發', '隨機 4 個敵人各 #0 倍並暈 0.8 秒', [[0.9, 1.1, 1.3]], (u, V) => { for (let i = 0; i < 4; i++) { const l = skE(u); if (!l.length) break; const x = bpick(l); uh(u, x, V[0]); stA(x, 'stun', 0.8, u); } }),
  SKP('重擊彈', '#0% 機率擊暈', [[12, 18]], { normal: (u, V, t) => { if (brnd() < pct(V[0])) stA(t, 'stun', 1, u); } }),
  SKA('碎石彈', 8, '#0 倍並破甲', [[1.1, 1.4]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'brk', 4, u); }),
  SKP('伐木之力', '打頭目 +#0%', [[10, 15]], { out: (u, V, t) => t.big ? 1 + pct(V[0]) : 1 }),
];
SK.fatty = [
  SKU('飽食一擊', '自己回 #0% 血，再射 1.8 倍', [[25, 30, 35]], (u, V, t) => { healPct(u, u, pct(V[0])); uh(u, t, 1.8); }),
  SKP('飽滿', '血量高於 70% 時傷害 +#0%', [[10, 15]], { out: (u, V) => u.hp > u.mhp * 0.7 ? 1 + pct(V[0]) : 1 }),
  SKA('雞腿投擲', 10, '#0 倍並暈 1 秒', [[1, 1.3]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'stun', 1, u); }),
  SKP('食補', '受到的治療 +#0%', [[15, 25]], { healIn: (u, V) => 1 + pct(V[0]) }),
];
SK.laura = [
  SKU('集結號令', '全隊速度 +#0% 5 秒', [[20, 25, 30]], (u, V) => skAl(u).forEach(x => bf(x, 'spd', pct(V[0]), 5))),
  SKP('加練', '普攻 #0% 機率多射一箭 0.6 倍', [[15, 20]], { normal: (u, V, t) => { if (t && t.alive && brnd() < pct(V[0])) attack(u, t, 0.6, { ex: 1 }); } }),
  SKA('毒箭', 9, '#0 倍並中毒', [[1, 1.3]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'poison', 5, u); }),
  SKP('領隊', '後排隊友速度 +#0%', [[5, 8]], { start: (u, V) => skAl(u).filter(x => colOf(x) === 2).forEach(x => bf(x, 'spd', pct(V[0]), 9999, 1)) }),
];

// ================= 法師 =================
SK.augus = [
  SKU('隕石術', '敵方全體 #0 倍並燃燒', [[1.6, 1.9, 2.2]], (u, V) => { const ts = skE(u); ts.forEach(x => { uh(u, x, V[0]); stA(x, 'burn', 4, u); }); countMulti(u, ts.length); }),
  SKP('健忘', '放完大招 #0% 機率忘記放過了，能量立刻回 50', [[30, 45]], { ultDone: (u, V) => { if (brnd() < pct(V[0])) { u.energy = 50; logp(`${u.n}：「咦，我剛剛放過了嗎？」`); } } }),
  SKA('火雨', 12, '目標附近 #0 倍並燃燒', [[1, 1.3]], (u, V, t) => { const ts = skNear(u, t, 28); fx('col', u, ts); ts.forEach(x => { ah(u, x, V[0]); stA(x, 'burn', 4, u); }); }),
  SKP('悠久學識', '魔攻 +#0%', [[10, 15]], { stat: (u, V, k) => k === 'ma' ? 1 + pct(V[0]) : 1 }),
];
SK.karen = [
  SKU('絕對零度', '敵方全體 0.8 倍並冰凍 #0 秒', [[2.5, 3, 3.5]], (u, V) => { skE(u).forEach(x => { uh(u, x, 0.8); stA(x, 'freeze', V[0], u); }); }),
  SKP('碎冰', '打冰凍的敵人 +#0%', [[40, 60]], { out: (u, V, t) => stHas(t, 'freeze') ? 1 + pct(V[0]) : 1 }),
  SKA('冰槍', 9, '#0 倍，目標減速中就直接冰凍 1.5 秒', [[1.3, 1.6]], (u, V, t) => { const s = t && stHas(t, 'slow'); ah(u, t, V[0]); if (s) stA(t, 'freeze', 1.5, u); else stA(t, 'slow', 3, u); }),
  SKP('絕對領域', '被近戰打到時，攻擊者減速 #0 秒', [[3, 4]], { hurt: (u, V, src, d, o) => { if (src && src.alive && isMelee(src) && !(o && o.m)) stA(src, 'slow', V[0], u); } }),
];
SK.bibi = [
  SKU('蛙化術', '隨機一個敵人變青蛙，暈 #0 秒（頭目較短）', [[4, 5, 6]], (u, V) => { const x = bpick(skE(u)); if (x) { stA(x, 'stun', V[0], u); logp(`${x.n}變成了青蛙！呱。`); } }),
  SKP('混沌咒語', '每次隨機放群體、重擊或火焰', [], { normalAtk: (u, V, t) => { const r = brnd(); if (r < 0.33) { const ts = skE(u); ts.forEach(x => attack(u, x, 0.6)); countMulti(u, ts.length); } else if (r < 0.66) attack(u, t, 1.7); else { attack(u, t, 0.9); stA(t, 'burn', 4, u); } return true; } }),
  SKP('蛙鳴', '打混亂或暈眩的敵人 +#0%', [[25, 40]], { out: (u, V, t) => t.stun > 0 || t.confuse > 0 ? 1 + pct(V[0]) : 1 }),
  SKA('長舌纏', 10, '#0 倍並減速', [[1.2, 1.5]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'slow', 3, u); }),
];
SK.fireguy = [
  SKU('究極火球', '單體 #0 倍並燃燒', [[3, 3.5, 4]], (u, V, t) => { uh(u, t, V[0]); stA(t, 'burn', 5, u, 1.5); }),
  SKP('灼燒', '攻擊附帶燃燒（#0 倍強度）', [[1, 1.3]], { hit: (u, V, t, d, o) => { if (!o.ex && !o.u) stA(t, 'burn', 4, u, V[0]); } }),
  SKP('火上加油', '打燃燒的敵人 +#0%', [[25, 40]], { out: (u, V, t) => stHas(t, 'burn') ? 1 + pct(V[0]) : 1 }),
  SKA('連珠火球', 10, '隨機 3 發，各 #0 倍', [[0.6, 0.75]], (u, V) => { for (let i = 0; i < 3; i++) { const l = skE(u); if (!l.length) break; ah(u, bpick(l), V[0]); } }),
];
SK.nova = [
  SKU('完美解答', '全體敵人破甲；已經破甲的再吃 #0 倍', [[2, 2.4, 2.8]], (u, V) => { skE(u).forEach(x => { if (stHas(x, 'brk')) uh(u, x, V[0]); else stA(x, 'brk', 6, u); }); }),
  SKP('首席', '自己滿血時魔攻 +#0%', [[20, 30]], { stat: (u, V, k) => k === 'ma' && u.hp >= u.mhp ? 1 + pct(V[0]) : 1 }),
  SKA('魔力飛彈', 7, '2 發，各 #0 倍', [[0.7, 0.85]], (u, V, t) => { ah(u, t, V[0]); ah(u, t && t.alive ? t : chooseTarget(u), V[0]); }),
  SKP('弱點分析', '打破甲的敵人 +#0%', [[20, 30]], { out: (u, V, t) => stHas(t, 'brk') ? 1 + pct(V[0]) : 1 }),
];
SK.erin = [
  SKU('失控咒文', '前排敵人 #0 倍，隨機燃燒、中毒或減速', [[1.2, 1.4, 1.6]], (u, V) => { const ts = skFront(u); ts.forEach(x => { uh(u, x, V[0]); const k = bpick(['burn', 'poison', 'slow']); stA(x, k, k === 'slow' ? 3 : 4, u); }); countMulti(u, ts.length); }),
  SKP('誤咒', '普攻改成打前排全部，各 #0 倍', [[0.6, 0.7]], { normalAtk: (u, V, t) => { const ts = skFront(u); ts.forEach(x => attack(u, x, V[0])); countMulti(u, ts.length); return true; } }),
  SKA('焰果', 9, '#0 倍並燃燒', [[1.1, 1.4]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'burn', 4, u); }),
  SKP('新生之力', '能量獲得 +#0%', [[10, 20]], { energy: (u, V) => 1 + pct(V[0]) }),
];
SK.tom = [
  SKU('幻術大秀', '敵方全體 #0 倍並混亂', [[0.8, 1.0, 1.2]], (u, V) => { const ts = skE(u); ts.forEach(x => { uh(u, x, V[0]); stA(x, 'confuse', 1, u); }); countMulti(u, ts.length); }),
  SKP('惑心牌', '#0% 機率讓敵人混亂', [[12, 18]], { hit: (u, V, t, d, o) => { if (!o.ex && !o.u && brnd() < pct(V[0])) stA(t, 'confuse', 1, u); } }),
  SKA('撲克飛牌', 8, '貫穿一直線 #0 倍並標記', [[0.9, 1.1]], (u, V, t) => { if (!t) return; fx('lane', u, t); lineMates(opTeam(u), t, u).forEach(x => { ah(u, x, V[0]); stA(x, 'mark', 6, u); }); }),
  SKP('障眼法', '閃避 +#0%', [[8, 12]], { dodge: (u, V) => pct(V[0]) }),
];
SK.granny = [
  SKU('千絲網', '敵方全體 0.7 倍並減速 #0 秒', [[5, 6, 7]], (u, V) => { skE(u).forEach(x => { uh(u, x, 0.7); stA(x, 'slow', V[0], u); }); }),
  SKP('纏絲', '#0% 機率減速', [[25, 35]], { hit: (u, V, t, d, o) => { if (!o.ex && !o.u && brnd() < pct(V[0])) stA(t, 'slow', 3, u); } }),
  SKA('絲縛', 11, '目標暈 #0 秒', [[1.5, 2]], (u, V, t) => { stA(t, 'stun', V[0], u); }),
  SKP('慢工細活', '打減速的敵人 +#0%', [[15, 25]], { out: (u, V, t) => stHas(t, 'slow') ? 1 + pct(V[0]) : 1 }),
];

// ================= 賢者 =================
SK.alicia = [
  SKU('神聖之光', '全體回 #0% 血，復活 1 人（#1% 血）', [[40, 50, 60], [30, 40, 50]], (u, V) => { const my = myTeam(u); alive(my).forEach(x => healPct(u, x, pct(V[0]))); const d = my.find(x => !x.alive && x.id === 'hero') || my.find(x => !x.alive); if (d) revive(d, pct(V[1])); }),
  SKP('聖典', '每第 3 次普攻改用聖典敲 #0 倍', [[1.8, 2.2]], { normalAtk: (u, V, t) => { u._bk = (u._bk || 0) + 1; if (u._bk % 3) return false; attack(u, t, V[0]); if (brnd() < 0.3) logp(`${u.n}：「願神寬恕你……不寬恕的話我來。」`); return true; } }),
  SKA('祈禱', 12, '全體回 #0%', [[10, 15]], (u, V) => skAl(u).forEach(x => healPct(u, x, pct(V[0]))), 1),
  SKP('寬恕', '治療溢出的部分變成護盾 #0%', [[50, 80]], { over: (u, V, t, amt) => { t.shield = Math.min(t.mhp * 0.5, t.shield + amt * pct(V[0])); } }),
];
SK.bard = [
  SKU('英雄讚歌', '全隊攻擊、速度 +#0% 6 秒', [[30, 35, 40]], (u, V) => skAl(u).forEach(x => { bf(x, 'atk', pct(V[0]), 6); bf(x, 'spd', pct(V[0]), 6); })),
  SKP('胡鬧', '每 8 秒隨機一個隊友能量 +#0', [[15, 25]], { tick: (u, V, dt) => { if (every(u, '_ts', dt, 8)) { const x = bpick(skAl(u)); if (x) x.energy = Math.min(100, x.energy + V[0]); } } }),
  SKA('安可', 14, '全隊身上的增益延長 #0 秒', [[2, 3]], (u, V) => skAl(u).forEach(x => x.buffs.forEach(b => { if (!b.aura && !NEGB[b.k]) b.t += V[0]; })), 1),
  SKP('共鳴之歌', '放大招時全隊回 #0% 血', [[10, 15]], { ultDone: (u, V) => skAl(u).forEach(x => healPct(u, x, pct(V[0]))) }),
];
SK.brown = [
  SKU('百草藥湯', '全體持續回血 #0 秒，並解除中毒', [[8, 10, 12]], (u, V) => skAl(u).forEach(x => { x.regen = { t: V[0] }; x.dot = x.dot.filter(d => d.k !== 'poison'); })),
  SKP('良藥苦口', '補血時讓全隊持續回血 4 秒', [], { healed: u => skAl(u).forEach(x => { if (!x.regen || x.regen.t < 4) x.regen = { t: 4 }; }) }),
  SKP('對症下藥', '補血量低於 40% 的隊友時 +#0%', [[30, 45]], { healOut: (u, V, t) => t.hp < t.mhp * 0.4 ? 1 + pct(V[0]) : 1 }),
  SKA('苦毒', 12, '讓一個敵人中毒（藥太苦）#0 倍', [[0.8, 1.0]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'poison', 5, u); }),
];
SK.dodo = [
  SKU('狂熱鼓點', '全隊能量 +#0', [[25, 35, 45]], (u, V) => skAl(u).forEach(x => { if (x !== u) x.energy = Math.min(100, x.energy + V[0]); })),
  SKP('律動', '全隊速度 +#0%', [[10, 15]], { start: (u, V) => skAl(u).forEach(x => bf(x, 'spd', pct(V[0]), 9999, 1)) }),
  SKP('舞步', '全隊閃避 +#0%', [[5, 8]], { start: (u, V) => skAl(u).forEach(x => bf(x, 'dodge', pct(V[0]), 9999, 1)) }),
  SKA('戰鼓', 12, '全隊攻擊 +#0% 4 秒', [[15, 20]], (u, V) => skAl(u).forEach(x => bf(x, 'atk', pct(V[0]), 4)), 1),
];
SK.cici = [
  SKU('命運之輪', '隨機三選一：全體回 #0%、全體敵人暈 #1 秒、全隊攻擊 +#2%', [[30, 35, 40], [1.5, 2, 2.5], [40, 45, 50]], (u, V) => { const r = brnd(); if (r < 0.34) { skAl(u).forEach(x => healPct(u, x, pct(V[0]))); logp('命運之輪：全體回血！'); } else if (r < 0.67) { skE(u).forEach(x => stA(x, 'stun', V[1], u)); logp('命運之輪：敵人全部暈了！'); } else { skAl(u).forEach(x => bf(x, 'atk', pct(V[2]), 6)); logp('命運之輪：全隊變強！'); } }),
  SKP('預言', '補血時隨機給一個隊友增益', [], { healed: u => randomBuff(u) }),
  SKA('占卜', 13, '血最多的敵人易傷 #0% 6 秒', [[20, 30]], (u, V) => { stA(highHp(skE(u)), 'vuln', 6, u, pct(V[0])); }, 1),
  SKP('星象', '開場全隊爆擊率 +#0%', [[5, 8]], { start: (u, V) => skAl(u).forEach(x => bf(x, 'crit', pct(V[0]), 9999, 1)) }),
];
SK.mira = [
  SKU('守護祈禱', '全體護盾 #0%', [[15, 20, 25]], (u, V) => skAl(u).forEach(x => { x.shield += x.mhp * pct(V[0]); })),
  SKP('虔誠', '治療量 +#0%', [[10, 15]], { healOut: (u, V) => 1 + pct(V[0]) }),
  SKA('聖護', 9, '血最少的隊友護盾 #0%', [[12, 18]], (u, V) => { const x = lowR(skAl(u)); if (x) x.shield += x.mhp * pct(V[0]); }, 1),
  SKP('慈心', '隊友倒下時全體回 #0%', [[10, 15]], { allyDie: (u, V) => skAl(u).forEach(x => healPct(u, x, pct(V[0]))) }),
];
SK.ade = [
  SKU('誦經', '全體回隨機 #0～#1% 血', [[10, 15, 20], [40, 45, 50]], (u, V) => skAl(u).forEach(x => healPct(u, x, pct(brange(V[0], V[1]))))),
  SKP('恍神', '補血量隨機，有時很多有時很少（最少 #0 倍）', [[0.3, 0.5]], { healOut: (u, V, t, q) => q ? 1 : brange(V[0], 1.8) }),
  SKA('木魚', 10, '0.8 倍並暈 #0 秒', [[1, 1.5]], (u, V, t) => { ah(u, t, 0.8); stA(t, 'stun', V[0], u); }),
  SKP('禪定', '每 10 秒自己回 #0%', [[5, 8]], { tick: (u, V, dt) => { if (every(u, '_tz', dt, 10)) heal(u, u.mhp * pct(V[0]), u, 2); } }),
];
SK.susan = [
  SKU('滋補雞湯', '全體回 #0% 並解除所有異常', [[18, 22, 26]], (u, V) => skAl(u).forEach(x => { cleanseU(x); healPct(u, x, pct(V[0])); })),
  SKP('溫補', '補血只有 #0%，但會解除異常', [[60, 75]], { healOut: (u, V, t, q) => q ? 1 : pct(V[0]), healed: (u, V, t) => cleanseU(t) }),
  SKA('熱湯', 10, '#0 倍並燃燒', [[0.9, 1.2]], (u, V, t) => { ah(u, t, V[0]); stA(t, 'burn', 4, u); }),
  SKP('守望相助', '補前排隊友 +#0%', [[15, 25]], { healOut: (u, V, t) => t && colOf(t) === 0 ? 1 + pct(V[0]) : 1 }),
];

// ================= L（四型態：赤手、騎士、戰士、盜賊） =================
// 開場赤手；每次放完大招就換成別的型態（這一輪還沒出現過的），四種都出現過一輪就得到「頂點」（全數值提升，最多 2 層）
const LFORM = { bare: { n: '赤手', job: 'adv', col: '#ffd86a' }, kni: { n: '騎士', job: 'kni', col: '#fff0a8' }, war: { n: '戰士', job: 'war', col: '#ff7a3a' }, rog: { n: '盜賊', job: 'rog', col: '#c08aff' } };
const LFORMS = ['bare', 'kni', 'war', 'rog'];
const lf = (fm, d) => Object.assign(d, { fm: LFORM[fm].n, lfm: fm });
// 最強的敵人：頭目 → 菁英 → 血量上限最高
function legStrong(u) { const l = skE(u); if (!l.length) return null; const b = l.filter(x => x.big); if (b.length) return b[0]; const e = l.filter(x => x.elite), p = e.length ? e : l; return p.reduce((a, x) => x.mhp > a.mhp ? x : a, p[0]); }
SK.legend = [
  SKP('鬥氣化形', '放完大招就依戰況換成別的型態（四種輪過一遍才會重複），換型態時鬥氣爆發對附近敵人 #0 倍、回 #1% 血；四種型態都用過一輪得到「頂點」：全數值 +#2%（最多 2 層）', [[1, 1.2], [5, 7], [15, 18]],
    { stat: (u, V) => 1 + (u._apex || 0) * pct(V[2]), ultDone: (u, V) => legSwitch(u, V) }),
  lf('bare', SKU('天破拳', '衝到最強的敵人面前連打 12 拳共 #0 倍，最後一拳的衝擊波貫穿後面整排，每人 #1 倍', [[6, 7, 8], [2, 2.4, 2.8]], (u, V) => {
    const t = legStrong(u); if (!t) return; u._lt = t; dashTo(u, t);
    for (let i = 0; i < 12; i++) uh(u, t, V[0] / 12, { sure: 1 });
    const ts = lineMates(opTeam(u), t, u).filter(x => x !== t); ts.forEach(x => uh(u, x, V[1], { sure: 1 })); countMulti(u, ts.length + 1);
  })),
  lf('bare', SKP('渴戰', '赤手時專挑最強的敵人打（頭目優先），對頭目和菁英傷害 +#0%', [[25, 35]], { out: (u, V, t) => t && (t.big || t.elite) ? 1 + pct(V[0]) : 1 })),
  lf('bare', SKA('崩拳', 8, '連打 3 拳各 #0 倍，最後一拳破架：防禦 -20% 5 秒', [[0.8, 1]], (u, V, t) => { for (let i = 0; i < 3; i++) ah(u, t, V[0]); stA(t, 'brk', 5, u, 0.2); })),
  lf('kni', SKU('聖槍・天穹', '舉盾衝進敵方前排、再一槍刺穿，每人 #0 倍並暈 1.5 秒；之後撐起聖光穹頂，全隊受傷 -#1% 8 秒，期間 L 被打會反擊 0.5 倍', [[3, 3.5, 4], [30, 35, 40]], (u, V) => {
    const fr = skFront(u); dashTo(u, fr.includes(u.tgt) ? u.tgt : fr[0]); fr.forEach(x => { uh(u, x, V[0]); stA(x, 'stun', 1.5, u); }); countMulti(u, fr.length);
    skAl(u).forEach(x => bf(x, 'guard', pct(V[1]), 8)); bf(u, 'ldome', 1, 8);
  })),
  lf('kni', SKP('硬接', '受傷 -#0%；每被打一下得 1 層戰意（最多 5 層），下一次攻擊每層 +#1%；隊友血量低於 30% 時替他承受 40% 傷害', [[25, 30], [6, 8]], {
    inc: (u, V) => 1 - pct(V[0]),
    hurt: (u, V, src, d, o) => { u._lst = Math.min(5, (u._lst || 0) + 1); if (bval(u, 'ldome') > 0 && src && src.alive && !(o && o.ex) && B.t - (u._lct || -9) > 0.3) { u._lct = B.t; attack(u, src, 0.5, { ex: 1 }); } },
    out: (u, V, t, o) => { const n = u._lst || 0; if (!n || (o && o.ex)) return 1; u._lst = 0; return 1 + n * pct(V[1]); },
  })),
  lf('kni', SKA('鬥氣壁', 10, '全隊護盾（L 血量 #0%），自己嘲諷 3 秒', [[8, 10]], (u, V) => { skAl(u).forEach(x => { x.shield += u.mhp * pct(V[0]); }); bf(u, 'taunt', 1, 3); }, 1)),
  lf('war', SKU('天斷・赤翼', '機械翼噴射衝上天空，從空中連斬 3 次，每次對全體 #0 倍；再從天而降重砸全體 #1 倍並擊倒 1 秒；每打到一個敵人回 3% 血', [[1.2, 1.4, 1.6], [1.5, 1.8, 2.1]], (u, V) => {
    const n = skE(u).length; dashTo(u, u.tgt && u.tgt.alive ? u.tgt : skE(u)[0]); for (let i = 0; i < 3; i++) skE(u).forEach(x => uh(u, x, V[0]));
    skE(u).forEach(x => { uh(u, x, V[1]); stA(x, 'stun', 1, u); }); healPct(u, u, 0.03 * n); countMulti(u, n);
  })),
  lf('war', SKP('群戰', '附近每有 1 個敵人物攻 +#0%（最多 5 個）；普攻順便砍到旁邊一個敵人 #1%', [[5, 6], [50, 60]], {
    stat: (u, V, k) => k === 'pa' && B ? 1 + Math.min(5, skE(u).filter(x => dist(u, x) <= 30).length) * pct(V[0]) : 1,
    normal: (u, V, t) => { if (!t) return; const n = nearMates(opTeam(u), t, 22).filter(x => x !== t)[0]; if (n) attack(u, n, pct(V[1]), { ex: 1 }); },
  })),
  lf('war', SKA('推進斬', 9, '機械翼噴射，沿著一直線衝刺斬過去，路上的敵人 #0 倍並減速 3 秒', [[1.6, 1.9]], (u, V, t) => { if (!t) return; const ts = lineMates(opTeam(u), t, u); dashTo(u, t); fx('lane', u, t); ts.forEach(x => { ah(u, x, V[0]); stA(x, 'slow', 3, u); }); })),
  lf('rog', SKU('千影・鎖獄', '化成殘影閃身連斬 8 次各 #0 倍（先砍血少的），每殺一個多閃 1 次（最多 +4）；最後鎖鐮 X 字斬再砍一次所有被砍過的敵人', [[1, 1.2, 1.4]], (u, V) => {
    let n = 8, ex = 0; const hit = [];
    for (let i = 0; i < n; i++) { const x = lowR(skE(u)); if (!x) break; uh(u, x, V[0]); if (!hit.includes(x)) hit.push(x); if (!x.alive && ex < 4) { ex++; n++; } }
    fx('lx', u);   // 畫面用：這之後是 X 字斬，之前是閃身連斬
    hit.filter(x => x.alive).forEach(x => uh(u, x, V[0])); countMulti(u, hit.length); dashTo(u, hit.filter(x => x.alive).pop() || hit[hit.length - 1]);
  })),
  lf('rog', SKP('疾影', '速度 +#0%、閃避 +#1%；殺掉敵人時馬上攻擊最近的另一個敵人（每秒最多 1 次）', [[25, 30], [10, 12]], {
    stat: (u, V, k) => k === 'spd' ? 1 + pct(V[0]) : 1, dodge: (u, V) => pct(V[1]),
    kill: (u, V) => { if (B.t - (u._lka || -9) < 1) return; u._lka = B.t; const l = skE(u); if (!l.length) return; const n = l.reduce((a, x) => dist(u, x) < dist(u, a) ? x : a, l[0]); attack(u, n, 1, { ex: 1 }); },
  })),
  lf('rog', SKA('影遁', 7, '沉進影子裡消失 1 秒（完全無敵、不會被選為目標，範圍攻擊也打不到），再從血量比例最低的敵人背後冒出來連斬 2 下各 #0 倍；目標血量低於 30% 時必定爆擊', [[1, 1.2]], (u, V) => {
    if (u._shd) return; u._shd = B.t + 1; u._shdV = V[0]; fx('lsink', u);
  })),
];
// 換型態：把目前型態的大招、技能、被動換掉（共用的被動、羈絆、陣營加成都保留）
function legSetForm(u, fm, init) {
  for (const [h, e] of u._fh || []) { const l = u.skh[h]; if (l) { const i = l.indexOf(e); if (i >= 0) l.splice(i, 1); } }
  u._fh = []; const L = u.lsk[fm];
  if (L.P) for (const h in L.P.d.h) { const e = [L.P.d.h[h], L.P.V]; (u.skh[h] = u.skh[h] || []).push(e); u._fh.push([h, e]); }
  u.skU = L.U; u.ultN = L.U ? L.U.d.n : null;
  u.ska = L.A ? [{ d: L.A.d, V: L.A.V, cd: init ? L.A.d.cd * brange(0.35, 0.7) : L.A.d.cd * 0.4 }] : [];
  u.form = fm; u.job = LFORM[fm].job;
  if (!init) { fx('lform', u, fm); const t = chooseTarget(u); if (t) setTgt(u, t); }
}
function legSwitch(u, V) {
  if (!u.alive || !u.lsk) return;
  let used = u._lused || (u._lused = [u.form]);
  let cand = LFORMS.filter(f => f !== u.form && !used.includes(f));
  if (!cand.length) { used = u._lused = []; cand = LFORMS.filter(f => f !== u.form); }
  const al = skAl(u), en = skE(u), avg = en.length ? en.reduce((a, x) => a + x.mhp, 0) / en.length : 0;
  const cond = [
    ['kni', al.some(x => x !== u && x.hp / x.mhp < 0.35)],                                        // 隊友危險 → 騎士
    ['bare', en.some(x => x.big || x.elite) || (en.length >= 2 && en.some(x => x.mhp > avg * 2))],   // 硬目標 → 赤手
    ['rog', en.some(x => x.hp / x.mhp < 0.35)],                                                    // 有快死的 → 盜賊
    ['war', en.length >= 3],                                                                       // 敵人多 → 戰士
  ];
  let fm = (cond.find(([f, ok]) => ok && cand.includes(f)) || [])[0];
  if (!fm) { const rf = ['kni', 'war', 'rog'][colOf(u)]; fm = cand.includes(rf) ? rf : ['kni', 'war', 'rog', 'bare'].find(f => cand.includes(f)); }
  legSetForm(u, fm); used.push(fm);
  logp(`${u.n}的鬥氣化成了${LFORM[fm].n}的型態！`);
  if (used.length === 4 && (u._apex || 0) < 2) { u._apex = (u._apex || 0) + 1; fx('lapex', u, u._apex); logp(`${u.n}進入了「頂點」！`, 1); }
  skE(u).filter(x => dist(u, x) <= 32).forEach(x => attack(u, x, V[0], { sk: 1, ex: 1 }));
  healPct(u, u, pct(V[1]));
}

// 影遁：1 秒後從血量比例最低的敵人背後冒出來連斬 2 下
function legEmerge(u) {
  const V0 = u._shdV || 1; u._shd = 0;
  const x = lowR(skE(u)); fx('lemerge', u, x); if (!x) return; const c = x.hp / x.mhp < 0.3;
  u.x = clamp(posX(x) + (u.side === 0 ? 10 : -10), 8, 192); u.y = posY(x); setTgt(u, x);
  for (let i = 0; i < 2; i++) ah(u, x, V0, c ? { crit: 1 } : {});
}

// ---------- 等級、解鎖 ----------
const SK_LV3 = 15, SK_LV4 = 30;   // 第 3、第 4 個技能的解鎖等級（技能早點開，後期成長交給技能等級、裝備、升階）
const skKey = id => id === 'hero' ? 'h_' + (S.hero.jt > 0 ? S.hero.job : 'adv') : id;
// ---------- 依稀有度整理招式 ----------
// R：大招＋被動｜SR：大招＋被動＋技能（Lv30）｜SSR、主角：大招＋被動＋技能（Lv30）＋被動（Lv60）
// 原本的主動技能改成被動的，用新寫的版本
const SKNEWP = {
  '勸誡': SKP('勸誡', '攻擊時 #0% 機率讓目標減速 3 秒、能量 -10', [[20, 30]], { hit: (u, V, t, d, o) => { if (!o.ex && !o.u && t && t.alive && brnd() < pct(V[0])) { stA(t, 'slow', 3, u); if (!t.big) t.energy = Math.max(0, t.energy - 10); } } }),
  '挑釁': SKP('挑釁', '開場嘲諷 4 秒，期間受傷 -#0%', [[30, 40]], { start: (u, V) => { bf(u, 'taunt', 1, 4); bf(u, 'guard', pct(V[0]), 4); } }),
  '鬥魂': SKP('鬥魂', '血量低於 50% 時物攻 +#0%', [[20, 30]], { stat: (u, V, k) => k === 'pa' && u.hp < u.mhp * 0.5 ? 1 + pct(V[0]) : 1 }),
  '煙幕': SKP('煙幕', '閃避 +#0%', [[10, 15]], { dodge: (u, V) => pct(V[0]) }),
  '連射': SKP('連射', '普攻 #0% 機率多射一箭 0.7 倍', [[20, 30]], { normal: (u, V, t) => { if (t && t.alive && brnd() < pct(V[0])) attack(u, t, 0.7, { ex: 1 }); } }),
  '寒氣': SKP('寒氣', '攻擊 #0% 機率讓目標減速 3 秒', [[20, 30]], { hit: (u, V, t, d, o) => { if (!o.ex && !o.u && t && t.alive && brnd() < pct(V[0])) stA(t, 'slow', 3, u); } }),
  '淨化': SKP('淨化', '每 10 秒解除血量最低的隊友身上的負面狀態，並回 #0% 血', [[5, 8]], { tick: (u, V, dt) => { if (every(u, '_tpu', dt, 10)) { const x = skAl(u).sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0]; if (x) { cleanseU(x); healPct(u, x, pct(V[0])); } } } }),
};
const SKKEEP = {
  // R
  barton: ['鐵門', '引敵'], david: ['保全契約', '話術'], dull: ['大盾壓頂', '巨盾'], strong: ['赤鐵錘', '熾鐵'], mike: ['激勵', '狂戰士'],
  wang: ['犁地橫掃', '耐勞'], no2: ['傭兵突擊', '無影'], rat: ['順手牽羊', '鑑寶'], afei: ['空中迴旋', '閃避'], knife: ['滿漢全席', '庖丁解牛'],
  lily: ['三連矢', '絆足箭'], wood: ['彈弓連發', '重擊彈'], fatty: ['飽食一擊', '飽滿'], laura: ['集結號令', '加練'], erin: ['失控咒文', '誤咒'],
  tom: ['幻術大秀', '惑心牌'], granny: ['千絲網', '纏絲'], mira: ['守護祈禱', '虔誠'], ade: ['誦經', '恍神'], susan: ['滋補雞湯', '守望相助'],
  // SR
  grey: ['老兵不死', '舊傷', '杖擊'], sophia: ['炫光鎧甲', '貴族之盾', '甲冑修復'], can: ['空殼衝擊', '無我', '鐵壁反震'], bobo: ['連環拳', '連擊', '上勾拳'],
  baker: ['醉拳亂舞', '醉步', '酒焰'], mord: ['決鬥', '先手', '致意'], fox: ['情報網', '情報交易', '偷襲'], mouth: ['劇毒秘方', '淬毒', '毒霧'],
  twins: ['雙星合擊', '雙子', '分襲'], gugu: ['群鴿亂舞', '鴿眼', '偵察'], jack: ['陷阱網', '獵人本能', '捕獸夾'], vivian: ['攻城弩', '一發入魂', '快速裝填'],
  bibi: ['蛙化術', '混沌咒語', '長舌纏'], fireguy: ['究極火球', '灼燒', '連珠火球'], nova: ['完美解答', '弱點分析', '魔力飛彈'], brown: ['百草藥湯', '良藥苦口', '苦毒'],
  dodo: ['狂熱鼓點', '律動', '戰鼓'], cici: ['命運之輪', '預言', '占卜'],
  // SSR
  bryn: ['聖盾審判', '聖盾', '審判之錘', '勸誡'],
  // 主角（各職業）
  h_kni: ['聖盾壁壘', '守護意志', '盾擊', '挑釁'], h_war: ['旋風斬', '戰意', '破甲斬', '鬥魂'], h_rog: ['影襲', '趁虛而入', '毒刃', '煙幕'],
  h_arc: ['穿透箭', '鷹眼', '標記射擊', '連射'], h_mag: ['元素爆發', '元素共鳴', '火球', '寒氣'], h_sag: ['治癒之光', '慈悲', '祝福', '淨化'],
};
for (const k in SKKEEP) {
  const old = SK[k]; if (!old) continue;
  SK[k] = SKKEEP[k].map(n => SKNEWP[n] || old.find(d => d.n === n) || (() => { throw new Error('找不到技能 ' + k + ' ' + n); })());
}
// 其他 SSR 已經是 大招／被動／技能／被動 的順序：檢查一下
for (const k in SK) { const d = SK[k]; if (d.length === 4 && !(d[0].k === 'U' && d[1].k === 'P' && d[2].k === 'A' && d[3].k === 'P')) { const u = d.find(x => x.k === 'U'), ps = d.filter(x => x.k === 'P'), as = d.filter(x => x.k === 'A'); if (ps.length === 2 && as.length === 1) SK[k] = [u, ps[0], as[0], ps[1]]; } }
function skDefs(id) { return SK[skKey(id)] || []; }
// 回傳 4 格的等級（0 = 還沒解鎖）＋解鎖條件文字
function skLevels(id) {
  if (id === 'hero') {
    const h = S.hero, jt = h.jt || 0, two = jt >= 4 ? 2 : 1;
    return { lv: [h.awak ? 3 : jt >= 4 ? 2 : 1, two, h.lv >= SK_LV3 ? two : 0, h.lv >= SK_LV4 ? two : 0], need: ['', '', `Lv ${SK_LV3} 解鎖`, `Lv ${SK_LV4} 解鎖`], up: '三轉：全部 Lv2；覺醒：大招 Lv3' };
  }
  const c = charOf(id), apt = c.apt || 0, r = c.rank || 0, two = apt >= 4 ? 2 : 1;
  if (id === 'legend') { const uL = apt >= 5 ? 3 : apt >= 2 ? 2 : 1; return { lv: SK.legend.map(d => d.k === 'U' ? uL : d.k === 'A' ? (c.lv >= SK_LV3 ? two : 0) : two), need: SK.legend.map(d => d.k === 'A' ? `Lv ${SK_LV3} 解鎖` : ''), up: '資質 +2：大招 Lv2；+4：其他 Lv2；+5：大招 Lv3' }; }
  return { lv: [apt >= 5 ? 3 : apt >= 2 ? 2 : 1, two, c.lv >= SK_LV3 ? two : 0, c.lv >= SK_LV4 ? two : 0], need: ['', '', `Lv ${SK_LV3} 解鎖`, `Lv ${SK_LV4} 解鎖`], up: '資質 +2：大招 Lv2；+4：其他 Lv2；+5：大招 Lv3' };
}
const skVals = (d, L) => (d.v || []).map(a => a[Math.min(L, a.length) - 1]);
const skNum = x => String(Math.round(x * 100) / 100);
// 說明文字：目前等級的數值粗體，其他等級小字
function skDesc(d, L, html) {
  return d.d.replace(/#(\d)/g, (m, i) => {
    const a = (d.v || [])[+i]; if (!a) return m;
    if (!html) return skNum(a[Math.min(Math.max(L, 1), a.length) - 1]);
    return a.map((x, j) => j === Math.min(Math.max(L, 1), a.length) - 1 ? `<b>${skNum(x)}</b>` : skNum(x)).join('／');
  });
}
// 戰鬥開始時把技能掛到角色身上
function skInit(u) {
  if (u.side !== 0 || !u.id) return;
  const defs = skDefs(u.id), { lv } = skLevels(u.id);
  u.ska = []; u.skh = {}; u.skU = null;
  if (u.id === 'legend') {   // L：先把四個型態的招式整理好，共用被動先掛上，再換成赤手
    u.lsk = { bare: {}, kni: {}, war: {}, rog: {} };
    defs.forEach((d, i) => { const L = lv[i]; if (!L) return; const V = skVals(d, L); if (d.lfm) u.lsk[d.lfm][d.k] = { d, V }; else for (const h in d.h) (u.skh[h] = u.skh[h] || []).push([d.h[h], V]); });
    u._lused = ['bare']; legSetForm(u, 'bare', 1); return;
  }
  defs.forEach((d, i) => {
    const L = lv[i]; if (!L) return;
    const V = skVals(d, L);
    if (d.k === 'U') { u.skU = { d, V }; u.ultN = d.n; }
    else if (d.k === 'A') u.ska.push({ d, V, cd: d.cd * brange(0.35, 0.7) });
    else for (const h in d.h) (u.skh[h] = u.skh[h] || []).push([d.h[h], V]);
  });
}
function skMul(u, h, a, b, c) { const l = u && u.skh && u.skh[h]; if (!l) return 1; let m = 1; for (const [f, V] of l) m *= f(u, V, a, b, c); return m; }
function skSum(u, h, a, b, c) { const l = u && u.skh && u.skh[h]; if (!l) return 0; let s = 0; for (const [f, V] of l) s += f(u, V, a, b, c) || 0; return s; }
function skRun(u, h, a, b, c, d) { const l = u && u.skh && u.skh[h]; if (!l) return false; let r = false; for (const [f, V] of l) if (f(u, V, a, b, c, d)) r = true; return r; }
// 每一步：冷卻倒數、時間類被動；冷卻好了又能出手就放小技能
function skTick(u, dt) {
  if (!u.ska || B.intro || (u.side === 1 && B.timeStop > 0)) return;
  skRun(u, 'tick', dt);
  for (const s of u.ska) s.cd -= dt;
  if (u.stun > 0 || u.freeze > 0 || u.charge > 0 || !skE(u).length) return;
  for (const s of u.ska) {
    if (s.cd > 0) continue;
    if (!s.d.self && !u.inR) continue;
    const t = s.d.self ? null : pickTarget(u);
    if (!s.d.self && !t) continue;
    s.cd = s.d.cd;
    fx('atk', u); fx('skill', u, s.d.n);
    B._fxs = { u, lv: 1, n: s.d.n }; s.d.f(u, s.V, t); B._fxs = null;
    break;   // 同一步只放一招
  }
}
function skUlt(u) {
  const t = pickTarget(u);
  u.skU.d.f(u, u.skU.V, t);
  skRun(u, 'ultDone');
}

// ================= 怪物 =================
// 每隻怪：區域特性（看怪是哪一區的）＋職業小技能；精英怪多一個詞綴；頭目有自己的大招（蓄力，可以用閃光彈打斷）
const MREG = {}; REGIONS.forEach((R, i) => { R.L.forEach(l => l.forEach(n => { if (MREG[n] == null) MREG[n] = i; })); MREG[R.mid] = i; MREG[R.boss] = i; });
const REGTRAIT = [null, 'ice', 'lava', 'sea', 'sky', 'dark', 'void'];
const REGHOOK = {
  ice: { hit: (u, V, t) => { if (brnd() < 0.2) stA(t, 'slow', 2, u); } },
  lava: { hit: (u, V, t) => { if (brnd() < 0.2) stA(t, 'burn', 3, u, 0.6); } },
  sea: { dodge: () => 0.1 },
  sky: { stat: (u, V, k) => k === 'spd' ? 1.15 : 1 },
  dark: { hit: (u, V, t, d) => { heal(u, d * 0.1, null, 2); } },
};
const AFFIX = {
  rage: { n: '狂暴', h: { stat: (u, V, k) => u.hp < u.mhp * 0.5 ? (k === 'pa' || k === 'ma' ? 1.4 : k === 'spd' ? 1.2 : 1) : 1 } },
  hard: { n: '堅硬', h: { inc: () => 0.75 } },
  split: { n: '分裂', h: {} },
  leech: { n: '吸血', h: { hit: (u, V, t, d) => { heal(u, d * 0.25, null, 2); } } },
  swift: { n: '疾風', h: { stat: (u, V, k) => k === 'spd' ? 1.4 : 1 } },
  thorn: { n: '反甲', h: { hurt: (u, V, src, d, o) => { if (src && src.alive && isMelee(src) && !(o && o.m)) hurt(src, d * 0.2, u, 1); } } },
};
const AFFK = Object.keys(AFFIX);
const MONSK = {
  kni: ['盾擊', 12, (u, V, t) => { ah(u, t, 1.1); stA(t, 'stun', 0.6, u); }],
  war: ['重擊', 10, (u, V, t) => { ah(u, t, 1.6); }],
  adv: ['重擊', 10, (u, V, t) => { ah(u, t, 1.6); }],
  rog: ['毒刃', 9, (u, V, t) => { ah(u, t, 1); stA(t, 'poison', 4, u); }],
  arc: ['瞄準射擊', 10, (u, V, t) => { ah(u, t, 1.4); }],
  mag: ['法術爆發', 12, (u, V, t) => { skNear(u, t, 24).forEach(x => ah(u, x, 0.8)); }],
  sag: ['治療術', 10, (u) => { const x = lowR(skAl(u)); if (x && x.hp < x.mhp) heal(x, x.mhp * 0.15, u, 1); }, 1],
};
const addHooks = (u, h, V) => { for (const k in h) (u.skh[k] = u.skh[k] || []).push([h[k], V || []]); };
// 頭目大招：蓄力 2.5 秒後放出
const BOSSU = {
  '樹墩老大': ['盤根錯節', u => skE(u).forEach(t => { attack(u, t, 1.2, { sure: 1 }); stA(t, 'slow', 4, u); })],
  '巨菇王': ['孢子爆發', u => skE(u).forEach(t => { attack(u, t, 1.3, { sure: 1 }); stA(t, 'poison', 6, u); })],
  '冰河猛瑪': ['冰川衝撞', u => skFront(u).forEach(t => { attack(u, t, 2.0, { sure: 1 }); stA(t, 'stun', 1.5, u); })],
  '冰霜巨人': ['冰封大地', u => skE(u).forEach(t => { attack(u, t, 1.3, { sure: 1 }); stA(t, 'freeze', 2, u); })],
  '熔岩九頭蛇': ['九頭烈焰', u => { for (let i = 0; i < 9; i++) { const l = skE(u); if (!l.length) break; const t = bpick(l); attack(u, t, 0.6, { sure: 1 }); stA(t, 'burn', 4, u); } }],
  '炎魔王': ['煉獄', u => skE(u).forEach(t => { attack(u, t, 1.5, { sure: 1 }); stA(t, 'burn', 5, u, 1.5); })],
  '古城守護神': ['古城結界', u => { u.shield += u.mhp * 0.25; bf(u, 'reflect', 0.3, 6); skE(u).forEach(t => attack(u, t, 1.0, { sure: 1 })); }],
  '熔岩海龍': ['熔岩海嘯', u => skE(u).forEach(t => { attack(u, t, 1.4, { sure: 1 }); stA(t, 'slow', 3, u); stA(t, 'burn', 4, u); })],
  '雷神獸': ['雷霆萬鈞', u => { for (let i = 0; i < 4; i++) { const l = skE(u); if (!l.length) break; const t = bpick(l); attack(u, t, 1.6, { sure: 1 }); stA(t, 'stun', 1, u); } }],
  '天穹泰坦': ['天穹墜擊', u => skBack(u).forEach(t => attack(u, t, 2.2, { sure: 1 }))],
  '血月伯爵': ['血月', u => { let s = 0; skE(u).forEach(t => { s += attack(u, t, 1.2, { sure: 1 }); }); heal(u, s * 0.5, null, 1); }],
  '黑龍王': ['黑炎吐息', u => skE(u).forEach(t => { attack(u, t, 1.5, { sure: 1 }); stA(t, 'brk', 6, u, 0.3); stA(t, 'burn', 4, u); })],
  '混沌之眼': ['混沌凝視', u => skE(u).forEach(t => { attack(u, t, 1.0, { sure: 1 }); stA(t, 'confuse', 1, u); stA(t, 'vuln', 6, u, 0.2); })],
  '虛空之主': ['湮滅', u => skE(u).forEach(t => { t.shield = 0; dispelU(t); attack(u, t, 1.6, { sure: 1 }); })],
};
function monInit(u, m) {
  u.skh = {}; u.ska = [];
  { const mf = REGFAC[MREG[m.n] || 0]; u.fac = !mf ? FACKEYS[Math.floor(brnd() * FACKEYS.length)] : (u.big || brnd() < 0.7) ? mf : ['king', 'wild', 'forest', 'shadow'][Math.floor(brnd() * 4)]; }
  let rt = REGTRAIT[MREG[m.n] || 0];
  if (rt === 'void') rt = bpick(['ice', 'lava', 'sea', 'sky', 'dark']);   // 虛空：隨機一種
  if (rt && !u.big) addHooks(u, REGHOOK[rt]);
  if (u.elite) { u.aff = AFFK[Math.floor(brnd() * AFFK.length)]; u.affN = AFFIX[u.aff].n; addHooks(u, AFFIX[u.aff].h); }
  if (u.big) { const b = BOSSU[m.n]; if (b) { u.bossK = m.n; u.ultN = b[0]; } }
  // 新手區（蘑菇森林）的小怪不放技能
  else if (!m.noSk && (MREG[m.n] || 0) > 0) { const s = MONSK[u.job]; if (s) u.ska.push({ d: { n: s[0], cd: s[1], f: s[2], self: !!s[3] }, V: [], cd: s[1] * brange(0.5, 1) }); }
}
// 分裂：精英怪倒下時分成兩隻小的
function splitSpawn(t) {
  for (const dy of [-12, 12]) {
    const c = mkUnit(1, { n: t.n, lv: t.lv, hpMul: 0.3, atMul: 0.5, noSk: 1 }, t.pos);
    c.x = posX(t) + (t.side === 1 ? 6 : -6); c.y = clamp(posY(t) + dy, -8, 88); c.energy = 0; B.foes.push(c);
  }
  B.rebuild = 1; logp(`${t.n}分裂成兩隻了！`, 1);
}

// ================= 羈絆 =================
// 特定夥伴一起上陣（lane：要站同一路）就有加成；開戰時套用
// ================= 陣營 =================
// 王國 → 荒野 → 森林 → 暗影 → 王國（前一個剋後一個）；聖光 ⇄ 深淵 互剋。主角和 L 是「神」（萬用）：不剋也不被剋，但算進任何陣營的人數
const FAC = { king: { n: '王國', c: '#4a8cff' }, wild: { n: '荒野', c: '#e0782a' }, forest: { n: '森林', c: '#3fb05a' }, shadow: { n: '暗影', c: '#9a5ad8' }, light: { n: '聖光', c: '#f0c840' }, abyss: { n: '深淵', c: '#c83a5a' } };
const FACBEAT = { king: 'wild', wild: 'forest', forest: 'shadow', shadow: 'king', light: 'abyss', abyss: 'light' };
const FAC_UP = 0.25, FAC_DOWN = 0.15;   // 克制：傷害 +25%；被克制的一方打過去 -15%
const CFAC = {
  leo: 'king', bryn: 'king', alicia: 'king', grey: 'king', sophia: 'king', mord: 'king', nova: 'king', barton: 'king', david: 'king', dull: 'king', laura: 'king', erin: 'king', mira: 'king',
  redmane: 'wild', elena: 'wild', hawk: 'wild', bobo: 'wild', baker: 'wild', jack: 'wild', vivian: 'wild', dodo: 'wild', strong: 'wild', mike: 'wild', wang: 'wild', no2: 'wild',
  sylvie: 'forest', bard: 'forest', augus: 'forest', gugu: 'forest', bibi: 'forest', brown: 'forest', cici: 'forest', lily: 'forest', wood: 'forest', fatty: 'forest', granny: 'forest', ade: 'forest', susan: 'forest',
  night: 'shadow', lilith: 'shadow', karen: 'shadow', fox: 'shadow', mouth: 'shadow', twins: 'shadow', can: 'shadow', fireguy: 'shadow', rat: 'shadow', afei: 'shadow', knife: 'shadow', tom: 'shadow',
};
const facOf = id => id === 'hero' || id === 'legend' ? 'any' : CFAC[id] || null;   // 主角、L：陣營「神」（萬用）
// 地區的主要陣營（約 7 成怪物和頭目）；虛空是混合
const REGFAC = ['forest', 'wild', 'shadow', 'king', 'light', 'abyss', null];
const FACKEYS = Object.keys(FAC);
function facMul(a, t) { const fa = a && a.fac, ft = t && t.fac; if (!fa || !ft || fa === 'any' || ft === 'any') return 1; if (FACBEAT[fa] === ft) return 1 + FAC_UP; if (FACBEAT[ft] === fa) return 1 - FAC_DOWN; return 1; }
// 同陣營組隊加成：3 位 +5%、4～5 位 +10%、6 位 +15%（全隊攻擊、血量）；主角算進人數最多的陣營
const FACTIER = [[6, 0.15], [4, 0.10], [3, 0.05]];
function facBonus(team) {
  const ids = (team || S.team).filter(Boolean), cnt = {}; let any = 0;
  for (const id of ids) { const f = facOf(id); if (f === 'any') any++; else if (f) cnt[f] = (cnt[f] || 0) + 1; }
  let best = null, n = 0; for (const f in cnt) if (cnt[f] > n) { best = f; n = cnt[f]; }
  if (!best) return { f: null, n: 0, v: 0 };
  n += any; const t = FACTIER.find(([k]) => n >= k);
  return { f: best, n, v: t ? t[1] : 0 };
}
function facApply() {
  const fb = facBonus(); if (!fb.v) return;
  for (const x of B.heroes) { bf(x, 'atk', fb.v, 9999, 1); x.mhp = Math.round(x.mhp * (1 + fb.v)); x.hp = x.mhp; }
}
const BONDS = [
  { n: '騎士團榮耀', ids: ['leo', 'bryn'], d: '全隊防禦 +8%', f: (m, all) => all.forEach(x => bf(x, 'def', 0.08, 9999, 1)) },
  { n: '老少搭檔', ids: ['grey', 'barton'], d: '兩人受傷 -10%', f: m => m.forEach(x => addHooks(x, { inc: () => 0.9 })) },
  { n: '刀光拳影', ids: ['elena', 'bobo'], d: '兩人速度 +10%', f: m => m.forEach(x => bf(x, 'spd', 0.1, 9999, 1)) },
  { n: '酒肉朋友', ids: ['baker', 'fatty'], d: '兩人攻擊 +15%', f: m => m.forEach(x => bf(x, 'atk', 0.15, 9999, 1)) },
  { n: '暗夜雙影', ids: ['night', 'lilith'], d: '兩人爆擊率 +10%', f: m => m.forEach(x => bf(x, 'crit', 0.1, 9999, 1)) },
  { n: '毒與刃', ids: ['mouth', 'knife'], d: '兩人打中毒的敵人 +15%', f: m => m.forEach(x => addHooks(x, { out: (u, V, t) => stHas(t, 'poison') ? 1.15 : 1 })) },
  { n: '精靈與鷹', ids: ['sylvie', 'hawk'], d: '兩人攻擊 +12%', f: m => m.forEach(x => bf(x, 'atk', 0.12, 9999, 1)) },
  { n: '獵人之道', ids: ['lily', 'jack'], lane: 1, d: '站同一路：兩人攻擊 +20%', f: m => m.forEach(x => bf(x, 'atk', 0.2, 9999, 1)) },
  { n: '冰與火', ids: ['karen', 'fireguy'], d: '兩人打燃燒或冰凍的敵人 +20%', f: m => m.forEach(x => addHooks(x, { out: (u, V, t) => stHas(t, 'burn') || stHas(t, 'freeze') ? 1.2 : 1 })) },
  { n: '學院同窗', ids: ['nova', 'erin'], d: '兩人魔攻 +12%', f: m => m.forEach(x => addHooks(x, { stat: (u, V, k) => k === 'ma' ? 1.12 : 1 })) },
  { n: '教會之光', ids: ['alicia', 'mira'], d: '兩人治療量 +15%', f: m => m.forEach(x => addHooks(x, { healOut: () => 1.15 })) },
  { n: '流浪樂團', ids: ['bard', 'dodo'], d: '全隊速度 +6%', f: (m, all) => all.forEach(x => bf(x, 'spd', 0.06, 9999, 1)) },
  { n: '村莊守護者', ids: ['barton', 'strong', 'lily', 'mira'], need: 3, d: '任 3 人同隊：全隊攻擊、防禦 +6%', f: (m, all) => all.forEach(x => { bf(x, 'atk', 0.06, 9999, 1); bf(x, 'def', 0.06, 9999, 1); }) },
  { n: '街坊鄰居', ids: ['granny', 'susan'], lane: 1, d: '站同一路：兩人每 2 秒回 2% 血', f: m => m.forEach(x => addHooks(x, { tick: (u, V, dt) => { if (every(u, '_tn', dt, 2)) heal(u, u.mhp * 0.02, u, 2); } })) },
];
// 隊伍（九宮格陣列）目前有哪些羈絆：回傳 [{ b, on, have }]
function bondsOf(team) {
  team = team || S.team;
  return BONDS.map(b => {
    const ps = b.ids.map(id => team.indexOf(id)).filter(p => p >= 0), need = b.need || b.ids.length;
    let on = ps.length >= need;
    if (on && b.lane) on = ps.every(p => p % 3 === ps[0] % 3);
    return { b, on, have: ps.length };
  });
}
function bondApply() {
  const all = B.heroes;
  for (const { b, on } of bondsOf()) if (on) { const m = all.filter(x => b.ids.includes(x.id)); m.forEach(x => { x.skh = x.skh || {}; }); b.f(m, all); }
}
// ---------- 動作清單：手機和伺服器共用 ----------
// 會改存檔的事情都叫「動作」。手機按下去先自己算（畫面立刻有反應），同時把動作送伺服器；
// 伺服器用同一份規則再算一次，結果以伺服器為準。伺服器只接受這裡列出來的動作。
const ACTS = ['poolLevel', 'aptUp', 'autoEquip', 'autoTeam', 'buyCrys', 'buyGem', 'buyN', 'buyPack', 'buyShop', 'buySweep', 'claimAch', 'claimDaily', 'claimGuild', 'claimMain', 'claimNewbie', 'claimReq', 'claimStarRew', 'crysToG', 'dealBuy', 'dealFree', 'dealRefresh', 'dismantle', 'equip', 'gDown', 'gUp', 'monthCardClaim', 'passBuyLv', 'passClaim', 'rankUp', 'charReset', 'rename', 'rerollGuild', 'shardToG', 'ssrToHcrys', 'sweep', 'synth', 'transferGear', 'unequipAll', 'unequipSlot', 'dexClaim', 'setPrefs', 'introFinish', 'battleDone', 'trialDone', 'towerDone', 'trialSweep', 'trialSweepAll', 'trialBuy'];
// 靠運氣、結果要保密的：只由伺服器決定（手機等伺服器回應才知道結果）
const SECRET = ['pull', 'firstRoll', 'gearPull', 'enhance'];

// 每次動作前的例行公事（跨日重置、補協會任務、檢查禮包、每日特價）。兩邊都在動作前跑，結果才一樣
function housekeep() { if (!S) return; upgradeSave(); socialUpgrade(); if (!S.introDone) return; resetPeriodic(); guildFill(); packCheck(); deals(); mailClean(); }

// ---------- 離線收益：不在線也會累積，最多 12 小時 ----------
// 每小時＝目前打過的最高關卡打 6 場的獎勵（金幣、經驗池、帳號經驗、強化石）。每天上線領一次，大約等於在線玩 50 分鐘
const IDLE_MAX_H = 12, IDLE_PER_H = 6;
function idleBest() { let b = [0, 1]; for (let r = 0; r < REGIONS.length; r++) for (let s = 1; s <= NSTG; s++) if (S.prog.clear[stageKey(r, s)]) b = [r, s]; return b; }
function idleInfo() {
  const t0 = (S.idle && S.idle.t) || NOW(), h = Math.max(0, Math.min(IDLE_MAX_H, (NOW() - t0) / 3600000)), [r, s] = idleBest(), n = h * IDLE_PER_H;
  const cs = s === MIDS || s === NSTG ? s - 1 : s, e = stageExpBase(r, cs);   // 頭目關的獎勵特別多，用前一關（一般關）來算
  return { h, r, s, full: h >= IDLE_MAX_H, gold: Math.floor(stageGoldWant(r, cs) * n), pool: Math.floor(e * 6 * n), acct: Math.floor(e * 1.5 * n), stone: Math.floor(2 * (1 + r * 0.3) * n) };
}
function idleClaim() {
  const i = idleInfo(); if (i.h < 0.05) return '還沒累積到收益（至少要 3 分鐘）';
  S.cur.gold += i.gold; S.xpool = (S.xpool || 0) + i.pool; addAcct(i.acct); S.cur.stone += i.stone; S.idle = { t: NOW() };
  return '';
}
ACTS.push('idleClaim');

// 圖鑑收集獎勵
const DEXREW = [[10, { gem: 150 }], [20, { gem: 300 }], [30, { gem: 500 }], [40, { gem: 800 }], [50, { gem: 1500 }]];
const dexHave = () => COMP.filter(c => S.comps[c.id]).length;
const dexCanClaim = () => DEXREW.filter(([n]) => dexHave() >= n && !(S.dexGot || []).includes(n));
function dexClaim(n) {
  const r = DEXREW.find(x => x[0] === n); if (!r) return '沒有這個獎勵'; if (dexHave() < n) return '還沒收集到'; if ((S.dexGot || []).includes(n)) return '已經領過了';
  S.dexGot = [...(S.dexGot || []), n]; giveBundle(r[1]); return '';
}

// 新手劇情結束：米拉加入、拿到新手木劍、取名字
function introFinish(name) {
  name = String(name || '').trim().slice(0, 6); if (!name) return '請輸入名字';
  if (S.introDone) return '';
  if (!S.comps.mira) S.comps.mira = { lv: 1, exp: 0, rank: 0, apt: 0, gear: {} };
  if (!Object.keys(S.items || {}).length) { const w = makeGear(0, { slot: 'wpn', job: 'war', q: 0 }); w.n = '新手木劍'; equip('hero', w.uid); }
  S.name = name; S.introDone = 1; resetPeriodic(); guildFill(); return '';
}

// 一般關卡打完：伺服器用同一個種子、同樣的操作重播一次，確認輸贏再發獎勵
function battleDone(r, s, inp) {
  if (!isOpen(r, s)) return { err: '這關還沒開放' };
  if (!teamIds().includes('hero')) return { err: '主角要在隊伍裡' };
  simBattle(r, s, undefined, Array.isArray(inp) ? inp.slice(0, 600) : []);
  return finishBattle();
}

// 介面偏好：只接受白名單欄位，而且檢查合不合理（例如隊伍只能放自己有的角色）
const PREFK = ['avatar', 'hsub', 'tut', 'seen', 'set', 'title', 'skinOn', 'team', 'gskEq'];
function setPrefs(p) {
  if (!p || typeof p !== 'object') return '格式錯誤';
  if (typeof p.avatar === 'string' && (p.avatar === 'hero' || S.comps[p.avatar])) S.avatar = p.avatar;
  if (typeof p.hsub === 'string' && ['char', 'dex', 'team'].includes(p.hsub)) S.hsub = p.hsub;
  if (p.tut && typeof p.tut === 'object') { S.tut = S.tut || {}; for (const k in p.tut) if (k.length < 30) S.tut[k] = p.tut[k] ? 1 : 0; }
  if (p.seen && typeof p.seen === 'object') { S.seen = S.seen || {}; for (const k in p.seen) if (k.length < 30) S.seen[k] = p.seen[k] ? 1 : 0; }
  if (p.set && typeof p.set === 'object') { S.set = S.set || {}; if ([1, 2, 4].includes(p.set.spd)) S.set.spd = p.set.spd; for (const k of ['sfx', 'bgm', 'vib']) if (k in p.set) S.set[k] = p.set[k] ? 1 : 0; }
  if (typeof p.title === 'string' && (p.title === '' || ACH.some(a => S.q.ach && S.q.ach[a.id] && a.t === p.title))) S.title = p.title;
  if ('skinOn' in p && (p.skinOn === null || (S.skins || []).includes(p.skinOn))) S.skinOn = p.skinOn;
  if (Array.isArray(p.team) && p.team.length === 9) {
    const ids = p.team.filter(Boolean), uniq = new Set(ids);
    if (ids.includes('hero') && uniq.size === ids.length && ids.length <= TEAM_MAX && ids.every(id => id === 'hero' || S.comps[id])) S.team = p.team.map(x => x || null);
  }
  if (Array.isArray(p.gskEq)) { const n = gskSlots(), eq = p.gskEq.filter(k => S.gsk.own.includes(k)); if (eq.length <= n && new Set(eq).size === eq.length) S.gsk.eq = eq; }
  return '';
}

// GM 發的東西（儲值、月卡、通行證、新手禮包）：伺服器在動作前直接套用到存檔
// GM 發的東西、儲值：全部寄到信箱，玩家自己領（綁定帳號的標記馬上生效）
function applyGrant(kind, d) {
  d = d || {};
  if (kind === 'bind') S.bound = 1;
  const f = GRANTMAIL[kind]; if (!f) return '';
  const m = f(d); if (kind === 'topup') m.x = { id: d.id };
  mailAdd(m); return '';
}
// 新手禮包的自選 SR（有 S.pendSR 才能選）
function pickSRGrant(id) {
  if (!(S.pendSR > 0)) return '沒有可以選的 SR';
  if (!CMAP[id] || CMAP[id].r !== 'SR' || CMAP[id].task) return '只能選 SR 夥伴';
  S.pendSR--;
  if (S.comps[id]) { S.crys[id] = (S.crys[id] || 0) + SYNTH.SR; return 'dup'; }
  S.comps[id] = { lv: 1, exp: 0, rank: 0, apt: 0, gear: {} }; return '';
}
ACTS.push('pickSRGrant');

// 帳號等級／經驗池上線前的存檔：帳號等級 = 現在主角的等級，經驗池從 0 開始
function upgradeSave() { if (!S.idle) S.idle = { t: NOW() }; if (!S.acct) S.acct = { lv: (S.hero && S.hero.lv) || 1, exp: 0 }; if (S.xpool == null) S.xpool = 0; if (S.cur.pot > 0) { S.xpool += Math.round(needExp(acctLv()) * 0.8) * S.cur.pot; S.cur.pot = 0; } }
// 存檔補齊欄位（舊存檔第一次交給伺服器、或手機讀到舊格式時）
function fixSave() {
  if (S.team && S.team.length === 6) { const t = Array(9).fill(null); S.team.forEach((id, i) => { if (id) t[i < 3 ? i : i + 3] = id; }); S.team = t; }
  if (S.sd == null) S.sd = (Math.random() * 4294967296) >>> 0;
  if (S.rs == null) S.rs = (Math.random() * 4294967296) >>> 0;
  S.tut = S.tut || {}; if (S.introDone == null) S.introDone = 1; S.q.jobq = S.q.jobq || {}; S.set = S.set || { spd: 1 }; S.qitem = S.qitem || [0, 0, 0, 0, 0, 0, 0];
  upgradeSave(); S.srv = 1;
}

// GM 工具：GM 帳號可以直接改自己的存檔（伺服器確認真的是 GM 才收）
const gmOK = () => (typeof GMX !== 'undefined' ? GMX != null : (typeof gmOn === 'function' && gmOn()));
function gmPut(d) {
  if (!gmOK()) return 'GM 才能用';
  if (!d || typeof d !== 'object' || !d.hero || !d.cur) return '格式錯誤';
  const keep = { sd: S.sd }; S = d; S.sd = keep.sd; S.srv = 1; S.gmUsed = 1; return '';
}
ACTS.push('gmPut');
// 冒險這件小事 — 信箱、勳章商店、公會（遊戲規則：手機和伺服器同一份）

// ================= 信箱 =================
// 一封信：{ id, t 寄出時間, n 標題, d 內容, g 附件（giveAny 的格式）, k 特殊項目（儲值、月卡…）, x 特殊項目的資料, exp 過期時間（0＝不會過期） }
// GM 發的東西、儲值、公會頭目週結算都寄到信箱，玩家自己領
const MAILDAYS = 30, DAYMS2 = 864e5;
// ================= 競技場：非同步對戰（打別人存在伺服器上的防守隊伍，對方不用在線） =================
// 每天 5 次免費挑戰；全自動、不能用守護技能和藥水；90 秒時間到比剩餘血量。積分照雙方高低加減，每週照名次發寶石
const ARENA_FREE = 5, ARENA_T = 90, ARENA_PTS0 = 1000;
const ARENA_WKREW = [[1, 500], [3, 400], [10, 300], [50, 200], [1e9, 100]];   // [名次上限, 寶石]
const arenaSt = () => { const A = S.arena = S.arena || { d: '', n: 0, w: 0, l: 0 }; if (A.d !== today()) { A.d = today(); A.n = 0; } return A; };
const arenaLeft = () => Math.max(0, ARENA_FREE - arenaSt().n);
const arenaHpRatio = l => { const m = l.reduce((a, u) => a + u.mhp, 0); return m ? l.reduce((a, u) => a + (u.alive ? Math.max(0, u.hp) : 0), 0) / m : 0; };
const arenaWkGem = rank => ARENA_WKREW.find(([n]) => rank <= n)[1];
// 積分：贏了加、輸了扣，打比自己強的人贏了加比較多（防守方扣一樣多）
const arenaDelta = (me, op, win) => Math.round(32 * ((win ? 1 : 0) - 1 / (1 + Math.pow(10, (op - me) / 400))));
// 防守快照：別人打你時用的資料（整份存檔，裝備只留隊伍身上穿的、拿掉對戰用不到的大東西）
function arenaSnap() {
  const d = JSON.parse(JSON.stringify(S)), keep = new Set(), ids = teamIds();
  for (const id of ids) { const c = charOf(id); for (const sl in c.gear) keep.add(c.gear[sl]); }
  d.items = Object.fromEntries(Object.entries(S.items || {}).filter(([k]) => keep.has(k)));
  d.comps = Object.fromEntries(ids.filter(id => id !== 'hero').map(id => [id, S.comps[id]]));
  for (const k of ['mail', 'q', 'buy', 'packs', 'acts']) delete d[k];
  d.power = teamPower();
  return d;
}
// 設定防守隊伍：伺服器收到後把快照存起來
function arenaSetDef() { if (!teamIds().length) return '隊伍裡沒有人'; S.arenaDef = 1; return { snap: arenaSnap(), power: teamPower(), name: S.name }; }
// 電腦對手：真人不夠時補上，強度照挑戰者調整
const ARENA_BOTN = ['見習騎士團', '流浪傭兵團', '森林守望者', '黑市拳館', '白塔學徒會', '港口水手幫', '沙漠商隊', '北境獵團'];
function arenaBot(k, lv) {
  let h = 2166136261; for (const ch of String(k)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return (h >>> 0) / 4294967296; };
  const d = newState(ARENA_BOTN[Math.floor(rnd() * ARENA_BOTN.length)]); d.introDone = 1;
  const L = Math.max(1, Math.min(MAXLV, lv)), rk = Math.min(19, Math.max(0, Math.ceil(L / 5) - 1));
  const pool = COMP.filter(c => c.id !== 'legend' && c.id !== 'ling').map(c => c.id), ids = [];
  while (ids.length < 5) { const id = pool[Math.floor(rnd() * pool.length)]; if (!ids.includes(id)) ids.push(id); }
  d.hero.lv = L; d.hero.rank = rk; d.hero.job = L >= 15 ? JOBKEYS[Math.floor(rnd() * JOBKEYS.length)] : 'adv'; d.hero.jt = Math.max(0, Math.min(4, Math.floor((L - 15) / 15) + 1));
  for (const id of ids) d.comps[id] = { lv: L, exp: 0, rank: rk, apt: 1, gear: {} };
  d.team = ['hero', ids[0], ids[1], null, ids[2], null, ids[3], null, ids[4]]; d.acct = { lv: L, exp: 0 }; d.bot = 1;
  return d;
}
// 把對手快照變成敵人：暫時切到對手的存檔建立角色、套上對手的羈絆和陣營，再翻到敵方
function arenaFoes(snap) {
  const me = S, myH = B.heroes, foes = [];
  try {
    S = snap; B.heroes = foes;
    snap.team.forEach((id, i) => { if (id && (id === 'hero' || snap.comps[id])) { const u = mkUnit(0, id, i); if (id === 'hero' && typeof heroArtKey === 'function') u.artK = heroArtKey(); foes.push(u); } });
    for (const u of foes) skRun(u, 'start');
    bondApply(); facApply();
  } finally { S = me; B.heroes = myH; }
  for (const u of foes) { u.side = 1; u.x = null; u.y = null; u.tgt = null; }
  B.foes = foes; B.arenaName = snap.name;
}
// 跑一場競技場（伺服器決定勝負，手機用同一個種子重播）
function arenaSim(snap, seed) { simBattle(highestRegion(), 1, seed, [], undefined, { k: 'arena', lv: 1, snap }); return B; }
// 打完：記次數、勝敗（積分存在伺服器）
function arenaDone(win) { const A = arenaSt(); A.n++; if (win) A.w = (A.w || 0) + 1; else A.l = (A.l || 0) + 1; qDaily('arena', 1); return ''; }
ACTS.push('arenaSetDef');

const GRANTMAIL = {
  gem: d => ({ n: 'GM 的禮物', d: d.note || '', g: { gem: d.n || 0 } }),
  topup: d => ({ n: '儲值到帳', d: (TOPUP.find(t => t.id === d.id) || {}).n || '', k: 'topup', keep: 1 }),
  mcard: () => ({ n: '月卡開通', d: '領取後月卡就會開始生效', k: 'mcard', keep: 1 }),
  passprem: () => ({ n: '通行證進階線開通', d: '', k: 'passprem', keep: 1 }),
  newbie: () => ({ n: '新手禮包', d: '寶石 600、金幣 20,000、自選 SR 夥伴 1 隻', k: 'newbie', keep: 1 }),
  bind: d => ({ n: '綁定帳號福利', d: '謝謝你綁定帳號！', g: { gem: d.n || 0 } }),
  mail: d => ({ n: d.n || '通知', d: d.d || '', g: d.g || {}, days: d.days }),
  comp: d => ({ n: d.n || '特別夥伴', d: d.d || '', k: 'comp', x: { id: d.id }, keep: 1 }),   // GM 送夥伴（例如測試用的 L）
};
function mailAdd(m) {
  S.mail = S.mail || []; S.mailN = (S.mailN || 0) + 1;
  const now = NOW(), days = m.days == null ? MAILDAYS : m.days;
  S.mail.unshift({ id: S.mailN, t: now, n: String(m.n || '').slice(0, 30), d: String(m.d || '').slice(0, 300), g: m.g || {}, k: m.k || null, x: m.x || null, exp: m.keep || !days ? 0 : now + days * DAYMS2 });
  if (S.mail.length > 100) S.mail.length = 100;
}
const mailLive = () => (S.mail || []).filter(m => !m.exp || m.exp > NOW());
function mailClean() { if (S.mail) S.mail = mailLive(); }
// 領一封信
function mailClaim(id) {
  const m = mailLive().find(x => x.id === id); if (!m) return { err: '這封信不見了（可能過期了）' };
  let t = '';
  if (m.k) t = mailSpecial(m.k, m.x || {});
  if (m.g && Object.keys(m.g).length) { giveAny(m.g); t = (t ? t + '、' : '') + anyText(m.g); }
  S.mail = S.mail.filter(x => x.id !== id);
  return { text: t || '已領取', sr: m.k === 'newbie' };
}
function mailClaimAll() {
  const ids = mailLive().map(m => m.id), out = []; let sr = 0;
  for (const id of ids) { const r = mailClaim(id); if (r.text) out.push(r.text); if (r.sr) sr = 1; }
  return { n: ids.length, text: out.join('；'), sr };
}
// 儲值、月卡這些特殊項目（原本 GM 直接發，現在領信才生效）
function mailSpecial(k, d) {
  if (k === 'topup') return topupGrant(d.id) ? '寶石已入帳（首次購買雙倍）' : '寶石已入帳';
  if (k === 'comp') { const id = d.id; if (!CMAP[id]) return ''; if (S.comps[id]) return `${CMAP[id].n}已經在隊伍名單裡了`; S.comps[id] = { lv: Math.max(1, acctLv()), exp: 0, rank: S.hero.rank || 0, apt: 0, gear: {} }; if (typeof achCheck === 'function') achCheck(); return `${CMAP[id].n}加入了！`; }
  if (k === 'mcard') { monthCardGrant(); return '月卡開通了'; }
  if (k === 'passprem') { pass().prem = 1; return '通行證進階線開通了'; }
  if (k === 'newbie') { S.packs = S.packs || {}; S.packs.newbie = Object.assign(S.packs.newbie || {}, { got: 1 }); S.cur.gem += 600; S.cur.gold += 20000; S.pendSR = (S.pendSR || 0) + 1; return '寶石 600、金幣 20,000'; }
  return '';
}
ACTS.push('mailClaim', 'mailClaimAll');

// ================= 限購（每週、每月） =================
const monthId = () => { const d = gday(); return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1); };
function limSt() { const w = weekId(), m = monthId(); if (!S.lim) S.lim = { w, m, n: {} }; const L = S.lim; if (L.w !== w) { L.w = w; for (const k in L.n) if (k.endsWith('@w')) delete L.n[k]; } if (L.m !== m) { L.m = m; for (const k in L.n) if (k.endsWith('@m')) delete L.n[k]; } return L; }
const limKey = it => it.id + '@' + (it.per || 'w');
const limLeft = it => it.lim ? it.lim - (limSt().n[limKey(it)] || 0) : 99;
const limUse = it => { if (it.lim) { const L = limSt(), k = limKey(it); L.n[k] = (L.n[k] || 0) + 1; } };

// ================= 勳章商店 =================
const MSHOP = [
  { id: 'ptix', n: '高級招募券', c: 60, lim: 2, give: { ptix: 1 } },
  { id: 'gsr', n: 'SR 通用結晶', c: 25, lim: 5, give: { gcrys_SR: 1 } },
  { id: 'gssr', n: 'SSR 通用結晶', c: 120, lim: 3, per: 'm', give: { gcrys_SSR: 1 } },
  { id: 'jsh', n: '職業碎片 ×20（自選職業）', c: 30, lim: 3, pick: 20 },
  { id: 'swt', n: '掃蕩券 ×5', c: 15, lim: 3, give: { swt: 5 } },
  { id: 'ttix', n: '試煉次數券', c: 10, lim: 5, give: { ttix: 1 } },
];
function buyMShop(id, job) {
  const it = MSHOP.find(x => x.id === id); if (!it) return '沒有這個商品';
  if (limLeft(it) < 1) return it.per === 'm' ? '這個月買完了' : '這週買完了';
  if ((S.cur.medal || 0) < it.c) return '冒險家勳章不足';
  if (it.pick && !JOBKEYS.includes(job)) return '請選擇職業';
  S.cur.medal -= it.c; limUse(it);
  if (it.pick) S.shard[job] += it.pick; else giveAny(it.give);
  return '';
}
ACTS.push('buyMShop', 'trialTix');

// ================= 公會（存檔裡只放：公會快照 S.guild、公會幣 S.cur.gc、頭目次數 S.gb） =================
// 公會本身（成員、等級、申請）放在伺服器的資料表；S.guild 是伺服器每次同步時寫進來的快照
const GUILD_LV = 10, GUILD_COST = 500, GUILD_MAXLV = 10;
const GLVEXP = [0, 300, 800, 1600, 2800, 4500, 7000, 10500, 15000, 21000];   // 升到第 i+1 級要累積的經驗
const gCap = lv => 20 + 2 * (lv - 1);
const GRANKN = ['會長', '副會長', '幹部', '成員'], GRANKMAX = [1, 2, 5, 99];
const GSIGN = { exp: 10, ct: 10, gc: 30 };
const GDON = { gold: { cost: 20000, exp: 30, ct: 30, gc: 30, n: '金幣 20,000' }, gem: { cost: 100, exp: 100, ct: 100, gc: 100, n: '寶石 100' } }, GDON_MAX = 3;
// 公會幣商店（公會等級夠才買得到）
const GCSHOP = [
  { id: 'stone', n: '強化石 ×20', c: 50, lv: 1, give: { stone: 20 } },
  { id: 'gsh', n: '通用碎片', c: 60, lv: 1, give: { gshard: 1 } },
  { id: 'pot', n: '經驗 ×3 份', c: 40, lv: 1, give: { pot: 3 } },
  { id: 'jsh', n: '職業碎片 ×10（自選職業）', c: 120, lv: 3, pick: 10 },
  { id: 'swt', n: '掃蕩券 ×3', c: 60, lv: 3, give: { swt: 3 } },
  { id: 'gsr', n: 'SR 通用結晶', c: 200, lv: 5, lim: 3, give: { gcrys_SR: 1 } },
  { id: 'ptix', n: '高級招募券', c: 300, lv: 5, lim: 1, give: { ptix: 1 } },
  { id: 'medal', n: '冒險家勳章 ×5', c: 150, lv: 8, lim: 2, give: { medal: 5 } },
  { id: 'gssr', n: 'SSR 通用結晶', c: 900, lv: 8, lim: 1, per: 'm', give: { gcrys_SSR: 1 } },
];
function buyGCShop(id, job) {
  const it = GCSHOP.find(x => x.id === id); if (!it) return '沒有這個商品';
  if (!S.guild) return '要先加入公會';
  if ((S.guild.lv || 1) < it.lv) return `公會 Lv${it.lv} 才能買`;
  const L = Object.assign({}, it, { id: 'gc_' + it.id });
  if (limLeft(L) < 1) return it.per === 'm' ? '這個月買完了' : '這週買完了';
  if ((S.cur.gc || 0) < it.c) return '公會幣不足';
  if (it.pick && !JOBKEYS.includes(job)) return '請選擇職業';
  S.cur.gc -= it.c; limUse(L);
  if (it.pick) S.shard[job] += it.pick; else giveAny(it.give);
  return '';
}
ACTS.push('buyGCShop');

// ---------- 公會頭目：每週換一隻，每天 3 次，60 秒內打越多傷害越好 ----------
const GBOSS_TRY = 3;
const GBOSSES = REGIONS.flatMap(R => [R.mid, R.boss]);
// 第幾週（2026-01-05 那週＝0），用台灣早上 4 點換週
const weekNo = () => { const [y, m, d] = weekId().split('-').map(Number); return Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(2026, 0, 5)) / (7 * DAYMS2)); };
const gbossName = () => GBOSSES[((weekNo() % GBOSSES.length) + GBOSSES.length) % GBOSSES.length];
const gbossLv = glv => 15 + 8 * (glv || 1);
const gbossRegion = () => Math.max(0, REGIONS.findIndex(R => R.mid === gbossName() || R.boss === gbossName()));
function gbSt() { const d = today(); if (!S.gb || S.gb.d !== d) S.gb = { d, n: 0 }; return S.gb; }
const gbossLeft = () => GBOSS_TRY - gbSt().n;
function gbossCheck() {
  if (!S.guild) return '要先加入公會';
  if (gbossLeft() < 1) return '今天的次數用完了';
  if (!teamIds().includes('hero')) return '主角要在隊伍裡';
  return '';
}
// 傷害換公會幣：看頭目等級換算，最少 20、最多 120
const gbossCoins = (dmg, glv) => clamp(Math.round(dmg / (gbossLv(glv) * 25)), 20, 120);
function finishGboss() {
  const b = B.foes.find(u => u.big), dmg = b ? Math.max(0, Math.round(b.mhp - Math.max(0, b.hp))) : 0;
  const T = gbSt(); T.n++; const gc = gbossCoins(dmg, (S.guild && S.guild.lv) || 1); S.cur.gc = (S.cur.gc || 0) + gc; S.gbBest = Math.max(S.gbBest || 0, dmg);
  passGain('win'); save();
  return { win: 1, dmg, gc };
}
// 打完公會頭目（手機先算，伺服器用同樣的輸入重播；伺服器再把傷害記到公會）
function gbossDone(inp) {
  const e = gbossCheck(); if (e) return { err: e };
  simBattle(gbossRegion(), 1, undefined, Array.isArray(inp) ? inp.slice(0, 600) : [], undefined, { k: 'gboss', lv: S.guild.lv || 1 });
  return finishGboss();
}
ACTS.push('gbossDone');
// 週結算的獎勵：看全公會這週的總傷害（門檻跟公會等級有關）
const GBTIER = [10, 30, 60, 100, 150];   // 大約要打幾場（× 公會等級 × 2.5 萬傷害）
const gbNeed = (i, glv) => GBTIER[i] * (glv || 1) * 25000;
const GBTIERREW = [{ gc: 100, gem: 30 }, { gc: 200, gem: 60 }, { gc: 300, gem: 100, medal: 3 }, { gc: 450, gem: 150, medal: 5 }, { gc: 600, gem: 200, medal: 8 }];
function gbTier(total, glv) { let t = -1; GBTIER.forEach((x, i) => { if (total >= gbNeed(i, glv)) t = i; }); return t; }

// ---------- 舊存檔補欄位 ----------
function socialUpgrade() {
  if (!S.cur) return;
  if (S.cur.hcrys == null) {   // 主角結晶上線前已經領過的主線頭目、30 星獎勵，補發主角結晶
    let n = 0; for (let r = 0; r < 7; r++) { if (S.q && S.q.main && S.q.main['m' + r + 'c']) n++; if (S.prog && S.prog.starRew && S.prog.starRew[r + '-2']) n++; }
    S.cur.hcrys = n;
  }
  for (const k of ['gc', 'ptix', 'ttix']) if (S.cur[k] == null) S.cur[k] = 0;
  if (!S.mail) S.mail = [];
  stageUpgrade();
}
// 每區 10 關 → 20 關：第 s 關打過 = 新的第 1～2s 關都打過；星星複製到 2s-1、2s；頭目首殺、劇情跟著搬
function stageUpgrade() {
  if (S.stg20 || !S.prog) return; S.stg20 = 1;
  const P = S.prog, oc = P.clear || {}, os = P.stars || {}, ob = P.boss1 || {}, nc = {}, ns = {}, nb = {};
  for (let r = 0; r < 7; r++) {
    let top = 0; for (let s = 1; s <= 10; s++) if (oc[r + '-' + s]) top = s;
    for (let s = 1; s <= top * 2; s++) nc[r + '-' + s] = 1;
    for (let s = 1; s <= 10; s++) { const st = os[r + '-' + s]; if (st) { ns[r + '-' + (2 * s - 1)] = st.slice(); ns[r + '-' + (2 * s)] = st.slice(); } }
    if (ob[r + '-5']) nb[r + '-10'] = 1; if (ob[r + '-10']) nb[r + '-20'] = 1;
  }
  P.clear = nc; P.stars = ns; P.boss1 = nb;
  if (S.seen) { const sn = S.seen; if (sn['0-10-pre']) sn['0-20-pre'] = 1; if (sn['0-10-post']) sn['0-20-post'] = 1; if (sn['0-5-pre']) sn['0-10-pre'] = 1; }
}
const gmFlag = k => !!(GMX && S && S.gm && S.gm[k]);
const FN = {}; for (const n of [...ACTS, ...SECRET]) FN[n] = eval(n);
return { R: { weekId, today, arenaSim, arenaBot, arenaDone, arenaLeft, arenaDelta, arenaWkGem, ARENA_PTS0, ARENA_FREE, gbTier, GBTIERREW, GLVEXP, GSIGN, GDON, GDON_MAX, GUILD_LV, GUILD_COST, GUILD_MAXLV, gCap, GRANKMAX, GRANKN, acctLv: () => acctLv() }, getS: () => S, setS: v => { S = v; }, setGm: v => { GMX = v; }, setRng: f => { RNGF = f; }, getB: () => B, simBattle, newState, housekeep, fixSave, applyGrant, FN, ACTS, SECRET };
}
