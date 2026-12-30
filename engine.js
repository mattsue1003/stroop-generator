/* Stroop 動畫引擎：一份「頁面＋元件」資料，同時給畫布播放、MP4 與 PPT 使用。
   座標一律 1920×1080。元件 el：{id,type,x,y,w,h,...,from,to,when,anim} */
'use strict';
const VW = 1920, VH = 1080;
const FONT = '"Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif';
const COLORS = { 紅:'#e0262d', 黃:'#f2b600', 藍:'#1f5fd0', 綠:'#1c9a4b', 紫:'#8439b5', 橘:'#f0761b' };
const THEMES = {
  white:{ name:'白紙', bg:'#ffffff', ink:'#1c1d26', soft:'#f1f1ee', line:'#d6d5cf', sub:'#5d5e69' },
  paper:{ name:'米白', bg:'#faf5e9', ink:'#26211c', soft:'#fffdf7', line:'#dccfb6', sub:'#6d6253' },
  mist:{ name:'淡藍', bg:'#e9f0f8', ink:'#17233d', soft:'#ffffff', line:'#bfcfe2', sub:'#4d5f7d' },
  board:{ name:'黑板', bg:'#20262f', ink:'#f7f5ee', soft:'#2d3541', line:'#505b6b', sub:'#c0c8d3' }
};
const ACCENT = '#26337a';

/* ---------- 亂數（同一組種子每次結果相同） ---------- */
function rng(seed){ let h = 1779033703 ^ String(seed).length; for (const c of String(seed)) { h = Math.imul(h ^ c.codePointAt(0), 3432918353); h = h << 13 | h >>> 19; }
  h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16;
  return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pick = (r, a) => a[Math.floor(r() * a.length)];
const other = (r, a, ...no) => pick(r, a.filter(v => !no.includes(v)));

/* ---------- 圖片 ---------- */
const IMG = {};           // key → HTMLImageElement 或 canvas
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('圖片讀不到')); i.src = src; });

async function loadAssets(){
  await Promise.all(Object.entries(window.ART).map(async ([k, s]) => { IMG[k] = await loadImg(s); }));
}
/* 水果變色：保留明暗，把整顆染成指定顏色 */
function tinted(name, col){
  const key = `${name}@${col}`; if (IMG[key]) return key;
  const src = IMG[name]; if (!src) return key;
  const c = document.createElement('canvas'); c.width = src.naturalWidth; c.height = src.naturalHeight;
  const x = c.getContext('2d', { willReadFrequently:true }); x.drawImage(src, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), a = d.data, h = COLORS[col];
  const t = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); let sum = 0, n = 0;
  const lum = i => .35 * a[i] + .5 * a[i + 1] + .15 * a[i + 2];
  for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 200) { sum += lum(i); n++; }
  const mid = sum / n;
  for (let i = 0; i < a.length; i += 4) { const k = lum(i) / mid; for (let j = 0; j < 3; j++) a[i + j] = k <= 1 ? t[j] * (.25 + .75 * k) : t[j] + (255 - t[j]) * Math.min(1, (k - 1) * .75); }
  x.putImageData(d, 0, 0); IMG[key] = c; return key;
}

/* ---------- 12 種玩法 ----------
   make(r, box, cfg, same) → { els, answer, wrong, sig }；same=true 出「一致」的題目
   els 座標相對於 box；ans:true 表示揭曉時才出現 */
const T = (id, text, x, y, w, h, size, o = {}) => ({ id, type:'text', text, x, y, w, h, size, ...o });
const P = (id, key, x, y, w, h, o = {}) => ({ id, type:'img', key, x, y, w, h, idle:1, ...o });
const ring = (x, y, w, h) => ({ id:'圈選', type:'rect', x, y, w, h, r:40, stroke:'#e0262d', sw:12, ans:true, anim:'pop' });
const label = (id, text, x, y, w, h, o = {}) => T(id, text, x, y, w, h, h * .74, { fill:'#ffffff', stroke:'#1c1d26', sw:4, r:14, color:'#1c1d26', ...o });
/* 真的有這種顏色的品種，不能拿來當「變色」 */
const REAL = { 香蕉:'綠紅', 蘋果:'綠黃橘', 草莓:'橘', 番茄:'綠黃橘紫', 櫻桃:'黃橘紫', 檸檬:'黃', 柚子:'黃橘紅', 葡萄:'綠紅', 柳丁:'綠黃紅', 橘子:'綠黃紅' };
const BITS = { 2:'111001111100111', 3:'111001111001111', 4:'101101111001001', 5:'111100111001111', 6:'111100111101111', 7:'111001001001001', 8:'111101111101111', 9:'111101111001111' };

