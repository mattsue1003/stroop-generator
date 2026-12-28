/* 頁面控制：設定、播放器、編輯器、下載 */
'use strict';
{
const $ = i => document.getElementById(i), mk = (t, o = {}, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e; };
const DOI = d => 'https://doi.org/' + d;
const FACTS = [
  ['抗干擾能力可以被測量', '失憶型輕度認知障礙者的抗干擾表現，平均比同齡者差，差距中等（g = −0.74）。', '臨床上會搭配其他測驗，由專業人員判讀。', 'Rabi 2020', '10.1007/s11065-020-09428-6'],
  ['長者慢，不等於抑制差', '統合分析發現，長者變慢多半可用整體速度變慢來解釋，不一定是抑制特別退化。', '帶法：給長者多一點時間。', 'Rey-Mermet 2018', '10.3758/s13423-017-1384-7'],
  ['練習會進步', '反覆練習數百次之後，長者和年輕人受到的干擾都會變小。', '帶法：同一種玩法多玩幾次。', 'Davidson 2003', '10.1076/anec.10.2.85.14463'],
  ['進步不一定會轉移', '102 位年輕成人的三週訓練研究中，Stroop 進步了，其他沒練的作業沒有跟著進步。', '帶法：換玩法，也連結生活情境。', 'Talanow 2018', '10.1016/j.actpsy.2018.04.016'],
  ['動腦加上動身體', '16 篇研究、832 人的分析顯示，合併訓練對抑制能力有小幅幫助，長者較明顯。', '帶法：用拍手、出拳、指方向作答。', 'Dhir 2021', '10.1016/j.neubiorev.2021.07.008'],
  ['和反覆跌倒有關聯', '追蹤 509 位社區長者三年，Stroop 較差與反覆跌倒有關。但納入平衡、用藥等因素後，就不再是獨立的預測因子。', '帶法：防跌仍要練平衡與肌力。', 'Chen 2012', '10.1093/geronb/gbs052'],
  ['不識字也能玩', '「看到太陽說晚上」用在 160 位 3 歲半到 7 歲的孩子，5 歲以下特別困難。', '帶法：幼兒和不識字的長者，選圖片玩法。', 'Gerstadt 1994', '10.1016/0010-0277(94)90068-x'],
  ['也用來研究情緒', '患者說出與自身困擾有關的字的顏色時，常常比較慢。', '帶法：避開會觸動學員的詞。', 'Williams 1996', '10.1037/0033-2909.120.1.3']];
const REFS = [
  ['Stroop JR. Studies of interference in serial verbal reactions. J Exp Psychol. 1935;18(6):643-662.', '10.1037/h0054651'],
  ['MacLeod CM. Half a century of research on the Stroop effect: an integrative review. Psychol Bull. 1991;109(2):163-203.', '10.1037/0033-2909.109.2.163'],
  ['Rabi R, et al. Inhibitory control deficits in individuals with amnestic mild cognitive impairment: a meta-analysis. Neuropsychol Rev. 2020;30(1):97-125.', '10.1007/s11065-020-09428-6'],
  ['Verhaeghen P, De Meersman L. Aging and the Stroop effect: a meta-analysis. Psychol Aging. 1998;13(1):120-126.', '10.1037//0882-7974.13.1.120'],
  ['Rey-Mermet A, Gade M. Inhibition in aging: what is preserved? What declines? A meta-analysis. Psychon Bull Rev. 2018;25(5):1695-1716.', '10.3758/s13423-017-1384-7'],
  ['Davidson DJ, Zacks RT, Williams CC. Stroop interference, practice, and aging. Aging Neuropsychol Cogn. 2003;10(2):85-98.', '10.1076/anec.10.2.85.14463'],
  ['Talanow T, Ettinger U. Effects of task repetition but no transfer of inhibitory control training in healthy adults. Acta Psychol. 2018;187:37-53.', '10.1016/j.actpsy.2018.04.016'],
  ['Dhir S, et al. The effects of combined physical and cognitive training on inhibitory control: a systematic review and meta-analysis. Neurosci Biobehav Rev. 2021;128:735-748.', '10.1016/j.neubiorev.2021.07.008'],
  ['Chen TY, Peronto CL, Edwards JD. Cognitive function as a prospective predictor of falls. J Gerontol B. 2012;67(6):720-728.', '10.1093/geronb/gbs052'],
  ['Gerstadt CL, Hong YJ, Diamond A. The relationship between cognition and action: performance of children 3½–7 years old on a Stroop-like day-night test. Cognition. 1994;53(2):129-153.', '10.1016/0010-0277(94)90068-x'],
  ['Williams JM, Mathews A, MacLeod C. The emotional Stroop task and psychopathology. Psychol Bull. 1996;120(1):3-24.', '10.1037/0033-2909.120.1.3'],
  ['Henik A, Tzelgov J. Is three greater than five: the relation between physical and semantic size in comparison tasks. Mem Cognit. 1982;10(4):389-395.', '10.3758/bf03202431'],
  ['Szűcs D, et al. Real-time tracking of motor response activation and response competition in a Stroop task in young children. J Cogn Neurosci. 2009;21(11):2195-2206.', '10.1162/jocn.2009.21220']];
for (const i of document.querySelectorAll('img[data-art]')) i.src = window.ART[i.dataset.art];
$('facts').append(...FACTS.map(([h, t, d, s, doi]) => mk('div', {}, mk('h3', { textContent:h }), mk('p', { textContent:t }), mk('p', { className:'do', textContent:d }), mk('a', { href:DOI(doi), target:'_blank', rel:'noopener', textContent:s }))));
$('refs').append(...REFS.map(([t, d]) => mk('li', {}, t + ' ', mk('a', { href:DOI(d), target:'_blank', rel:'noopener', textContent:d }))));

/* ---------- 狀態 ---------- */
const DEF = { types:['color'], sec:5, ans:3, count:10, grid:1, same:.2, who:'all', teams:['A 隊', 'B 隊'], names:[], title:'忍住！別說錯', sub:'Stroop 抑制功能動腦遊戲', org:'', theme:'white', colors:['紅', '黃', '藍', '綠'], cover:true, info:true, rules:true, end:true, sound:true, music:'funk', mvol:60, pptAuto:true, vh:1080, manual:false, pics:[], imgs:{}, edits:{}, seed:'s1' };
const PRE = {
  '失智友善・幼兒':{ sec:8, ans:4, grid:1, same:.5, count:10 },
  '樂齡團體':{ sec:5, ans:3, grid:1, same:.2, count:10 },
  '節拍接龍':{ sec:1.5, ans:3, grid:8, same:.2, count:10 },
  '高手挑戰':{ sec:2.5, ans:2, grid:1, same:0, count:10 } };
const KEY = 'stroop-lesson-v1';
let C = structuredClone(DEF); try { Object.assign(C, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (_) {}
if (C.music !== 'off' && !MUSIC[C.music]) C.music = DEF.music; C.manual = false;   // 每次打開都是時間到自動公布答案；「我按才揭曉」只在這次有效
C.types = C.types.filter(t => TYPES[t]); if (!C.types.length) C.types = [...DEF.types];
if (C.types.length > 1) { C.types = [C.types[0]]; C.count = Math.max(C.count, 10); }   // 舊版可以複選，現在一次一種
let saveT, warned = false; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch (_) { if (!warned) { warned = true; toast('圖片太多，重新整理後可能不會保留，請先下載'); } } }, 300); };
const toast = m => { const t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 4200); };
const mmss = s => { s = Math.round(s); return `${Math.floor(s / 60)} 分 ${String(s % 60).padStart(2, '0')} 秒`; };

