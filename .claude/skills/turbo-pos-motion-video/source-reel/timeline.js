// Turbo POS kinetic-type promo, 9:16. Everything is a pure function of time: seek(t).
const T = 31.16, BEAT = 0.5;
const PUR = '#7E57C2', PUR_D = '#3E2479', INK = '#14121C', LIGHT = '#F2F1F6', DARK = '#0E1020', SOFT = '#9C9DB2';
const FA = 'Inter,Plex,sans-serif';

// ---------- math ----------
function S(t, w = 18, z = 0.86) {
  if (t <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z / Math.sqrt(1 - z * z)) * Math.sin(wd * t));
}
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const eio = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eout = x => 1 - Math.pow(1 - x, 3);
const lerp = (a, b, k) => a + (b - a) * k;
function steps(t, v0, keys, w = 18, z = 0.86) { let v = v0, p = v0; for (const [tt, vv] of keys) { v += (vv - p) * S(t - tt, w, z); p = vv; } return v; }
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((x, i) => Math.round(x + (B[i] - x) * k)).join(',')})`; };

// ---------- text ----------
const cx = document.createElement('canvas').getContext('2d');
const mw = (s, size, w = 700) => { cx.font = `${w} ${size}px ${FA}`; return cx.measureText(s).width; };
// in: reveal progress; out: hide progress. Returns {op, blur, dy, sc}
function vis(t, tin, tout = 1e9, o = {}) {
  const p = S(t - tin, o.w || 16, 0.9), a = lin(t, tin, tin + 0.16);
  const q = eio(lin(t, tout, tout + (o.od || 0.22)));
  return { op: a * (1 - q), blur: (1 - p) * (o.b || 16) + q * 16, dy: (1 - p) * (o.dy ?? 46) - q * (o.qy ?? 40), sc: 1 };
}
// right-anchored text (RTL); x = distance from right edge
function tr(s, x, y, size, color, v, w = 700, extra = '') {
  if (v.op <= 0.001) return '';
  return `<div class="a" dir="rtl" style="right:${x}px;top:${y}px;font:${w} ${size}px/1.3 ${FA};color:${color};opacity:${v.op};filter:blur(${v.blur.toFixed(2)}px);transform:translateY(${v.dy}px) scale(${v.sc});transform-origin:100% 50%;${extra}">${s}</div>`;
}
function tl(s, x, y, size, color, v, w = 700, extra = '') {
  if (v.op <= 0.001) return '';
  return `<div class="a" style="left:${x}px;top:${y}px;font:${w} ${size}px/1.3 ${FA};color:${color};opacity:${v.op};filter:blur(${v.blur.toFixed(2)}px);transform:translateY(${v.dy}px) scale(${v.sc});transform-origin:0 50%;${extra}">${s}</div>`;
}
const sq = (x, y, s, color = PUR, op = 1, extra = '') => op <= 0.001 ? '' : `<div class="a" style="left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;background:${color};opacity:${op};${extra}"></div>`;
const ring = (x, y, r, color, op) => op <= 0.001 ? '' : `<div class="a" style="left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px;border:1.5px solid ${color};border-radius:50%;opacity:${op}"></div>`;
const vline = (x, color) => `<div class="a" style="left:${x}px;top:0;width:1.5px;height:1920px;background:${color}"></div>`;
const hline = (y, color) => `<div class="a" style="left:0;top:${y}px;width:1080px;height:1.5px;background:${color}"></div>`;
const ic = (n, s, c) => `<span class="ic" style="display:block;width:${s}px;height:${s}px;color:${c}">${IC2[n]}</span>`;

// ---------- liquid wipe (dome edge) ----------
function wipe(t, t0, tin, tout, c1 = PUR, c2 = PUR_D) {
  const D = 300;
  const grad = `<defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="0.7" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>`;
  if (t < t0 || t > t0 + tin + tout) return '';
  let d;
  if (t < t0 + tin) {
    const p = eio(lin(t, t0, t0 + tin));
    const y = 1920 + D - p * (1920 + 2 * D + 40);
    d = `M0,1920 L0,${y} Q540,${y - 2 * D} 1080,${y} L1080,1920 Z`;
  } else {
    const q = eio(lin(t, t0 + tin, t0 + tin + tout));
    const y = 1920 + D - q * (1920 + D + 40);
    d = `M0,0 L1080,0 L1080,${y} Q540,${y - 2 * D} 0,${y} Z`;
  }
  return `<svg class="a" style="left:0;top:0" width="1080" height="1920">${grad}<path d="${d}" fill="url(#wg)"/></svg>`;
}

// ---------- scenes ----------
// S1: brand wordmark fills with purple liquid
function s1(t) {
  let h = '';
  const size = 300, word = 'Turbo', w = mw(word, size, 800), x = (1080 - w) / 2, y = 700;
  const v = { op: 1, blur: 0, dy: 0, sc: 1 };
  h += tr('نظام نقاط البيع', 80, 140, 34, INK, v, 600);
  h += sq(1080 - 80 - mw('نظام نقاط البيع', 34, 600) - 22, 176, 13);
  const base = `font:800 ${size}px/1.3 ${FA};letter-spacing:-6px`;
  h += `<div class="a" style="left:${x}px;top:${y}px;${base};color:${INK}">${word}</div>`;
  const L = eio(lin(t, 0.34, 1.84));
  if (L > 0) {
    const H = size * 1.3, top = H * 0.18, bot = H * 0.8, yl = bot - (bot - top) * L;
    const pts = [];
    for (let i = 0; i <= 40; i++) { const xx = (w + 40) * i / 40 - 20; pts.push(`${xx}px ${yl + 9 * Math.sin(xx / 55 + t * 9) * (1 - L * 0.7)}px`); }
    pts.push(`${w + 20}px ${H}px`, `-20px ${H}px`);
    h += `<div class="a" style="left:${x}px;top:${y}px;${base};color:${PUR};clip-path:polygon(${pts.join(',')})">${word}</div>`;
  }
  h += tr('نُدير مطعمك بسرعة', (1080 - 0) / 2 - mw('نُدير مطعمك بسرعة', 46, 500) / 2, y + size * 1.12, 46, INK, vis(t, 0.84, 99), 500);
  return h;
}

// S2: «أهلاً» then stacked intro lines
function s2(t) {
  let h = '';
  const L = [['أهلاً،', 'نحن'], ['Turbo POS'], ['لإدارة', 'المطاعم']];
  const k = eio(lin(t, 3.34, 3.7)); // big -> line
  // big word
  const bs = lerp(330, 118, k);
  const bw = mw('أهلاً', bs);
  const bx = lerp((1080 - bw) / 2, 1080 - 90 - bw, k);
  h += `<div class="a" dir="rtl" style="left:${1080 - 90 - bw - mw('،', 118)}px;top:560px;font:700 118px/1.3 ${FA};color:${INK};opacity:${lin(t, 3.6, 3.75) * (1 - lin(t, 4.95, 5.09))}">،</div>`;
  const by = lerp(760, 560, k);
  const vb = vis(t, 2.84, 4.95, { b: 24, dy: 0 });
  vb.sc = 0.75 + 0.25 * S(t - 2.84, 14, 0.6);
  h += `<div class="a" dir="rtl" style="left:${bx}px;top:${by}px;font:700 ${bs}px/1.3 ${FA};color:${INK};opacity:${vb.op};filter:blur(${vb.blur}px);transform:scale(${vb.sc});transform-origin:50% 60%">أهلاً</div>`;
  // square dot (left end of the word, then follows each new word)
  const ends = [];
  const lineY = i => 560 + i * 150;
  const words = [[2.84, null], [3.84, [0, 1]], [4.34, [1, 0]], [4.59, [2, 0]], [4.84, [2, 1]]];
  const leftOf = (li, wi) => { // left edge x of word wi in line li (right aligned at 90)
    let r = 90;
    for (let j = 0; j <= wi; j++) { const ww = mw(L[li][j] + (j < L[li].length - 1 ? ' ' : ''), 118); r += j < wi ? ww : 0; if (j === wi) return 1080 - r - mw(L[li][j], 118); }
  };
  let tx = [], ty = [];
  for (const [tt, ref] of words) {
    if (!ref) { tx.push([tt, 540 - bw / 2 - 40]); ty.push([tt, 790]); continue; }
    tx.push([tt, leftOf(ref[0], ref[1]) - 24]); ty.push([tt, lineY(ref[0]) + 112]);
  }
  const sx = steps(t, tx[0][1], tx.slice(1), 20, 0.75), syy = steps(t, ty[0][1], ty.slice(1), 20, 0.75);
  const sqx = k < 1 ? lerp(tx[0][1] + (bw - mw('أهلاً', 330)) * 0, sx, Math.min(1, k * 1.0)) : sx;
  const sop = lin(t, 2.84, 2.98) * (1 - lin(t, 4.95, 5.09));
  const ss = lerp(46, 26, k);
  h += ring(sqx, syy, 56, 'rgba(126,87,194,.25)', sop * (1 - k));
  h += sq(sqx, syy - Math.max(0, 1 - S(t - 2.84, 20, 0.5)) * 120, ss, PUR, sop);
  // other words
  h += tr('نحن', 90 + mw('أهلاً، ', 118), 560, 118, INK, vis(t, 3.84, 4.95));
  h += tr('Turbo POS', 90, lineY(1), 118, PUR, vis(t, 4.34, 4.95), 800, 'letter-spacing:-3px');
  h += tr('لإدارة', 90, lineY(2), 118, INK, vis(t, 4.59, 4.97));
  h += tr('المطاعم', 90 + mw('لإدارة ', 118), lineY(2), 118, INK, vis(t, 4.84, 4.99));
  return h;
}

// S3: «نُدير / مطعمك / بالكامل.» outline -> fill, then shrinks to the header
function header(t, small, big, t0, dark, tout = 1e9) {
  const c = dark ? '#fff' : INK;
  let h = tr(small, 80, 120, 30, dark ? SOFT : '#55566A', vis(t, t0, tout, { b: 10, dy: 20 }), 500);
  h += tr(big, 80, 158, 66, c, vis(t, t0 + 0.08, tout, { b: 10, dy: 24 }), 700);
  const v = vis(t, t0 + 0.2, tout);
  h += sq(1080 - 80 - mw(big, 66) - 18, 232, 14, PUR, v.op);
  return h;
}
function s3(t) {
  let h = '';
  const k = eio(lin(t, 6.09, 6.45)); // to header
  const fs1 = lerp(118, 30, k), fs2 = lerp(150, 66, k);
  const y1 = lerp(560, 120, k), y2 = lerp(700, 158, k);
  const v1 = vis(t, 5.09, 99), v2 = vis(t, 5.34, 99), v3 = vis(t, 5.84, 6.09, { od: 0.12 });
  h += tr('نُدير', 90 - 10 * k, y1, fs1, k > 0.5 ? '#55566A' : INK, v1, k > 0.5 ? 500 : 700);
  // outline + fill
  const fill = eio(lin(t, 5.4, 5.84));
  const w2 = mw('مطعمك', fs2);
  h += tr('مطعمك', 90 - 10 * k, y2, fs2, 'transparent', v2, 700, `-webkit-text-stroke:2.5px ${PUR}`);
  h += tr('مطعمك', 90 - 10 * k, y2, fs2, fill >= 1 ? INK : PUR, v2, 700, `clip-path:inset(0 0 0 ${(1 - fill) * 100}%)`);
  h += tr('بالكامل', 90, 880, 150, INK, v3);
  const dotX = k > 0 ? lerp(1080 - 90 - mw('بالكامل', 150) - 34, 1080 - 80 - w2 - 18, k) : 1080 - 90 - mw('بالكامل', 150) - 34;
  const dotY = lerp(1060, 232, k);
  h += sq(dotX, dotY, lerp(30, 14, k), PUR, v3.op > 0 ? 1 : lin(t, 5.84, 5.9) * (k > 0 ? 1 : 0) || (t > 5.84 ? 1 : 0));
  return h;
}

// S4: module carousel (icon + name), index bottom; ends with a purple box that floods the screen
const MODS = [['CalculatorOutlined', 'الكاشير'], ['TableOutlined', 'الطاولات'], ['FireOutlined', 'شاشة المطبخ'], ['CarOutlined', 'التوصيل'],
  ['GlobalOutlined', 'الطلب أونلاين'], ['InboxOutlined', 'المخزون'], ['BarChartOutlined', 'التقارير']];
const S4T = [6.59, 7.09, 7.59, 8.09, 8.59, 9.09, 9.34, 9.59];
function s4(t) {
  let h = '';
  const gl = 'rgba(20,18,28,.07)';
  const gop = lin(t, 6.45, 6.6) * (1 - lin(t, 10.2, 10.4));
  if (gop > 0) h += `<div style="opacity:${gop}">${vline(540, gl)}${hline(980, gl)}</div>`;
  if (t < 10.5 && t >= 6.45) h += header(t, 'نُدير', 'مطعمك', -1, false, 10.3);
  MODS.forEach(([icon, name], i) => {
    const t0 = S4T[i], t1 = S4T[i + 1];
    const v = vis(t, t0, t1 - 0.05, { b: 22, dy: 30, od: 0.14, qy: -20 });
    if (v.op <= 0) return;
    const pop = 0.82 + 0.18 * S(t - t0, 20, 0.55);
    const fs = 104, w = mw(name, fs);
    h += `<div class="a" style="left:0;top:0;width:1080px;height:1920px;opacity:${v.op};filter:blur(${v.blur}px);transform:translateY(${v.dy}px) scale(${pop});transform-origin:540px 960px">
      <div class="a" style="left:${540 - 90}px;top:${760}px">${ic(icon, 180, INK)}</div>
      <div class="a" dir="rtl" style="left:${540 - w / 2}px;top:${960}px;font:700 ${fs}px/1.3 ${FA};color:${INK}">${name}</div>
      ${sq(540 - w / 2 - 28, 1060, 24, PUR)}</div>`;
    const iv = vis(t, t0 + 0.05, t1 - 0.06, { b: 8, dy: 14, od: 0.1 });
    h += tl(String(i + 1).padStart(2, '0'), 80, 1560, 30, INK, iv, 600);
    h += tl(`<span dir="rtl">${name}</span>`, 128, 1566, 22, '#77788C', iv, 500);
  });
  // brand box
  const bt = 9.59;
  if (t >= bt) {
    const p = S(t - bt, 16, 0.75);
    const e = eio(lin(t, 10.34, 10.7));
    const bw = 340 * p, bh = 230 * p;
    const x = lerp(540 - bw / 2, -20, e), y = lerp(980 - bh / 2, -20, e), W = lerp(bw, 1120, e), H = lerp(bh, 1960, e);
    h += `<div class="a" style="left:${x}px;top:${y}px;width:${W}px;height:${H}px;background:${mix(PUR, DARK, e)};border-radius:${lerp(8, 0, e)}px"></div>`;
    const tv = vis(t, bt + 0.05, 10.38, { b: 10, dy: 10, od: 0.12 });
    h += tl('Turbo POS', 540 - mw('Turbo POS', 52, 700) / 2, 980 - 36, 52, '#fff', tv, 700);
  }
  return h;
}

// S5: dark, real screens slide with horizontal motion blur
const CARDS = ['order', 'changes', 'kds', 'pay', 'report', 'chart'];
// animated clips taken from the motion video: [start, end, speed]
const OLD0 = [7.0, 9.0, 10.5, 12.75, 16.25, 17.25]; // motion-video story time at each card's beat
const CLIPS = { order: [6.0, 8.6, 1.6], changes: [8.75, 9.7, 1], kds: [10.0, 11.45, 1.3], pay: [12.3, 13.5, 1.1], report: [16.0, 17.0, 1], chart: [17.0, 18.0, 1] };
const clipFrame = (d, ct) => `clip/${d}/${String(clamp(Math.round(ct * 60) + 1, 1, 1200)).padStart(4, '0')}.jpg`;
const WSEG = [[0.5, 2.5], [4.0, 6.0], [6.0, 8.5], [8.75, 9.75], [10.0, 11.5], [12.5, 13.5], [14.5, 16.0], [16.0, 18.0], [18.0, 19.5]];
const CROP = { order: ['165%', '100% 0%'], changes: ['205%', '50% 6%'], kds: ['auto 100%', '100% 0%'], pay: ['cover', '50% 50%'], report: ['150%', '55% 12%'], chart: ['auto 100%', '60% 50%'] };
const S5K = [10.84, 11.84, 12.84, 13.84, 14.84, 15.84];
function cardX(t) { return steps(t, -1.15, S5K.map((tt, i) => [tt, i]).concat([[16.59, 6.2]]), 21, 0.92); }
function s5(t) {
  let h = header(t, 'نبني لك', 'تجربة بيع أسرع', 10.59, true, 16.59);
  const CW = 980, CH = 700, GAP = 50;
  const x = cardX(t), v = (cardX(t + 1 / 120) - x) * 120;
  document.getElementById('mbg').setAttribute('stdDeviation', `${Math.min(60, Math.abs(v) * (CW + GAP) * 0.012).toFixed(1)} 0`);
  CARDS.forEach((c, i) => {
    const el = document.getElementById('cd' + i);
    const cxp = 540 + (x - i) * (CW + GAP);
    if (cxp < -600 || cxp > 1700) { el.style.display = 'none'; return; }
    el.style.display = 'block'; el.style.left = (cxp - CW / 2) + 'px'; el.style.top = '660px';
    // live motion-video timeline, at real speed, its 120 BPM grid locked to the track's beats
    document.getElementById('if' + i).contentWindow.seek(OLD0[i] + (t - S5K[i] - 0.005));
  });
  // caption under card
  const CAP = ['شاشة الكاشير', 'تغييرات الطلب للمطبخ', 'شاشة المطبخ', 'الحساب', 'تقرير اليوم', 'المبيعات حسب الساعة'];
  CAP.forEach((c, i) => {
    const iv = vis(t, S5K[i] + 0.15, (S5K[i + 1] || 16.59) - 0.05, { b: 8, dy: 12, od: 0.1 });
    h += tl('0' + (i + 1), 90, 1400, 28, '#fff', iv, 600);
    h += tl(`<span dir="rtl">${c}</span>`, 140, 1405, 22, SOFT, iv, 500);
  });
  return h;
}

// S6: stacking words
const S6W = ['استقبال', 'تحضير', 'محاسبة', 'متابعة', 'نمو'];
const S6K = [17.09, 17.59, 18.09, 18.59, 19.09];
function s6(t) {
  let h = header(t, 'نغطي', 'كل خطوة', 16.59, true, 19.84);
  const top = 520, small = 50, big = 160, lh = 72;
  S6W.forEach((w, i) => {
    const t0 = S6K[i];
    if (t < t0 - 0.05) return;
    const next = S6K[i + 1];
    const k = next ? S(t - next, 18, 0.9) : 0;
    const fs = lerp(big, small, k);
    const y = top + i * lh;
    const v = vis(t, t0, 19.84, { b: 20, dy: 60 });
    h += tr(w, 80, y, fs, mix('#FFFFFF', '#C9CADB', k), v, lerp(700, 600, k));
    if (!next || t < next + 0.1) {
      const dv = v.op * (next ? 1 - lin(t, next, next + 0.08) : 1);
      h += sq(1080 - 80 - mw(w, fs, 700) - fs * 0.16, y + fs * 0.92 + v.dy, fs * 0.15, PUR, dv);
    } else h += sq(1080 - 80 - mw(w, small, 600) - 12, y + small * 0.92 + v.dy, 8, PUR, v.op * 0.9);
  });
  return h;
}

// S7: dot grid that multiplies, counter box
const S7K = [20.09, 20.59, 21.09, 21.59, 21.84, 22.09, 22.59];
const S7N = [2, 8, 32, 128, 512, 2048];
function grid(t, op) {
  const c = document.getElementById('cv').getContext('2d');
  c.clearRect(0, 0, 1080, 1920);
  if (op <= 0) return;
  c.globalAlpha = op;
  // current level and transition
  let lvl = -1; S7K.forEach((k, i) => { if (t >= k) lvl = i; });
  if (lvl < 0) return;
  const L = Math.min(lvl, 5), t0 = S7K[L];
  const pitch = l => 640 / Math.pow(2, l), size = l => pitch(l) * (l >= 4 ? 0.46 : 0.36);
  const P = pitch(L), s1 = size(L), s0 = L ? size(L - 1) : 0;
  const nx = Math.ceil(540 / P) + 1, ny = Math.ceil(960 / P) + 1;
  for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) {
    const x = 540 + i * P, y = 960 + j * P;
    if (!i && !j) continue;
    const old = L > 0 && i % 2 === 0 && j % 2 === 0;
    const d = Math.hypot(i * P, j * P);
    const delay = d / 1500 * 0.3;
    const p = S(t - t0 - (old ? 0 : delay), 22, 0.8);
    const s = old ? lerp(s0, s1, p) : s1 * p;
    if (s <= 0.3) continue;
    const g = 1 - Math.min(1, d / 1300) * 0.55;
    c.fillStyle = `rgba(230,231,240,${g})`;
    c.fillRect(x - s / 2, y - s / 2, s, s);
  }
  // purple marker cell
  const pi = [1, -1, 2, 3, -5, 9, 14][L], pj = [1, 2, -3, 3, 6, -9, 13][L];
  const ps = s1 * S(t - t0, 22, 0.8);
  c.fillStyle = PUR; c.fillRect(540 + pi * P - ps / 2, 960 + pj * P - ps / 2, ps, ps);
  c.globalAlpha = 1;
}
function s7(t) {
  let h = '';
  const op = lin(t, 20.0, 20.1) * (1 - lin(t, 22.84, 23.2));
  grid(t, op);
  if (op <= 0) return h;
  let lvl = 0; S7K.forEach((k, i) => { if (t >= k) lvl = i; });
  const fin = t >= S7K[6];
  // count up from spring
  let val = 0, prev = 0;
  S7N.forEach((n, i) => { val += (n - prev) * S(t - S7K[i], 16, 0.98); prev = n; });
  const num = fin ? 'بلا حدود' : Math.round(val).toLocaleString('en-US');
  const lab = fin ? 'طلبات · أصناف · فروع' : 'طلب';
  const fs = fin ? 92 : 110;
  const nw = mw(num, fs, 700), bw = Math.max(nw, mw(lab, 26, 500)) + 90, bh = 210;
  const v = vis(t, 20.09, 22.9, { b: 14, dy: 0 });
  const pop = fin ? 0.9 + 0.1 * S(t - S7K[6], 18, 0.55) : 1;
  h += `<div class="a" style="left:${540 - bw / 2}px;top:${960 - bh / 2}px;width:${bw}px;height:${bh}px;border-radius:20px;background:${DARK};opacity:${v.op};filter:blur(${v.blur}px);transform:scale(${pop})">
    <div class="a" dir="${fin ? 'rtl' : 'ltr'}" style="left:0;width:${bw}px;top:${fin ? 26 : 12}px;text-align:center;font:700 ${fs}px/1.3 ${FA};color:#fff;font-variant-numeric:tabular-nums">${num}</div>
    <div class="a" dir="rtl" style="left:0;width:${bw}px;top:${fin ? 150 : 152}px;text-align:center;font:500 26px/1.3 ${FA};color:${SOFT}">${lab}</div></div>`;
  return h;
}

// S8: tilted wall of real screens + closing line
const WBEATS = Array.from({ length: 10 }, (_, k) => 23.095 + 0.5 * k);
const WALL = ['order', 'kds', 'report', 'pay', 'changes', 'chart', 'home', 'login'];
function s8(t) {
  let h = '';
  const lt = t - 22.84;
  const op = lin(t, 22.84, 23.1) * (1 - lin(t, 27.6, 27.84));
  if (op <= 0) return h;
  const sc = lerp(1.5, 1, S(lt, 9, 1));
  let cells = '';
  const CW = 560, CH = 380, G = 34;
  // rows slide one step on every beat, alternating direction
  let bsum = 0; for (const b of WBEATS) bsum += S(t - b, 24, 0.78);
  for (let r = -4; r <= 4; r++) {
    const dir = r % 2 === 0 ? 1 : -1, shift = dir * bsum * 297;
    for (let c = -8; c <= 8; c++) {
      const x = c * (CW + G) + (r % 2) * (CW / 2) + shift;
      if (x < -1900 || x > 1900) continue;
      const si = ((r * 4 + c * 7) % WSEG.length + WSEG.length * 4) % WSEG.length, [c0, c1] = WSEG[si];
      const u = t - 0.345 + ((r * 3 + c * 5) % 7) * 0.5, len = c1 - c0, ct = c0 + ((((u - c0) % len) + len) % len);
      cells += `<div class="a" style="left:${x - CW / 2}px;top:${r * (CH + G) - CH / 2}px;width:${CW}px;height:${CH}px;border-radius:18px;overflow:hidden;background:#fff"><img src="${clipFrame('S', ct)}" style="width:100%;height:100%;object-fit:cover"></div>`;
    }
  }
  const dx = 0, dy = -lt * 30;
  h += `<div class="a" style="left:0;top:0;width:1080px;height:1920px;opacity:${op}">
    <div class="a" style="left:540px;top:620px;transform:scale(${sc}) rotate(-14deg) translate(${dx}px,${dy}px)">${cells}</div>
    <div class="a" style="left:0;top:1060px;width:1080px;height:860px;background:linear-gradient(to bottom, rgba(14,16,32,0), ${DARK} 32%)"></div></div>`;
  h += tr('كل ما يحتاجه مطعمك،', 80, 1400, 64, '#fff', vis(t, 24.59, 27.6, { b: 12 }), 700);
  const v2 = vis(t, 25.09, 27.6, { b: 12 });
  h += tr('في نظامٍ واحد', 80, 1495, 64, '#fff', v2, 700);
  h += sq(1080 - 80 - mw('في نظامٍ واحد', 64) - 18, 1495 + 62 + v2.dy, 13, PUR, v2.op);
  return h;
}

// S9: typed wordmark + subline + real logo
const S9W = 'Turbo POS';
function s9(t) {
  let h = '';
  const t0 = 27.84, dt = 0.19;
  const n = clamp(Math.floor((t - t0) / dt) + 1, 0, S9W.length);
  if (t < t0) return h;
  const s = S9W.slice(0, n), fs = 170, x = 100, y = 760;
  h += `<div class="a" style="left:${x}px;top:${y}px;font:800 ${fs}px/1.3 ${FA};color:#fff;letter-spacing:-4px">${s}</div>`;
  const w = mw(s, fs, 800) - 4 * s.length;
  const done = t0 + S9W.length * dt;
  h += sq(x + w + 22, y + fs * 1.02, 26 + 6 * (1 - S(t - done, 20, 0.5)), PUR);
  h += tl(`<span dir="rtl">نظام نقاط البيع للمطاعم والمقاهي</span>`, x + 6, y + 245, 42, '#C9CADB', vis(t, done + 0.15, 99, { b: 10, dy: 20 }), 500);
  const lv = vis(t, done + 0.45, 99, { b: 10, dy: 20 });
  if (lv.op > 0) h += `<img class="a" src="turbo_logo_dark_mode.png" style="left:${540 - 150}px;top:1540px;width:300px;opacity:${lv.op};filter:blur(${lv.blur}px);transform:translateY(${lv.dy}px)">`;
  return h;
}

// ---------- events for audio ----------
window.EVENTS = [
  [0.5, 'rise'], [2.0, 'whoosh'], [2.95, 'pop'], [3.85, 'whoosh_s'], [4.15, 'tick'], [4.55, 'tick'], [4.95, 'tick'], [5.2, 'tick'],
  [6.0, 'tick'], [6.2, 'tick'], [6.45, 'pop'], [7.05, 'whoosh_s'],
  ...MODS.map((m, i) => [S4T[i], i % 2 ? 'tick' : 'pop']), [12.8, 'pop'], [13.3, 'whoosh'],
  [13.9, 'tick'], ...S5K.map(k => [k, 'swish']), [17.6, 'swish'],
  [17.75, 'tick'], ...S6K.map(k => [k, 'pop']),
  ...S7K.map((k, i) => [k, 'blip' + i]),
  [25.75, 'whoosh'], [26.35, 'tick'], [26.95, 'tick'],
  ...S9W.split('').map((c, i) => [28.95 + i * 0.11, 'key']).filter((e, i) => S9W[i] !== ' '), [28.95 + 9 * 0.11 + 0.15, 'chime'],
  [31.0, 'whoosh'],
];

const ACC = [...WBEATS, 0.84, 2.84, 3.34, 5.09, 5.84, 8.84, 9.34, 9.59, 9.84, 10.09, 10.34, 12.84, 14.09, 14.59, 14.84, 15.34, 19.34, 20.09, 20.34, 20.59, 20.84, 21.09, 21.84, 22.09, 22.34, 22.59, 24.59];
// ---------- seek ----------
function seek(t) {
  t = ((t % T) + T) % T;
  const bg = t >= 10.7 && t < 30.84 ? DARK : LIGHT;
  document.getElementById('bg').style.background = bg;
  let h = '';
  if (t < 2.4 || t >= 30.84) h += s1(t >= 30.85 ? 0 : t);
  if (t >= 2.4 && t < 5.15) h += s2(t);
  if (t >= 5.0 && t < 6.45) h += s3(t);
  if (t >= 6.3 && t < 10.8) h += s4(t);
  if (t >= 10.55 && t < 16.95) h += s5(t); else for (let i = 0; i < 6; i++) document.getElementById('cd' + i).style.display = 'none';
  if (t >= 16.5 && t < 20.1) h += s6(t);
  if (t >= 19.95 && t < 23.25) h += s7(t); else grid(t, 0);
  if (t >= 22.8 && t < 27.9) h += s8(t);
  if (t >= 27.8 && t < 30.85) h += s9(t);
  h += wipe(t, 1.84, 0.5, 0.5);
  h += wipe(t, 30.59, 0.25, 0.57);
  const pu = ACC.reduce((m, a) => t >= a ? Math.max(m, Math.exp(-(t - a) * 9)) : m, 0);
  document.getElementById('L').style.transform = document.getElementById('F').style.transform = document.getElementById('cv').style.transform = `scale(${1 + 0.018 * pu})`;
  document.getElementById('L').innerHTML = h;
}
window.seek = seek;
window.ready = (async () => {
  const fl = [];
  for (const w of [400, 500, 600, 700]) fl.push(document.fonts.load(`${w} 40px Plex`, 'أهلاً'));
  for (const w of [400, 500, 600, 700, 800]) fl.push(document.fonts.load(`${w} 40px Inter`, 'Turbo'));
  await Promise.all(fl); await document.fonts.ready;
  await Promise.all([...document.querySelectorAll('iframe')].map(f => new Promise(r => { const go = () => f.contentWindow.ready.then(r); if (f.contentWindow && f.contentWindow.ready) go(); else f.addEventListener('load', () => go()); })));
  const imgs = ['order', 'changes', 'kds', 'pay', 'report', 'chart', 'home', 'login'].map(s => `shots/${s}.jpg`).concat(['turbo_logo_dark_mode.png']);
  await Promise.all(imgs.map(src => new Promise(r => { const i = new Image(); i.onload = r; i.onerror = r; i.src = src; })));
  return true;
})();