const TYPES = {
  color:{ steps:['看字的顏色', '別唸出字', '說出顏色'], name:'字色不合', cue:'說出字的「顏色」', rule:'不要唸字，說出字是什麼顏色', tip:'最經典的 Stroop。先全班唸一次字，再說一次顏色，感受差別。', like:'唸字', src:'Stroop 1935',
    make(r, b, c, same){ const w = pick(r, c.colors), k = same ? w : other(r, c.colors, w);
      return { els:[T('字', w, 0, 0, b.w, b.h, Math.min(b.h * .98, b.w * .9), { color:COLORS[k], anim:pick(r, ['pop', 'down', 'left', 'right']) })], answer:k + '色', wrong:w, sig:w + k }; } },
  switch:{ steps:['看有沒有框', '別忘了換規則', '有框唸字，沒框說顏色'], name:'看框換規則', cue:'沒有框：說顏色　有框：唸字', rule:'沒有框說顏色，有框就改成唸字', tip:'兩個規則一直換，難度最高。建議先玩過「字色不合」再玩。', like:'忘記換規則', src:'延伸玩法',
    make(r, b, c, same){ const w = pick(r, c.colors), k = same ? w : other(r, c.colors, w), f = r() < .5, s = Math.min(b.h * .8, b.w * .7);
      const els = [T('字', w, 0, 0, b.w, b.h, s, { color:COLORS[k], anim:'pop' })];
      if (f) els.unshift({ id:'框', type:'rect', x:b.w / 2 - s * .66, y:b.h / 2 - s * .6, w:s * 1.32, h:s * 1.2, r:s * .1, stroke:'@ink', sw:Math.max(8, s * .035), anim:'pop' });
      return { els, answer:f ? w : k + '色', wrong:f ? k + '色' : w, sig:w + k + f }; } },
  count:{ steps:['看有幾個數字', '別唸出數字', '說出有幾個'], name:'數一數有幾個', cue:'說出「有幾個」', rule:'不要唸數字，數一數總共有幾個', tip:'可以改成拍手：有幾個就拍幾下，動腦又動手。', like:'唸數字', src:'數數 Stroop',
    make(r, b, c, same){ const n = 1 + Math.floor(r() * 6), d = same ? n : other(r, [1, 2, 3, 4, 5, 6], n);
      const cols = n <= 3 ? n : Math.ceil(n / 2), rows = n <= 3 ? 1 : 2, s = Math.min(b.h / rows * .95, b.w / cols * .9), cw = Math.min(b.w / cols, s * 1.05), els = [];
      for (let i = 0; i < n; i++) { const ro = Math.floor(i / cols), inRow = ro === rows - 1 ? n - ro * cols : cols;
        els.push(T('數字' + (i + 1), String(d), b.w / 2 + (i % cols - inRow / 2) * cw, b.h / 2 + (ro - rows / 2) * (b.h / rows), cw, b.h / rows, s, { color:'@accent', anim:'down', from:i * .07 })); }
      return { els, answer:n + ' 個', wrong:String(d), sig:'' + n + d }; } },
  numsize:{ steps:['看兩個數字', '別選字比較大的', '說出數值大的'], name:'哪個數字大', cue:'說出「數值」比較大的', rule:'不要看字的大小，比數值', tip:'兩隊各站一邊，用手指出答案的方向。', like:'選字比較大的', src:'Henik 1982',
    make(r, b, c, same){ const a = 1 + Math.floor(r() * 9), z = other(r, [1, 2, 3, 4, 5, 6, 7, 8, 9], a), hi = Math.max(a, z), lo = Math.min(a, z);
      const L = r() < .5 ? hi : lo, R = L === hi ? lo : hi, big = same ? hi : lo, S = Math.min(b.h * 1.05, b.w * .5), s = S * .44, hw = b.w / 2;
      const m = (v, x, id) => T(id, String(v), x, 0, hw, b.h, v === big ? S : s, { color:'@ink', anim:x ? 'right' : 'left' });
      const z2 = hi === big ? S : s, rx = (L === hi ? 0 : hw) + hw / 2;
      return { els:[m(L, 0, '左邊數字'), m(R, hw, '右邊數字'), ring(rx - z2 * .46, b.h / 2 - Math.min(b.h, z2 * 1.05) / 2, z2 * .92, Math.min(b.h, z2 * 1.05))], answer:String(hi), wrong:String(big), sig:'' + L + R + big }; } },
  arrow:{ steps:['看箭頭在哪裡', '別說它指的方向', '說出上、下、左、右'], name:'箭頭在哪邊', cue:'說出箭頭在方框的「哪一邊」', rule:'不管箭頭指哪裡，說它在方框的哪一邊', tip:'也可以用手指出箭頭的位置。熟練後可以反過來，改說箭頭指的方向。', like:'說它指的方向', src:'空間 Stroop',
    make(r, b, c, same){ const D = ['左', '右', '上', '下'], d = pick(r, D), opp = { 左:'右', 右:'左', 上:'下', 下:'上' }[d], at = same ? d : r() < .7 ? opp : other(r, D, d);
      const s = Math.min(b.h * .46, b.w * .3), px = { 左:.03, 右:.97, 上:.5, 下:.5 }[at], py = { 左:.5, 右:.5, 上:.04, 下:.96 }[at], fw = Math.min(b.w, b.h * 2.1), fx = (b.w - fw) / 2;
      return { els:[{ id:'場地', type:'rect', x:fx, y:0, w:fw, h:b.h, r:36, fill:'@soft', stroke:'@line', sw:4, anim:'none' }, P('箭頭', '箭頭' + d, fx + (fw - s) * px, (b.h - s) * py, s, s, { anim:'pop' })],
        answer:at, wrong:d, sig:d + at }; } },
  daynight:{ steps:['看圖是什麼', '別照著圖說', '說出相反的'], name:'日夜顛倒', cue:'說出「相反」的', rule:'看到圖和字，要說相反的', tip:'三組相反：白天和晚上、晴天和下雨、夏天和冬天。先一起唸一次再開始；太難就先用圖卡複習一組。', like:'照圖說', src:'Gerstadt 1994',
    make(r, b){ const K = { 白天:['太陽', '晚上'], 晚上:['月亮', '白天'], 晴天:['晴天', '下雨'], 下雨:['下雨', '晴天'], 夏天:['夏天', '冬天'], 冬天:['冬天', '夏天'] }, n = pick(r, Object.keys(K)), [key, ans] = K[n], z = Math.min(b.h * .76, b.w * .9), lh = b.h * .22, lw = Math.min(b.w, lh * 3);
      return { els:[P('圖片', key, (b.w - z) / 2, 0, z, z, { anim:'up' }), label('字', n, (b.w - lw) / 2, b.h - lh, lw, lh, { anim:'up', from:.15 })], answer:ans, wrong:n, sig:n }; } },
  animal:{ steps:['看兩隻動物', '別選圖比較大的', '說出真的比較大的'], name:'誰才是大個子', cue:'說出「真實世界」比較大的', rule:'不要看圖的大小，想真的動物誰比較大', tip:'答完可以追問：這種動物在哪裡看過？順便聊天。', like:'選圖比較大的', src:'Szűcs 2009',
    make(r, b, c, same){ const N = window.ANIMALS, K = Object.keys(N), x = pick(r, K), y = pick(r, K.filter(k => Math.abs(N[k] - N[x]) >= 3)), hi = N[x] > N[y] ? x : y, lo = hi === x ? y : x;
      const L = r() < .5 ? hi : lo, R = L === hi ? lo : hi, big = same ? hi : lo, hw = b.w / 2, S = Math.min(b.h, hw * .94), s = S * .44;
      const m = (k, x0) => { const z = k === big ? S : s; return P(k, k, x0 + (hw - z) / 2, (b.h - z) / 2, z, z, { anim:x0 ? 'right' : 'left' }); };
      const z = (hi === big ? S : s) + 34, rx = (L === hi ? 0 : hw) + hw / 2;
      return { els:[m(L, 0), m(R, hw), ring(rx - z / 2, b.h / 2 - Math.min(b.h, z) / 2, z, Math.min(b.h, z))], answer:hi, wrong:big, sig:L + R }; } },
  face:{ steps:['看臉上的表情', '別唸出字', '說出表情'], name:'表情和字打架', cue:'說出「臉上的表情」', rule:'不要唸字，說出那張臉的表情', tip:'答對後大家一起做那個表情。', like:'唸字', src:'情緒衝突',
    make(r, b, c, same){ const K = ['開心', '難過', '生氣', '驚訝'], f = pick(r, K), w = same ? f : other(r, K, f), z = Math.min(b.h * .78, b.w * .8), lh = b.h * .24, lw = Math.min(b.w, lh * 2.8);
      return { els:[P('表情', f, (b.w - z) / 2, 0, z, z, { anim:'pop' }), label('字', w, (b.w - lw) / 2, b.h - lh, lw, lh, { anim:'up', from:.15 })], answer:f, wrong:w, sig:f + w }; } },
  fruit:{ steps:['看是什麼水果', '別說現在的顏色', '說出原來的顏色'], name:'水果變色了', cue:'說出它「原來的顏色」', rule:'水果被換了顏色，說出它原本的顏色', tip:'先問「這是什麼水果」，再問原本的顏色，可以降低難度。', like:'說現在的顏色', src:'延伸玩法',
    make(r, b, c, same){ const F = window.FRUITS, f = pick(r, Object.keys(F)), t = F[f], k = same ? t : other(r, ['紅', '黃', '藍', '綠', '紫', '橘'].filter(v => !REAL[f].includes(v)), t), z = Math.min(b.h, b.w);
      return { els:[P(f, same ? f : tinted(f, k), (b.w - z) / 2, (b.h - z) / 2, z, z, { anim:'down' })], answer:t + '色', wrong:k + '色', sig:f + k }; } },
  picword:{ steps:['看圖片是什麼', '別唸出字', '說出圖片的名稱'], name:'圖和字不一樣', cue:'說出「圖片」是什麼', rule:'不要唸字，說出圖片是什麼', tip:'可以上傳在地景點、家鄉菜或學員熟悉的物品照片。', like:'唸字', src:'圖字干擾',
    make(r, b, c, same){ const own = c.pics || [], base = ['大象', '馬', '貓', '狗', '兔子', '公雞', '青蛙', '香蕉', '蘋果', '葡萄', '草莓', '蝴蝶'];
      const pool = own.length >= 3 ? own.map(p => p.name) : [...own.map(p => p.name), ...base], n = own.length && r() < .6 ? pick(r, own).name : pick(r, pool), w = same ? n : other(r, pool, n) || n, o = own.find(p => p.name === n);
      const z = Math.min(b.h * .76, b.w * .9), lh = b.h * .22, lw = Math.min(b.w, Math.max(lh * 3, lh * .8 * (w.length + 1)));
      return { els:[P('圖片', o ? o.key : n, (b.w - Math.min(b.w, z * 1.6)) / 2, 0, Math.min(b.w, z * 1.6), z, { anim:'pop' }), label('字', w, (b.w - lw) / 2, b.h - lh, lw, lh, { anim:'up', from:.15 })], answer:n, wrong:w, sig:n + w }; } },
  navon:{ steps:['看排成的大數字', '別說小的數字', '說出大的數字'], name:'大字藏小字', cue:'說出「大的」數字', rule:'小數字排成大數字，說出大的那個', tip:'也可以反過來玩：只說小的數字。', like:'說小的數字', src:'整體與局部',
    make(r, b, c, same){ const K = Object.keys(BITS), g = pick(r, K), s = same ? g : other(r, K, g), u = Math.min(b.h / 5, b.w / 4), els = [];
      [...BITS[g]].forEach((v, i) => { if (v === '1') els.push(T('小數字' + (i + 1), s, b.w / 2 + (i % 3 - 1.5) * u * 1.12, b.h / 2 + (Math.floor(i / 3) - 2.5) * u, u * 1.12, u, u * .98, { color:'@accent', anim:'pop', from:i * .025 })); });
      return { els, answer:g, wrong:s, sig:g + s }; } },
  rps:{ steps:['看對方出什麼拳', '別急著贏', '出一個會輸的拳'], name:'猜拳故意輸', cue:'出一個會「輸」的拳', rule:'看到對方出什麼，你要出會輸的', tip:'全班一起出拳最熱鬧。熟練後改成「故意贏」「出一樣的」。', like:'不小心贏了', src:'延伸玩法',
    make(r, b){ const L = { 石頭:'剪刀', 剪刀:'布', 布:'石頭' }, W = { 石頭:'布', 剪刀:'石頭', 布:'剪刀' }, k = pick(r, Object.keys(L)), z = Math.min(b.h, b.w); return { els:[P(k, k, (b.w - z) / 2, (b.h - z) / 2, z, z, { anim:'up' })], answer:'出' + L[k], wrong:'出' + W[k], sig:k }; } }
};