let deck = [], cur = 0, t = 0, playing = false, last = 0, editing = false, phase = 'q', selId = null, busy = false, hold = false;
const cx = $('cv').getContext('2d');

function rebuild(keep = true){
  const key = keep && deck[cur] ? deck[cur].key : null; deck = buildDeck(C);
  const i = key ? deck.findIndex(p => p.key === key) : 0; cur = i >= 0 ? i : Math.min(cur, deck.length - 1); if (!keep) t = 0;
  $('total').textContent = `共 ${deck.length} 頁，影片約 ${mmss(deck.reduce((a, p) => a + p.dur, 0))}`;
  film(); paint(); save();
}
/* ---------- 設定欄 ---------- */
function syncUI(){
  for (const k of ['sec', 'ans', 'count', 'title', 'sub', 'org']) $(k).value = C[k];
  for (const k of ['cover', 'info', 'rules', 'end', 'sound', 'pptAuto', 'manual']) $(k).checked = C[k];
  for (const k of ['grid', 'same', 'who', 'vh']) for (const b of $(k).children) b.setAttribute('aria-pressed', String(b.dataset.v === String(C[k])));
  $('secO').textContent = `${C.sec} 秒`; $('ansO').textContent = `${C.ans} 秒`; $('countO').textContent = `${C.count} 頁`;
  $('sameHint').textContent = { 0.5:'一半的題目沒有衝突，先建立信心。', 0.2:'少數題目沒有衝突，讓大家不能只靠猜。', 0:'每一題都有衝突，最需要忍住。' }[C.same];
  $('teams').value = C.teams.join('、'); $('names').value = C.names.join('、'); $('teamsL').hidden = C.who !== 'teams'; $('namesL').hidden = C.who !== 'names';
  for (const b of $('theme').children) b.setAttribute('aria-pressed', String(b.dataset.v === C.theme));
  for (const b of $('colors').children) b.setAttribute('aria-pressed', String(C.colors.includes(b.dataset.v)));
  for (const b of $('types').children) b.setAttribute('aria-pressed', String(C.types.includes(b.dataset.v)));
  $('tyCount').textContent = `一次玩一種，現在選的是「${TYPES[C.types[0]].name}」`; $('colorSet').hidden = !['color', 'switch'].includes(C.types[0]); score(); pics();
  const on = !!MUSIC[C.music]; for (const b of $('music').children) b.setAttribute('aria-pressed', String(b.dataset.v === C.music)); $('mvol').value = C.mvol; $('mvolO').textContent = C.mvol + '%'; $('mvolL').hidden = $('creditP').hidden = !on; $('mus').checked = on; if (on) $('credit').textContent = musicCredit(C.music);
}
const set = (o, keep = true) => { Object.assign(C, o); syncUI(); rebuild(keep); };
for (const k of ['sec', 'ans', 'count']) $(k).oninput = e => set({ [k]:+e.target.value });
for (const k of ['title', 'sub', 'org']) $(k).oninput = e => { C[k] = e.target.value; const E = C.edits[k === 'org' ? 'end' : 'cover']; rebuild(); fonts(); };
for (const k of ['cover', 'info', 'rules', 'end', 'sound', 'pptAuto', 'manual']) $(k).onchange = e => set({ [k]:e.target.checked });
for (const k of ['grid', 'same', 'who', 'vh']) $(k).onclick = e => { const v = e.target.dataset.v; if (!v) return; const o = { [k]:k === 'who' ? v : +v }; if (k === 'grid') { if (+v > 1 && C.sec > 3) o.sec = 2.5; if (+v === 1 && C.sec < 3) o.sec = 5; } set(o); };
const split = v => v.split(/[、,，\n]+/).map(s => s.trim()).filter(Boolean);
$('teams').onchange = e => { set({ teams:split(e.target.value).slice(0, 4) }); if (!C.teams.length) set({ teams:[...DEF.teams] }); fonts(); };
$('names').onchange = e => { set({ names:split(e.target.value).slice(0, 60) }); fonts(); };
$('theme').append(...Object.entries(THEMES).map(([k, v]) => { const b = mk('button', { type:'button', textContent:v.name, onclick:() => set({ theme:k }) }); b.dataset.v = k; b.style.background = v.bg; b.style.color = v.ink; return b; }));
$('colors').append(...Object.entries(COLORS).map(([k, v]) => { const b = mk('button', { type:'button', textContent:k, onclick:() => { const on = C.colors.includes(k); if (on && C.colors.length <= 3) return toast('至少要留 3 種顏色'); set({ colors:Object.keys(COLORS).filter(c => c === k ? !on : C.colors.includes(c)) }); } }); b.dataset.v = k; b.style.background = v; return b; }));
$('presets').append(...Object.entries(PRE).map(([n, o]) => mk('button', { type:'button', className:'btn', textContent:n, onclick:() => { stop(); set(structuredClone(o), false); toast(`已套用「${n}」`); } })));
$('shuffle').onclick = () => { stop(); C.seed = 's' + Date.now().toString(36); set({}, false); toast('題目換好了'); };

/* 玩法卡：每張都是真的小動畫 */
const tiles = Object.entries(TYPES).map(([k, D]) => { const c = mk('canvas', { width:480, height:330 }), b = mk('button', { type:'button', onclick:() => { if (C.types[0] === k) return; stop(); set({ types:[k] }, false); } }, c, mk('div', {}, mk('b', { textContent:D.name }), mk('small', { textContent:D.cue }))); b.dataset.v = k; $('types').append(b); return { k, c, n:0, at:-1, vis:true }; });
const tileIO = new IntersectionObserver(es => es.forEach(e => { tiles.find(x => x.c === e.target).vis = e.isIntersecting; })); tiles.forEach(x => tileIO.observe(x.c));
/* ---------- 背景音樂 ---------- */
let bg = null, bgLoad = null, trial = 0;   // bg＝目前接上喇叭的那首
const actx = () => { ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); return ac; };
function bgm(){
  const k = MUSIC[C.music] ? C.music : null, want = !!k && (playing && !busy || trial > performance.now());
  if (bg && bg.k !== k) { const o = bg; bg = null; o.g.gain.setTargetAtTime(0, ac.currentTime, .08); o.s.stop(ac.currentTime + .5); }
  if (want && !bg && bgLoad !== k) { bgLoad = k; bgmBuffer(actx(), k).then(b => { if (C.music !== k) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(ac.destination); s.start(); bg = { k, s, g, v:-1 }; }).catch(() => toast('音樂沒有載入，請檢查網路')).finally(() => { if (bgLoad === k) bgLoad = null; }); }
  if (bg) { const v = want ? bgmVol(C) : 0; if (v !== bg.v) { bg.v = v; bg.g.gain.cancelScheduledValues(ac.currentTime); bg.g.gain.setTargetAtTime(v, ac.currentTime, want ? .15 : .1); } }
}
const pickMusic = k => { set({ music:k }); trial = k === 'off' || playing ? 0 : performance.now() + 8000; if (trial) actx(); };
$('music').append(...[...Object.entries(MUSIC).map(([k, [n]]) => [k, n]), ['off', '不要音樂']].map(([k, n]) => { const b = mk('button', { type:'button', textContent:n, onclick:() => pickMusic(k) }); b.dataset.v = k; return b; }));
$('mvol').oninput = e => set({ mvol:+e.target.value }); let lastM = MUSIC[C.music] ? C.music : 'funk'; $('mus').onchange = e => { if (!e.target.checked) lastM = C.music; set({ music:e.target.checked ? lastM : 'off' }); };
$('copyC').onclick = async () => { try { await navigator.clipboard.writeText($('credit').textContent); toast('已複製，貼到 YouTube 說明欄就可以'); } catch (_) { const r = document.createRange(); r.selectNodeContents($('credit')); getSelection().removeAllRanges(); getSelection().addRange(r); toast('已選取這行字，請按複製'); } };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
function tileDraw(o, now, i){
  const cyc = 3.2, lt = now / 1000 + i * .31, n = calm ? 0 : Math.floor(lt / cyc), tt = calm ? 2 : lt % cyc; if (!calm && tt > .9 && o.at === n) return; if (calm && o.at === 0) return; if (tt > .9) o.at = n;
  if (o.n !== n || !o.p) { o.n = n; const q = TYPES[o.k].make(rng(`tile${o.k}${n}`), { w:1200, h:800 }, { colors:DEF.colors, pics:[] }, false); o.p = { kind:'x', els:q.els.filter(e => !e.ans).map(e => ({ ...e, x:e.x + 360, y:e.y + 140, idle:0 })) }; }
  const x = o.c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); const s = 480 / 1560; x.setTransform(s, 0, 0, s, -180 * s, -4 * s); drawPage(x, o.p, tt, 'white');
}
/* ---------- 播放器 ---------- */
let ac = null; const beep = k => { if (k === 'ding' && bg?.v > 0) duck(bg.g.gain, bg.v, ac.currentTime + .01); if (!C.sound) return; try { ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); sfx(ac, ac.destination, k, ac.currentTime + .01); } catch (_) {} };
function paint(){ const p = deck[cur]; if (!p) return; const still = editing ? phase : !playing && t === 0 ? 'q' : null; drawPage(cx, p, t, C.theme, still);
  $('pos').textContent = `${cur + 1} / ${deck.length}`; $('play').textContent = playing ? (hold ? (p.kind === 'q' && t < p.think ? '揭曉答案' : '繼續') : '暫停') : '播放'; selBox(); }