/* ---------- 組頁面 ---------- */
const GRID = { 1:[1, 1], 4:[2, 2], 8:[4, 2] };
function whoAt(cfg, i){ if (cfg.who === 'teams') return cfg.teams[i % cfg.teams.length]; if (cfg.who === 'names' && cfg.names.length) return cfg.names[i % cfg.names.length]; return ''; }

function buildDeck(cfg){
  const pages = [], W = VW, add = p => (pages.push(p), p);
  if (cfg.cover) add({ key:'cover/' + cfg.types[0], kind:'cover', name:'封面', dur:5, els:coverEls(cfg) });
  if (cfg.info) infoPages(cfg.types[0]).forEach(p => add(p));
  let turn = 0;
  for (const ty of cfg.types) {
    const D = TYPES[ty], used = [];
    const gen = (tag, box, same) => { let q; for (let k = 0; k < 14; k++) { q = D.make(rng(`${cfg.seed}/${ty}/${tag}/${k}`), box, cfg, same); if (!used.slice(-3).includes(q.sig)) break; } used.push(q.sig); return q; };
    if (cfg.rules) add(rulePage(ty, D, gen));
    const [gc, gr] = GRID[cfg.grid], per = gc * gr;
    for (let i = 0; i < cfg.count; i++) {
      const think = cfg.sec * per, els = [];
      els.push(T('玩法', D.cue, 90, 46, 1300, 100, 62, { align:'left', color:'@ink', anim:'none' }));
      els.push(T('題號', `${i + 1} / ${cfg.count}`, 1640, 46, 190, 100, 46, { align:'right', color:'@sub', anim:'none', bold:false }));
      const answers = [];
      if (per === 1) {
        const box = { w:1500, h:600 }, r0 = rng(`${cfg.seed}/${ty}/s${i}`)(), q = gen('q' + i, box, r0 < cfg.same), who = whoAt(cfg, turn++);
        for (const e of q.els) els.push({ ...e, id:e.id, x:e.x + 210, y:e.y + 190, ...(e.ans ? { when:'a', ans:undefined } : {}) });
        if (who) els.push(T('輪到誰', who, 1330, 52, 290, 88, 48, { fill:'@accent', color:'#ffffff', r:44, anim:'pop' }));
        els.push(T('答案', q.answer, 610, 838, 700, 150, 108, { when:'a', fill:'@ink', color:'@bg', r:30, anim:'pop' })); answers.push(q.answer);
      } else {
        const gx = 34, x0 = 80, y0 = 172, cw = (W - x0 * 2 - gx * (gc - 1)) / gc, ch = (1012 - y0 - gx * (gr - 1)) / gr;
        for (let n = 0; n < per; n++) {
          const cx = x0 + (n % gc) * (cw + gx), cy = y0 + Math.floor(n / gc) * (ch + gx), pd = 26, ah = 84, box = { w:cw - pd * 2, h:ch - ah - pd - 14 };
          const r0 = rng(`${cfg.seed}/${ty}/s${i}-${n}`)(), q = gen(`q${i}-${n}`, box, r0 < cfg.same), who = whoAt(cfg, turn++), t = `（${n + 1}）`;
          els.push({ id:'格子' + t, type:'rect', x:cx, y:cy, w:cw, h:ch, r:26, fill:'@soft', stroke:'@line', sw:3, anim:'none' });
          els.push({ id:'輪到' + t, type:'rect', x:cx, y:cy, w:cw, h:ch, r:26, stroke:'#e0262d', sw:12, from:n * cfg.sec, to:(n + 1) * cfg.sec, when:'q', anim:'none' });
          for (const e of q.els) els.push({ ...e, id:e.id + t, x:e.x + cx + pd, y:e.y + cy + pd, from:(e.from || 0) + n * .06, ...(e.ans ? { when:'a', ans:undefined, from:0, sw:7, r:22 } : {}) });
          els.push(T('誰答' + t, who || String(n + 1), cx + pd, cy + ch - ah - 4, box.w, ah - 12, who ? 40 : 34, { color:'@sub', when:'q', anim:'none', bold:!!who }));
          els.push(T('答案' + t, q.answer, cx + pd, cy + ch - ah - 4, box.w, ah - 6, 54, { when:'a', fill:'@ink', color:'@bg', r:18, anim:'pop', from:n * .08 })); answers.push(q.answer);
        }
      }
      els.push({ id:'倒數條底', type:'rect', x:90, y:1036, w:1740, h:18, r:9, fill:'@line', when:'q', anim:'none' });
      els.push({ id:'倒數條', type:'bar', x:90, y:1036, w:1740, h:18, r:9, fill:'@accent', when:'q', anim:'none' });
      add({ key:`${cfg.seed}/${ty}/q${i}/${cfg.grid}`, kind:'q', ty, name:`${D.name} ${i + 1}`, think, ans:per === 1 ? cfg.ans : cfg.ans + per * .5, dur:0, beat:per > 1 ? cfg.sec : 0, els, answers, note:`規則：${D.rule}\n答案：${answers.join('、')}\n帶領提示：${D.tip}` });
    }
  }
  if (cfg.end) add({ key:'end', kind:'end', name:'結尾', dur:6, els:endEls(cfg) });
  for (const p of pages) { if (p.kind === 'q') p.dur = p.think + p.ans; applyEdits(p, cfg.edits); }
  return pages;
}
function applyEdits(p, edits){ const E = edits && edits[p.key]; if (!E) return; p.els = p.els.filter(e => !(E.del || []).includes(e.id)).map(e => E.set && E.set[e.id] ? { ...e, ...E.set[e.id] } : e).concat((E.add || []).map(e => ({ ...e }))); }