function goto(i, keepPlay){ closeInl(); cur = Math.max(0, Math.min(deck.length - 1, i)); t = 0; hold = false; selId = null; phase = 'q'; if (!keepPlay) playing = false; if (editing) panel(); mark(); paint(); }
function stop(){ playing = false; hold = false; paint(); }
function toggle(){ if (editing) $('edit').click(); if (!playing) { if (cur === deck.length - 1 && t >= deck[cur].dur - .05) goto(0); playing = true; hold = false; last = performance.now(); if (t === 0) beep('soft'); }
  else if (hold) advance(); else playing = false; paint(); }
function advance(){ const p = deck[cur]; hold = false; if (p.kind === 'q' && t < p.think) { t = p.think; beep('ding'); } else if (cur < deck.length - 1) goto(cur + 1, true); else { playing = false; } paint(); }
function step(now){
  requestAnimationFrame(step); bgm(); tiles.forEach((o, i) => o.vis && tileDraw(o, now, i));
  if (!playing || busy) { last = now; return; }
  const p = deck[cur], dt = Math.min(.1, (now - last) / 1000), a = t; last = now;
  if (hold) return; t += dt; for (const [s, k] of pageSounds(p)) if (s > a && s <= t && !(C.manual && k === 'ding')) beep(k);
  if (C.manual) { if (p.kind === 'q' && a < p.think && t >= p.think) { t = p.think - .001; hold = true; } else if (t >= p.dur) { t = p.dur - .001; hold = true; } }
  else if (t >= p.dur) { if (cur < deck.length - 1) goto(cur + 1, true); else { t = p.dur; playing = false; } }
  paint();
}
$('play').onclick = toggle; $('prev').onclick = () => goto(cur - 1, playing); $('next').onclick = () => { if (playing && deck[cur].kind === 'q' && t < deck[cur].think) { hold = true; advance(); } else goto(cur + 1, playing); };
$('stage').onclick = e => { if (!editing) toggle(); };
const pl = $('player'), isMax = () => pl.classList.contains('max');
$('full').onclick = async () => { if (isMax()) { pl.classList.remove('max'); if (document.fullscreenElement) document.exitFullscreen(); } else { pl.classList.add('max'); try { await pl.requestFullscreen(); } catch (_) {} } $('full').textContent = isMax() ? '離開全螢幕' : '全螢幕'; };
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) { pl.classList.remove('max'); $('full').textContent = '全螢幕'; } });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'checkbox') return;
  if (editing && selId && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); return remove(selId); }
  if (e.key === 'Escape' && isMax()) { pl.classList.remove('max'); $('full').textContent = '全螢幕'; }
  if (e.target.tagName === 'BUTTON' && e.key === ' ' && !isMax()) return;
  if (e.key === ' ') { e.preventDefault(); toggle(); } else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); $('next').click(); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); $('prev').click(); } });
const pts = {}; function score(){ $('score').replaceChildren(...(C.who === 'teams' ? C.teams : []).map(n => mk('button', { type:'button', title:'按一下加 1 分，按右鍵扣 1 分', onclick:() => { pts[n] = (pts[n] || 0) + 1; score(); }, oncontextmenu:e => { e.preventDefault(); pts[n] = Math.max(0, (pts[n] || 0) - 1); score(); } }, n, mk('b', { textContent:pts[n] || 0 })))); }

/* 縮圖列 */
const filmIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) thumb(e.target); }), { rootMargin:'200px' });
function thumb(c){ const p = deck[+c.dataset.i]; if (!p) return; const x = c.getContext('2d'); x.setTransform(320 / VW, 0, 0, 320 / VW, 0, 0); drawPage(x, p, 0, C.theme, 'q'); filmIO.unobserve(c); }
function film(){ const f = $('film'); while (f.children.length > deck.length) f.lastChild.remove();
  deck.forEach((p, i) => { let b = f.children[i]; if (!b) { const c = mk('canvas', { width:320, height:180 }); c.dataset.i = i; b = mk('button', { type:'button', onclick:() => goto(i) }, c, mk('span')); f.append(b); } b.lastChild.textContent = `${i + 1}　${p.name}`; filmIO.unobserve(b.firstChild); filmIO.observe(b.firstChild); }); mark(false); }
function mark(scroll = true){ [...$('film').children].forEach((b, i) => { const on = i === cur; b.setAttribute('aria-current', String(on)); if (on && scroll) { const f = $('film'); f.scrollLeft = b.offsetLeft - f.offsetLeft - f.clientWidth / 2 + 82; } }); }