/* 封面：直接放這個玩法的三個題目 */
function coverEls(cfg){
  const ty = cfg.types[0], D = TYPES[ty], d = cfg.org ? 0 : 45, art = [], used = [];
  if (ty === 'color') [['紅', '藍'], ['黃', '紅'], ['藍', '綠'], ['綠', '紫']].forEach(([w, k], i) => art.push(T('大字' + (i + 1), w, 130 + i * 425, 80 + d, 385, 400, 380, { color:COLORS[k], anim:'down', from:i * .16 })));
  else for (let i = 0; i < 3; i++) { let q; for (let k = 0; k < 20; k++) { q = D.make(rng(`${cfg.seed}/${ty}/cover${i}/${k}`), { w:510, h:380 }, cfg, false); if (!used.includes(q.answer)) break; } used.push(q.answer);
    for (const e of q.els) if (!e.ans) art.push({ ...e, id:`封面${i + 1}${e.id}`, x:e.x + 130 + i * 575, y:e.y + 90 + d, from:(e.from || 0) + i * .2 }); }
  return [...art,
    T('標題', cfg.title, 130, 520 + d, 1660, 190, 132, { color:'@ink', anim:'up', from:.8 }),
    T('玩法名稱', D.name, 130, 715 + d, 1660, 105, 74, { color:'@accent', anim:'up', from:1 }),
    T('副標題', cfg.sub, 130, 830 + d, 1660, 75, 46, { color:'@sub', bold:false, anim:'fade', from:1.2 }),
    T('單位', cfg.org, 130, 935, 1660, 75, 42, { color:'@sub', bold:false, anim:'fade', from:1.4 })];
}
function endEls(cfg){
  return [T('結尾標題', '今天辛苦了', 130, 210, 1660, 220, 160, { color:'@ink', anim:'pop' }),
    T('結尾提問', '哪一題最容易答錯？\n生活中有沒有「想停卻停不下來」的時候？', 160, 480, 1600, 260, 68, { color:'@accent', anim:'up', from:.5 }),
    T('結尾單位', cfg.org, 130, 860, 1660, 80, 42, { color:'@sub', bold:false, anim:'fade', from:.9 }),
    ...(MUSIC[cfg.music] ? [T('音樂出處', MUSIC[cfg.music][2] ? musicCredit(cfg.music) : `音樂：${MUSIC[cfg.music][1]}，Kevin MacLeod（incompetech.com），CC BY 4.0`, 130, 985, 1660, 50, 30, { color:'@sub', bold:false, anim:'fade', from:1.2, vid:true })] : [])];
}
function rulePage(ty, D, gen){
  const q = gen('demo', { w:760, h:520 }, false), els = [
    T('玩法名稱', D.name, 110, 60, 1700, 160, 116, { align:'left', color:'@ink', anim:'left' }),
    { id:'示範底', type:'rect', x:110, y:270, w:860, h:640, r:40, fill:'@soft', stroke:'@line', sw:4, anim:'fade' }];
  for (const e of q.els) if (!e.ans) els.push({ ...e, id:'示範' + e.id, x:e.x + 160, y:e.y + 330, from:(e.from || 0) + .5 });
  els.push(T('規則', D.rule.replace('，', '，\n'), 1040, 270, 770, 270, 72, { align:'left', color:'@ink', anim:'up', from:.9 }),
    T('錯誤示範', `✕　${q.wrong}`, 1040, 580, 770, 145, 82, { align:'left', pad:44, color:'#c21f26', fill:'@soft', stroke:'#e0262d', sw:5, r:26, anim:'right', from:2.4 }),
    T('正確示範', `○　${q.answer}`, 1040, 765, 770, 145, 82, { align:'left', pad:44, color:'#ffffff', fill:'@accent', r:26, anim:'right', from:3.8 }),
    T('提醒', '先一起試一題，慢慢來，答對比答快重要', 110, 950, 1700, 80, 44, { align:'left', color:'@sub', bold:false, anim:'fade', from:4.6 }));
  return { key:'rule/' + ty, kind:'rule', ty, name:D.name + '　規則', dur:8.5, els, note:`規則：${D.rule}\n常見的錯：${D.like}\n帶領提示：${D.tip}` };
}
/* 開場說明：一頁講完好處和玩法，小字跟著玩法變 */
function infoPages(ty){
  const st = TYPES[ty].steps, list = [['好處停', '停一下'], ['步驟忍', '動動腦'], ['步驟說', '再行動']];
  return [{ key:'intro/' + ty, kind:'info', name:'練什麼、怎麼玩', dur:9, note:`帶大家一起做一次：${st.join('、')}。延遲享樂和健康行動是把「先停一下」用在生活裡的提醒；這是動腦活動，不是診斷或治療，不要承諾療效。`, els:[
    T('標題', '訓練抑制功能', 110, 45, 1700, 150, 112, { color:'@ink', anim:'down' }),
    ...list.flatMap(([key, big], i) => { const x = 95 + i * 580, d = .4 + i * 1.3; return [
      P('插圖' + (i + 1), key, x + 15, 205, 540, 440, { anim:'pop', from:d }),
      T('步驟' + (i + 1), big, x, 655, 570, 125, 92, { color:'@accent', anim:'up', from:d + .2 }),
      T('玩法' + (i + 1), st[i], x, 785, 570, 80, 50, { color:'@ink', bold:false, anim:'up', from:d + .3 })]; }),
    T('好處', '幫助我們延遲享樂，展開健康行動', 110, 910, 1700, 115, 62, { fill:'@soft', color:'@ink', r:24, anim:'fade', from:4.4 })] }];
}