/* ---------- 編輯器 ---------- */
const hist = []; const snap = () => { hist.push(JSON.stringify(C.edits)); if (hist.length > 60) hist.shift(); };
const EB = () => { const k = deck[cur].key; return C.edits[k] ||= { set:{}, del:[], add:[] }; };
const sel = () => deck[cur]?.els.find(e => e.id === selId);
function put(o){ const E = EB(), a = E.add.find(e => e.id === selId); if (a) Object.assign(a, o); else E.set[selId] = { ...E.set[selId], ...o }; rebuild(); }
$('undo').onclick = () => { closeInl(); if (!hist.length) return toast('沒有可以復原的編輯'); C.edits = JSON.parse(hist.pop()); selId = null; rebuild(); if (editing) panel(); };
$('edit').onclick = () => { closeInl(); editing = !editing; playing = false; hold = false; selId = null; phase = 'q'; t = 0; $('edit').setAttribute('aria-pressed', String(editing)); $('edit').textContent = editing ? '完成編輯' : '編輯這一頁'; $('editor').hidden = !editing; if (editing) panel(); paint(); };
const shown = a => (!a.when || a.when === phase) && a.to == null;
const geo = () => { const c = $('cv').getBoundingClientRect(), o = $('stage').getBoundingClientRect(); return { k:c.width / VW, l:c.left - o.left, t:c.top - o.top, W:o.width, H:o.height }; };
const place = (n, e, g) => Object.assign(n.style, { left:g.l + e.x * g.k + 'px', top:g.t + e.y * g.k + 'px', width:e.w * g.k + 'px', height:e.h * g.k + 'px' });
function selBox(){ const s = $('sel'), e = editing && sel(), g = geo(); s.hidden = !e; if (e) place(s, e, g); boxes(g); if (inl) inlFit(); }
/* 編輯時每個方塊都有虛線框，右上角有叉叉；太小的方塊等滑鼠移過去或點選後才出現叉叉，免得擠成一團 */
let hov = null;
function boxes(g = geo()){
  const L = $('boxes'); L.hidden = !editing; if (!editing) return L.replaceChildren();
  const sig = JSON.stringify([g, cur, phase, deck[cur].els.filter(shown).map(e => [e.id, e.x, e.y, e.w, e.h])]); if (sig === L.sig && L.firstChild) return hot(); L.sig = sig;   // 位置沒變就不重畫，叉叉才不會按到一半消失
  const used = [], out = [];
  for (const e of deck[cur].els.filter(shown)) {
    const f = mk('div', { className:'bx' }), small = e.w * g.k < 56 || e.h * g.k < 34, b = mk('button', { type:'button', className:'x' + (small ? ' small' : ''), title:'移除', onmousedown:v => v.preventDefault(), onclick:v => { v.stopPropagation(); remove(e.id); } });
    b.dataset.id = e.id; b.setAttribute('aria-label', '移除' + (e.type === 'text' ? '文字「' + e.text + '」' : e.type === 'img' ? '圖片' : '色塊')); place(f, e, g);
    let x = Math.max(0, Math.min(g.W - 32, g.l + (e.x + e.w) * g.k - 16)), y = Math.max(0, Math.min(g.H - 32, g.t + e.y * g.k - 16));
    if (!small) { while (x > 34 && used.some(u => Math.abs(u[0] - x) < 32 && Math.abs(u[1] - y) < 32)) x -= 34; used.push([x, y]); }
    b.style.left = x + 'px'; b.style.top = y + 'px'; out.push(f, b);
  }
  L.replaceChildren(...out); hot();
}
const hot = () => { for (const b of $('boxes').querySelectorAll('.x')) b.classList.toggle('on', b.dataset.id === selId || b.dataset.id === hov); };
function remove(id){ closeInl(); snap(); const E = EB(), n = E.add.findIndex(a => a.id === id); if (n >= 0) E.add.splice(n, 1); else E.del.push(id); selId = hov = null; rebuild(); panel(); toast('已移除，按「復原編輯」可以救回來'); }
/* 點文字方塊，直接在畫面上打字 */
let inl = null;
function openInl(){
  const e = sel(); if (!e || e.type !== 'text' || inl) return; snap();
  const ta = mk('textarea', { value:e.text, spellcheck:false, rows:1 }); ta.setAttribute('aria-label', '修改文字');
  inl = { ta, was:e.text, id:e.id, box:mk('div', { id:'inl' }, ta) };
  ta.oninput = () => { put({ text:ta.value }); const p = $('edText'); if (p) p.value = ta.value; clearTimeout(ta.f); ta.f = setTimeout(() => { fonts(); }, 300); };
  ta.onkeydown = v => { if (v.key === 'Escape' && !v.isComposing) { v.stopPropagation(); ta.blur(); } };
  ta.onblur = () => closeInl(); $('stage').append(inl.box); inlFit(); ta.focus(); ta.select();
}
function inlFit(){
  const e = sel(); if (!e) return; const g = geo(), th = THEMES[C.theme], f = fitText(e), pad = (e.pad ?? (e.fill ? 24 : 0)) * g.k; place(inl.box, e, g);
  Object.assign(inl.box.style, { background:e.fill ? col(e.fill, th) : th.bg, padding:`0 ${pad}px` });
  Object.assign(inl.ta.style, { font:fnt(f.size * g.k, e.bold), lineHeight:1.25, color:inkOn(e, th), textAlign:e.align || 'center', height:'0' }); inl.ta.style.height = inl.ta.scrollHeight + 'px';
}
function closeInl(){ if (!inl) return; const { box, ta, was, id } = inl; inl = null; box.remove(); if (ta.value === was) hist.pop(); else if (!ta.value.trim()) { C.edits = JSON.parse(hist.pop()); remove(id); } }
new ResizeObserver(selBox).observe($('cv'));
const ptr = e => { const c = $('cv').getBoundingClientRect(); return [(e.clientX - c.left) / c.width * VW, (e.clientY - c.top) / c.height * VH]; };
let drag = null;
$('stage').addEventListener('pointerdown', e => { if (!editing || e.target.closest('.x, #inl')) return; closeInl(); const [x, y] = ptr(e), s = e.target.closest('#sel');
  if (!s) { const hit = [...deck[cur].els].reverse().filter(a => shown(a) && x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h), next = hit.find(a => a.type !== 'rect') || hit[0]; selId = next ? next.id : null; panel(); paint(); if (!next) return; }
  const a = sel(); snap(); drag = { x, y, a:{ x:a.x, y:a.y, w:a.w, h:a.h, size:a.size }, rs:e.target.tagName === 'I', id:e.pointerId, moved:false }; $('stage').setPointerCapture(e.pointerId); });
$('stage').addEventListener('pointermove', e => { if (!editing || drag) return; const [x, y] = ptr(e), m = 16 / geo().k, hit = [...deck[cur].els].reverse().filter(a => shown(a) && x >= a.x - m && x <= a.x + a.w + m && y >= a.y - m && y <= a.y + a.h + m), id = e.target.closest('.x')?.dataset.id || (hit.find(a => a.type !== 'rect') || hit[0])?.id || null; if (id !== hov) { hov = id; hot(); } });
$('stage').addEventListener('pointermove', e => { if (!drag) return; const [x, y] = ptr(e), dx = x - drag.x, dy = y - drag.y, a = drag.a; if (!drag.moved && Math.hypot(dx, dy) < 8) return; drag.moved = true;
  if (drag.rs) { const w = Math.max(40, a.w + dx), k = w / a.w; put({ w:Math.round(w), h:Math.round(Math.max(24, sel().type === 'img' ? a.h * k : a.h + dy)), ...(a.size && dy > 0 ? { size:Math.round(a.size * Math.max(1, Math.min(k, (a.h + dy) / a.h))) } : {}) }); } else put({ x:Math.round(a.x + dx), y:Math.round(a.y + dy) }); });
for (const ev of ['pointerup', 'pointercancel']) $('stage').addEventListener(ev, () => { const d = drag; drag = null; if (d && !d.moved) { hist.pop(); if (ev === 'pointerup' && !d.rs) openInl(); } });
function shrink(file, max = 900){ return new Promise((ok, no) => { const r = new FileReader(); r.onerror = no; r.onload = async () => { try { const i = await loadImg(r.result), s = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = mk('canvas', { width:Math.max(1, Math.round(i.naturalWidth * s)), height:Math.max(1, Math.round(i.naturalHeight * s)) }); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL(/png|webp|svg|gif/.test(file.type) ? 'image/png' : 'image/jpeg', .86)); } catch (e) { no(e); } }; r.readAsDataURL(file); }); }
async function addImg(file){ const u = await shrink(file), k = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); C.imgs[k] = u; IMG[k] = await loadImg(u); return k; }
const fileBtn = (txt, fn) => { const i = mk('input', { type:'file', accept:'image/*', onchange:async () => { const f = i.files[0]; if (!f) return; try { await fn(await addImg(f)); } catch (_) { toast('這個圖片檔讀不到，請改用 JPG 或 PNG'); } i.value = ''; } }); i.setAttribute('aria-label', txt); return mk('label', { className:'btn file' }, txt, i); };
function panel(){
  const p = deck[cur], e = sel(), box = $('editor'), kids = [];
  const top = mk('div', { className:'tools' });
  if (p.kind === 'q') { const seg = mk('div', { className:'seg' }, ...[['q', '題目'], ['a', '答案']].map(([v, n]) => { const b = mk('button', { type:'button', textContent:n, onclick:() => { phase = v; selId = null; panel(); paint(); } }); b.setAttribute('aria-pressed', String(phase === v)); return b; })); top.append(seg); }
  const addEl2 = o => { snap(); const id = (o.type === 'img' ? '加圖' : '加字') + Date.now().toString(36); EB().add.push({ id, ...o, ...(p.kind === 'q' && phase === 'a' ? { when:'a' } : {}) }); selId = id; rebuild(); panel(); };
  top.append(mk('button', { type:'button', className:'btn', textContent:'加文字', onclick:() => addEl2({ type:'text', text:'輸入文字', x:660, y:460, w:600, h:140, size:80, color:'@ink', anim:'pop' }) }), fileBtn('加圖片', k => addEl2({ type:'img', key:k, x:710, y:300, w:500, h:460, anim:'pop' })),
    mk('button', { type:'button', className:'btn', textContent:'這一頁還原', onclick:() => { snap(); delete C.edits[p.key]; selId = null; rebuild(); panel(); } })); kids.push(top);
  if (!e) kids.push(mk('p', { textContent:'點文字可以直接打字修改，點右上角的叉叉可以移除。拖曳可以移動，拉橘色圓點可以放大縮小。' }));
  else {
    const tools = mk('div', { className:'tools' });
    if (e.type === 'text') {
      const ta = mk('textarea', { id:'edText', rows:2, value:e.text, onfocus:() => snap(), oninput:() => { put({ text:ta.value }); clearTimeout(ta.f); ta.f = setTimeout(fonts, 300); } }); kids.push(mk('label', {}, '文字內容', ta));
      const r = mk('input', { type:'range', min:20, max:600, value:e.size, onpointerdown:() => snap(), oninput:() => put({ size:+r.value }) }); tools.append(mk('label', { className:'sz' }, '字級', r));
      tools.append(mk('div', { className:'dots' }, ...['#1c1d26', '#ffffff', ...Object.values(COLORS)].map(c => { const b = mk('button', { type:'button', onclick:() => { snap(); put({ color:c }); } }); b.setAttribute('aria-label', '文字顏色 ' + c); b.style.background = c; return b; })));
    }
    if (e.type === 'img') tools.append(fileBtn('換成我的圖片', k => { snap(); put({ key:k }); }));
    tools.append(mk('button', { type:'button', className:'btn', textContent:'刪除', onclick:() => remove(selId) }));
    kids.push(tools);
  }
  box.replaceChildren(...kids);
}
/* 自己的圖片 */
function pics(){ if ($('pics').contains(document.activeElement)) return; $('pics').replaceChildren(...C.pics.map((p, i) => { const n = mk('input', { value:p.name, ariaLabel:'圖片名稱', autocomplete:'off', oninput:() => { C.pics[i].name = n.value.trim() || '圖片' + (i + 1); rebuild(); }, onchange:fonts }); return mk('div', {}, mk('img', { src:C.imgs[p.key], alt:p.name }), n, mk('button', { type:'button', textContent:'移除', onclick:() => { C.pics.splice(i, 1); set({}); } })); })); }
$('picF').onchange = async e => { for (const f of [...e.target.files].slice(0, 30)) try { C.pics.push({ key:await addImg(f), name:f.name.replace(/\.[^.]+$/, '').slice(0, 8) }); } catch (_) { toast(`「${f.name}」讀不到，請改用 JPG 或 PNG`); } e.target.value = ''; if (C.pics.length && C.types[0] !== 'picword') { C.types = ['picword']; toast('已切換到「圖和字不一樣」，會用您的圖出題'); } set({}); fonts(); };