/* ---------- 繪圖 ---------- */
const mcv = document.createElement('canvas').getContext('2d');
const fnt = (s, b) => `${b === false ? 500 : 900} ${s}px ${FONT}`;
const cache = new Map();
/* 自動斷行並縮到放得下，PPT 也用同一個字級 */
function fitText(e){
  const k = [e.text, e.w, e.h, e.size, e.bold, e.pad].join('|'); if (cache.has(k)) return cache.get(k);
  const pad = e.pad ?? (e.fill ? 24 : 0), mw = e.w - pad * 2, out = { size:e.size, lines:[] }, LH = 1.25;
  for (let s = e.size; ; s *= .94) {
    mcv.font = fnt(s, e.bold); const L = []; let wide = false;
    for (const para of String(e.text).split('\n')) { let cur = '';
      for (const w of para.match(/[A-Za-z0-9.,'’–-]+|\s|[^\s]/gu) || ['']) {
        if (cur && mcv.measureText(cur + w).width > mw && !/^[，。、；：？！」）]$/.test(w)) { L.push(cur.trimEnd()); cur = w.trim(); } else cur += w;
        if (mcv.measureText(w).width > mw) wide = true; }
      L.push(cur); }
    if ((!wide && (L.length === 1 ? s * 1.0 : L.length * s * LH) <= e.h * 1.06) || s < 16) { out.size = s; out.lines = L; break; }
  }
  if (cache.size > 3000) cache.clear(); cache.set(k, out); return out;
}
const LIT = { '#e0262d':'#ff6a6a', '#1f5fd0':'#5ea2ff', '#1c9a4b':'#43cf7c', '#8439b5':'#c58bf2', '#c21f26':'#ff8585', '#f0761b':'#ff9147' };   // 黑板底用較亮的顏色
const col = (v, th) => { if (!v) return v; if (v[0] !== '@') return th === THEMES.board && LIT[v] || v; return v === '@accent' ? (th === THEMES.board ? '#8fa6ff' : ACCENT) : th[v.slice(1)]; };
const inkOn = (e, th) => th === THEMES.board && e.fill === '@accent' ? '#141a2e' : col(e.color || '@ink', th);
const ease = t => 1 - Math.pow(1 - t, 3), back = t => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
function rr(x, e){ x.beginPath(); x.roundRect(e.x, e.y, e.w, e.h, Math.min(e.r || 0, e.w / 2, e.h / 2)); }
function imgSize(i){ return [i.naturalWidth || i.width, i.naturalHeight || i.height]; }
function contain(e){ const i = IMG[e.key]; if (!i) return null; const [w, h] = imgSize(i), s = Math.min(e.w / w, e.h / h); return { i, x:e.x + (e.w - w * s) / 2, y:e.y + (e.h - h * s) / 2, w:w * s, h:h * s }; }

function drawEl(x, e, th, prog, frac){
  if (e.type === 'text') {
    if (e.fill || e.stroke) { rr(x, e); if (e.fill) { x.fillStyle = col(e.fill, th); x.fill(); } if (e.stroke) { x.lineWidth = e.sw; x.strokeStyle = col(e.stroke, th); x.stroke(); } }
    const f = fitText(e), pad = e.pad ?? (e.fill ? 24 : 0), lh = f.size * 1.25; x.font = fnt(f.size, e.bold); x.fillStyle = inkOn(e, th); x.textBaseline = 'alphabetic'; x.textAlign = e.align || 'center';
    const tx = e.align === 'left' ? e.x + pad : e.align === 'right' ? e.x + e.w - pad : e.x + e.w / 2, y0 = e.y + e.h / 2 - (f.lines.length - 1) * lh / 2 + f.size * .37;
    f.lines.forEach((l, i) => x.fillText(l, tx, y0 + i * lh));
  } else if (e.type === 'rect') { rr(x, e); if (e.fill) { x.fillStyle = col(e.fill, th); x.fill(); } if (e.stroke) { x.lineWidth = e.sw; x.strokeStyle = col(e.stroke, th); x.stroke(); }
  } else if (e.type === 'bar') { if (frac > 0) { rr(x, { ...e, w:Math.max(e.h, e.w * frac) }); x.fillStyle = frac < .25 ? '#e0262d' : col(e.fill, th); x.fill(); }
  } else if (e.type === 'img') { const c = contain(e); if (c) x.drawImage(c.i, c.x, c.y, c.w, c.h); else { x.strokeStyle = th.line; x.lineWidth = 4; x.strokeRect(e.x, e.y, e.w, e.h); } }
}
/* t＝這一頁經過的秒數；still＝不跑動畫（縮圖、編輯用），值為 'q' 或 'a' */
function drawPage(x, p, t, theme, still){
  const th = THEMES[theme]; x.fillStyle = th.bg; x.fillRect(0, 0, VW, VH);
  const inA = still ? still === 'a' : p.kind === 'q' && t >= p.think;
  for (const e of p.els) {
    if (e.when === 'a' && !inA || e.when === 'q' && inA) continue;
    if (still) { if (e.to != null && e.from > 0) continue; drawEl(x, e, th, 1, 1); continue; }
    const lt = (e.when === 'a' ? t - p.think : t) - (e.from || 0); if (lt < 0 || (e.to != null && t >= e.to)) continue;
    const an = e.anim || 'fade', d = an === 'none' ? 0 : .5, k = d ? Math.min(1, lt / d) : 1, z = ease(k); x.save();
    if (k < 1) { x.globalAlpha = Math.min(1, k * 2.2); const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
      if (an === 'pop') { const s = Math.max(.01, back(k)); x.translate(cx, cy); x.scale(s, s); x.translate(-cx, -cy); }
      else if (an === 'up') x.translate(0, (1 - z) * 90); else if (an === 'down') x.translate(0, (z - 1) * 140);
      else if (an === 'left') x.translate((z - 1) * 220, 0); else if (an === 'right') x.translate((1 - z) * 220, 0);
    } else if (e.idle) { const a = Math.min(1, lt - d), cx = e.x + e.w / 2, cy = e.y + e.h; x.translate(cx, cy + Math.sin(lt * 2.6) * 5 * a); x.rotate(Math.sin(lt * 1.9) * .018 * a); x.translate(-cx, -cy); }
    drawEl(x, e, th, k, p.kind === 'q' ? Math.max(0, 1 - t / p.think) : 1); x.restore();
  }
}
/* ---------- 音效：播放與 MP4 共用 ---------- */
function pageSounds(p){ const s = []; if (p.kind === 'q') { s.push([.05, 'pop']); if (p.beat) for (let i = 1; i * p.beat < p.think - .01; i++) s.push([i * p.beat, 'beat']); else for (let i = 3; i >= 1; i--) if (p.think - i > .6) s.push([p.think - i, 'tick']); s.push([p.think, 'ding']); } else s.push([.05, 'soft']); return s; }
/* ---------- 背景音樂（檔案在 music/，要用時才載入；其餘為 Kevin MacLeod，CC BY 4.0） ---------- */
/* 第三欄有值＝自行編曲演奏的老歌（曲：鄧雨賢，1944 年過世；不含歌詞、不用現成錄音） */
const MUSIC = { four:['四季紅', '四季紅', 1], moon:['月夜愁', '月夜愁', 1], wang:['望春風', '望春風', 1], rain:['雨夜花', '雨夜花', 1], funk:['活潑放克', 'Funkorama'], warm:['溫暖輕快', 'Wholesome'], chill:['輕鬆自在', 'Chill Wave'], care:['無憂無慮', 'Carefree'], riley:['快樂散步', 'Life of Riley'] };
const musicCredit = k => MUSIC[k][2] ? `音樂：〈${MUSIC[k][1]}〉，鄧雨賢作曲，自行重新編曲（純演奏，無歌詞）` : `Music: "${MUSIC[k][1]}" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ (edited to loop)`;
const bgmVol = c => c.mvol / 100 * .8;
async function bgmBuffer(ac, k){
  if (!window.BGM?.[k]) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = `music/${k}.js`; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('音樂沒有載入')); }; document.head.append(s); });
  const b = atob(BGM[k].split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return ac.decodeAudioData(u.buffer);
}
const duck = (g, v, at) => { g.setTargetAtTime(v * .35, at, .04); g.setTargetAtTime(v, at + .9, .25); };   // 公布答案時音樂先變小聲
function sfx(ac, out, kind, at){
  const note = (f, d, len, v, ty = 'sine') => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(0, at + d); g.gain.linearRampToValueAtTime(v, at + d + .008); g.gain.exponentialRampToValueAtTime(.0008, at + d + len); o.connect(g).connect(out); o.start(at + d); o.stop(at + d + len + .02); };
  ({ pop:() => { note(520, 0, .12, .16, 'triangle'); note(780, .05, .12, .12, 'triangle'); }, beat:() => { note(880, 0, .09, .22, 'triangle'); }, tick:() => note(1150, 0, .05, .13, 'triangle'), ding:() => { note(784, 0, .5, .18); note(1175, .1, .7, .18); }, soft:() => { note(392, 0, .5, .1); note(587, .08, .6, .08); } })[kind]();
}