/* ---------- 下載 ---------- */
async function saveFile(blob, name){
  const embedded = window.claude && window.claude.use; if (embedded) { const d = await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(r, 8000, null))]);
    if (d) { try { await d.save({ filename:name, data:blob }); return true; } catch (e) { if (e.code === 'declined') { toast('已取消儲存'); return false; } throw new Error('這個預覽頁無法存檔（' + e.code + '）'); } } }
  const u = URL.createObjectURL(blob); mk('a', { href:u, download:name }).click(); setTimeout(() => URL.revokeObjectURL(u), 60000); return true;
}
let ctl = null; const prog = (v, m) => { $('prog').querySelector('i').style.width = v * 100 + '%'; $('prog').querySelector('span').textContent = m; };
async function run(kind){
  if (busy) return; stop(); busy = true; ctl = { cancel:false }; $('dlP').disabled = $('dlV').disabled = true; $('prog').hidden = false; $('cancel').hidden = kind === 'ppt'; prog(0, '準備中');
  try { await fonts(); const cfg = structuredClone(C), d = buildDeck(cfg), blob = kind === 'ppt' ? await makePPTX(d, cfg, prog) : await makeMP4(d, cfg, prog, ctl);
    prog(1, '完成，正在存檔'); const nm = (C.title.replace(/[\\/:*?"<>|\n]/g, '') || 'Stroop') + '_' + TYPES[C.types[0]].name; if (await saveFile(blob, nm + (kind === 'ppt' ? '.pptx' : '.mp4'))) toast(`${kind === 'ppt' ? 'PPT' : 'MP4'} 做好了，${(blob.size / 1048576).toFixed(1)} MB${blob.noAudio ? '。這個瀏覽器不能加入音效，影片沒有聲音' : ''}`); return blob; }
  catch (e) { console.error(e); toast(e.message === 'cancel' ? '已取消製作' : '沒有做成：' + e.message); }
  finally { busy = false; $('dlP').disabled = $('dlV').disabled = false; $('prog').hidden = true; }
}
$('dlP').onclick = () => run('ppt'); $('dlV').onclick = () => run('mp4'); $('cancel').onclick = () => { if (ctl) ctl.cancel = true; };

/* ---------- 啟動 ---------- */
/* 中文網頁字型是分段載入的，畫到畫布前要先把用到的字載好 */
async function fonts(){ const s = new Set('0123456789秒題個隊✕○（）/ABCD'); for (const p of buildDeck(C)) for (const e of p.els) if (e.text) for (const c of e.text) s.add(c); for (const D of Object.values(TYPES)) for (const c of D.cue + D.name) s.add(c); for (const c of '紅黃藍綠紫橘開心難過生氣驚訝' + Object.keys(ART).join('')) s.add(c); const a = [...s].join('');
  try { await Promise.race([Promise.all([document.fonts.load(`900 80px "Noto Sans TC"`, a), document.fonts.load(`500 40px "Noto Sans TC"`, a)]), new Promise(r => setTimeout(r, 6000))]); } catch (_) {} cache.clear(); tiles.forEach(o => { o.at = -1; o.p = null; }); film(); paint(); }
(async () => {
  syncUI();
  try { await loadAssets(); } catch (e) { toast('有插圖沒有載入，請重新整理'); }
  for (const [k, u] of Object.entries(C.imgs)) try { IMG[k] = await loadImg(u); } catch (_) { delete C.imgs[k]; }
  C.pics = C.pics.filter(p => IMG[p.key]); rebuild(false); syncUI(); await fonts();
  const q = deck.findIndex(p => p.kind === 'q'); requestAnimationFrame(step); if (q > 0 && !location.hash.includes('cover')) { cur = 0; paint(); } mark(false);
  window.STROOP = { get deck(){ return deck; }, C, run, goto, buildDeck, set, makePPTX, makeMP4 };
})();
}
