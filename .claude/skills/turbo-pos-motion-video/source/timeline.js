// Turbo POS restaurant motion loop. Everything is a pure function of time: seek(t).
// Pacing: story time (the 20 s beat grid) is played at speed 1 (fast scenes) or 1/2 (detailed scenes).
// Every segment keeps whole beats in real time, so all events stay on the 120 BPM grid.
const SEGS = [[0, 3.5, 1], [3.5, 4.0, 1.5], [4.0, 6.0, 1], [6.0, 8.5, 1.5], [8.5, 16.0, 1], [16.0, 17.0, 1.25],
  [17.0, 19.0, 1], [19.0, 19.5, 1.5], [19.5, 20.0, 1]];
{ let r = 0; SEGS.forEach(sg => { sg.push(r); r += (sg[1] - sg[0]) * sg[2]; }); window.TREAL = r; }
const toStory = r => { for (const [s0, s1, k, r0] of SEGS) if (r < r0 + (s1 - s0) * k) return s0 + (r - r0) / k; return 20; };
const toReal = s => { for (const [s0, s1, k, r0] of SEGS) if (s < s1) return r0 + (s - s0) * k; return window.TREAL; };
const K = 2;
const WK = 1.0;  // spring speed in story time (same as the first version)
const T = 20, BEAT = 0.5;
const PUR = '#7E57C2';

// ---------- springs ----------
function S(t, w = 15, z = 0.82) {
  if (t <= 0) return 0;
  w *= WK;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z / Math.sqrt(1 - z * z)) * Math.sin(wd * t));
}
// cyclic track: keys [[t, v], ...] sorted by t, value wraps every T seconds
function cyc(keys, t, w, z) {
  const n = keys.length;
  let v = keys[n - 1][1];
  for (let i = 0; i < n; i++) {
    const prev = i ? keys[i - 1][1] : keys[n - 1][1];
    const d = keys[i][1] - prev;
    if (!d) continue;
    v += d * (S(t - keys[i][0], w, z) + S(t - keys[i][0] + T, w, z) + S(t - keys[i][0] - T, w, z) - 1);
  }
  return v;
}
// non-cyclic local spring from a to b starting at time t0 (local time)
const sp = (lt, t0, a, b, w = 15, z = 0.82) => a + (b - a) * S(lt - t0, w, z);
// a value that steps through several targets in local time: [[t,v],...], v0 before first
function steps(lt, v0, keys, w = 15, z = 0.82) {
  let v = v0, prev = v0;
  for (const [tt, vv] of keys) { v += (vv - prev) * S(lt - tt, w, z); prev = vv; }
  return v;
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const press = (lt, tc) => { const d = (lt - tc); return d < -0.05 || d > 0.14 ? 0 : d < 0 ? (d + 0.05) / 0.05 : 1 - d / 0.14; };
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((x, i) => Math.round(x + (B[i] - x) * k)).join(',')})`; };
const fmt1 = v => Math.round(v).toFixed(1);
const fmtMoney = v => Math.round(v).toLocaleString('en-US') + '.00';

// ---------- html helpers ----------
const st = o => Object.entries(o).map(([k, v]) => `${k}:${typeof v === 'number' && !/opacity|weight|z-index/.test(k) ? v + 'px' : v}`).join(';');
const box = (x, y, w, h, style, html = '') => `<div class="a" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${style}">${html}</div>`;
const txt = (r, y, html, style = '') => `<div class="a" style="right:${r}px;top:${y}px;white-space:nowrap;${style}">${html}</div>`;
const txtL = (l, y, html, style = '') => `<div class="a" style="left:${l}px;top:${y}px;white-space:nowrap;${style}">${html}</div>`;
const ic = (n, s, c = 'currentColor', extra = '') => `<span class="ic" style="display:inline-block;width:${s}px;height:${s}px;color:${c};${extra}">${ICONS[n]}</span>`;
const scaleP = (lt, tc, k = 0.05) => `transform:scale(${1 - k * press(lt, tc)});`;
const btn = (x, y, w, h, cls, inner, fs, lt, tc, extra = '') =>
  box(x, y, w, h, `font-size:${fs}px;${tc != null ? scaleP(lt, tc) : ''}${extra}`, `<div class="btn ${cls}" style="width:100%;height:100%">${inner}</div>`);
const xIcon = (l, t) => box(l, t, 30, 30, 'color:#8C8C8C', `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`);
const req = '<span style="color:#ff4d4f;margin-left:6px">*</span>';

// ---------- states ----------
// W,H: geometry; r radius; bg; bd border color; sh shadow strength; dark flag
const G = {
  A: { W: 760, H: 440, r: 16, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  B: { W: 640, H: 340, r: 12, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  C: { W: 1240, H: 112, r: 14, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  D: { W: 520, H: 260, r: 12, bg: '#7E57C2', bd: '#7E57C2', sh: 1 },
  E: { W: 640, H: 420, r: 12, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  F: { W: 640, H: 460, r: 12, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  G: { W: 1280, H: 900, r: 14, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  H: { W: 820, H: 440, r: 12, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  I: { W: 640, H: 96, r: 14, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  J: { W: 560, H: 720, r: 16, bg: '#141B27', bd: '#1F2836', sh: 0 },
  K: { W: 440, H: 100, r: 10, bg: '#7E57C2', bd: '#7E57C2', sh: 1 },
  L: { W: 1180, H: 660, r: 12, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  M: { W: 640, H: 96, r: 14, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  N: { W: 640, H: 130, r: 12, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  N2: { W: 640, H: 420, r: 12, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  O: { W: 860, H: 620, r: 12, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  P: { W: 600, H: 250, r: 12, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  P2: { W: 1240, H: 260, r: 12, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  Q: { W: 1240, H: 820, r: 12, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  R: { W: 400, H: 96, r: 10, bg: '#FFFFFF', bd: '#D9D9D9', sh: 1 },
  S: { W: 520, H: 210, r: 12, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
  Tm: { W: 640, H: 360, r: 12, bg: '#FFFFFF', bd: '#E5E7EB', sh: 1 },
};
// [enter time, state]
const SEQ = [
  [2.25, 'B'], [3.5, 'C'], [4.0, 'D'], [4.6, 'E'], [5.1, 'F'], [6.0, 'G'], [8.75, 'H'], [9.62, 'I'],
  [10.0, 'J'], [11.75, 'K'], [12.5, 'L'], [13.75, 'M'], [14.5, 'N'], [15.0, 'N2'], [15.5, 'O'],
  [16.0, 'P'], [16.5, 'P2'], [17.0, 'Q'], [18.0, 'R'], [18.5, 'S'], [19.0, 'Tm'], [19.75, 'A'],
];
const enterOf = {}; SEQ.forEach(([t, s]) => (enterOf[s] = t));
const pt = (s, x, y) => [720 - G[s].W / 2 + x, 720 - G[s].H / 2 + y];
const camOf = s => Math.min(1.9, 1160 / G[s].W, 1080 / G[s].H);

// ---------- events (cursor + sounds) ----------
const CLICKS = [ // [abs time, state, x, y, touch?]
  [2.0, 'A', 380, 294], [3.0, 'B', 320, 242], [4.5, 'D', 260, 130], [5.0, 'E', 529, 370],
  [5.5, 'F', 101, 136], [5.75, 'F', 126, 411],
  [6.5, 'G', 138, 249], [7.0, 'G', 702, 496], [7.5, 'G', 871, 393], [7.75, 'G', 514, 496],
  [8.0, 'G', 326, 373], [8.25, 'G', 702, 496], [8.5, 'G', 1154, 272],
  [9.5, 'H', 186, 376],
  [10.5, 'J', 432, 618, 1], [10.75, 'J', 514, 214, 1], [11.0, 'J', 514, 306, 1], [11.25, 'J', 514, 398, 1], [11.5, 'J', 280, 618, 1],
  [12.25, 'K', 220, 50], [13.0, 'L', 545, 486], [13.25, 'L', 475, 358], [13.5, 'L', 510, 590],
  [15.25, 'N2', 470, 342], [15.75, 'O', 726, 552],
  [18.25, 'R', 200, 48], [18.75, 'S', 86, 156], [19.5, 'Tm', 96, 286],
];
const IDLE = [ // [abs time, stage x, y] extra cursor rests
  [0.0, 1100, 1060], [9.72, 940, 980], [13.62, 980, 1000], [14.6, 1000, 980],
  [16.1, 1000, 1000], [17.1, 1080, 900], [17.62, 1000, 1080], [19.0, 980, 960], [19.62, 1100, 1060],
];
const HOVER = [[17.5, 'Q', 933, 318]];
const EV0 = [
  ...[0.5, 0.75, 1.0, 1.25].map(t => [t, 'scan']), [1.5, 'beep'],
  ...CLICKS.map(c => [c[0], c[4] ? "tap" : "click"]),
  [2.5, 'key'], [2.625, 'key'], [2.75, 'key'], [3.0, 'drawer'], [3.75, 'whoosh'], [4.75, 'key'], [6.0, 'whoosh'],
  [7.0, 'pop'], [7.75, 'pop'], [8.25, 'pop'], [9.0, 'tick'], [9.125, 'tick'], [9.25, 'tick'], [9.75, 'kprinter'],
  [10.0, 'bell'], [11.62, 'chime'], [13.75, 'drawer'], [14.0, 'printer'], [14.5, 'notify'], [16.0, 'whoosh'], [17.0, 'rise'],
  [19.05, 'key'], [19.15, 'key'], [19.25, 'key'], [19.35, 'key'],
];
window.EVENTS = EV0.map(([t, k]) => [toReal(t), k]);

const curKeysX = [], curKeysY = [];
{
  const all = [];
  const targets = [...CLICKS, ...HOVER].sort((a, b) => a[0] - b[0]);
  targets.forEach(([t, s, x, y], i) => {
    const prev = i ? targets[i - 1][0] : -1;
    const [X, Y] = pt(s, x, y); all.push([Math.max(prev + 0.04, t - 0.4), X, Y]);
  });
  IDLE.forEach(k => all.push(k));
  all.sort((a, b) => a[0] - b[0]);
  all.forEach(([t, x, y]) => { curKeysX.push([t, x]); curKeysY.push([t, y]); });
}
const touchKeys = [[9.9, 1], [11.68, 0]];

// ---------- state renderers (lt = local time since state entered) ----------
const R = {};

R.A = lt => {
  const dots = [0.75, 1.0, 1.25, 1.5]; // abs 0.5..1.25
  let n = 0; dots.forEach(d => { if (lt >= d) n++; });
  const ok = S(lt - 1.75, 20);
  const focus = S(lt - 0.75, 20);
  let dotHtml = '';
  dots.forEach((d, i) => { const k = S(lt - d, 26, 0.75); if (k > 0.001) dotHtml += `<span style="display:inline-block;width:20px;height:20px;border-radius:10px;background:#1F1F1F;margin-left:16px;transform:scale(${k});opacity:${clamp(k * 1.5, 0, 1)}"></span>`; });
  return [
    txt(40, 30, 'الدخول لنقطة البيع بالبادج', 'font-size:30px;font-weight:700'),
    box(40, 30, 200, 46, '', `<img src="turbo_logo.png" style="height:44px">`),
    box(0, 104, 760, 1, 'background:#F0F0F0'),
    box(40, 140, 680, 84, `border:1.5px solid ${mix('#D9D9D9', PUR, focus)};border-radius:10px;box-shadow:0 0 0 ${3 * focus}px rgba(126,87,194,.12)`,
      n === 0 ? txt(22, 24, 'امسح البادج أو اكتب الرقم السري', 'font-size:24px;color:#BFBFBF') :
        `<div class="a" style="right:22px;top:31px;display:flex;flex-direction:row">${dotHtml}</div>` +
        txtL(22, 22, ic('CheckCircleFilled', 34, '#52C41A'), `opacity:${ok};transform:scale(${0.6 + 0.4 * ok})`)),
    btn(40, 252, 680, 84, 'pri', 'دخول', 30, lt, 2.25),
    box(0, 360, 760, 40, 'text-align:center;font-size:21px;color:#8C8C8C;text-decoration:underline', 'الدخول بالإيميل وكلمة السر'),
  ].join('');
};

R.B = lt => {
  const typed = lt >= 0.5 ? '500' : lt >= 0.375 ? '50' : lt >= 0.25 ? '5' : '';
  const f = S(lt - 0.25, 20);
  return [
    txt(40, 30, 'النقود المتوفرة' + req, 'font-size:26px'),
    box(40, 84, 560, 80, `border:1.5px solid ${mix('#D9D9D9', PUR, f)};border-radius:10px`,
      typed ? txt(22, 18, typed, 'font-size:30px;font-weight:500') : txt(22, 20, 'ادخل النقود المتوفرة', 'font-size:24px;color:#BFBFBF')),
    btn(40, 200, 560, 84, 'pri', 'بداية الوردية', 30, lt, 0.75),
  ].join('');
};

const TABS = [['صالة', 'HomeOutlined'], ['تيك أواي', 'ShoppingOutlined'], ['دليفري', 'CarOutlined'], ['طلبات', 'MobileOutlined'], ['شركات', 'BankOutlined'], ['منتهي', 'CheckCircleOutlined']];
R.C = lt => {
  const act = S(lt - 0.25, 18);
  const tabL = i => 1240 - 16 - i * 200 - 192;
  const lead = sp(lt, 0.25, 1240 - 16, tabL(0), 24, 0.9);
  const trail = 1240 - 16;
  let h = '';
  TABS.forEach(([l, i], k) => {
    const on = k === 0 ? act : 0;
    h += box(tabL(k), 16, 192, 80, `border-radius:10px;background:${mix('#F5F5F5', '#FFFFFF', on)};border:1.5px solid ${mix('#F0F0F0', '#EDE7F6', on)};color:${mix('#1F1F1F', PUR, on)};font-size:27px`,
      `<div class="c" style="width:100%;height:100%;gap:12px">${ic(i, 28)}<span>${l}</span></div>`);
  });
  h += box(lead, 100, Math.max(0, trail - lead), 5, `background:${PUR};border-radius:3px`);
  return h;
};

R.D = lt => box(0, 0, 520, 260, scaleP(lt, 0.5, 0.04), `<div class="c" style="width:100%;height:100%;gap:22px;color:#fff;font-size:36px;font-weight:500">${ic('PlusOutlined', 76)}<span>إضافة طاولة جديدة</span></div>`);

R.E = lt => {
  const t7 = S(lt - 0.15, 26);
  return [
    txt(36, 28, 'الطاولة', 'font-size:30px;font-weight:700'), xIcon(32, 34),
    txt(36, 90, 'نوع الطاولة' + req, 'font-size:24px'),
    box(640 - 36 - 110, 132, 110, 54, `background:${PUR};color:#fff;border-radius:8px;font-size:24px`, '<div class="c" style="height:100%">صالة</div>'),
    txt(36, 206, 'رقم الطاولة' + req, 'font-size:24px'),
    box(36, 248, 568, 72, `border:1.5px solid ${mix('#D9D9D9', PUR, t7)};border-radius:10px`, txt(22, 14, '7', `font-size:32px;font-weight:500;opacity:${t7}`)),
    btn(454, 340, 150, 60, 'pri', 'إضافة', 26, lt, 0.4),
  ].join('');
};

R.F = lt => {
  const sel = S(lt - 0.4, 22);
  let h = txt(36, 26, `<span style="display:inline-flex;gap:12px;align-items:center">${ic('TeamOutlined', 30)}عدد الأفراد</span>`, 'font-size:30px;font-weight:700') + xIcon(32, 34);
  for (let n = 1; n <= 8; n++) {
    const c = (n - 1) % 4, r = Math.floor((n - 1) / 4);
    const on = n === 4 ? sel : 0;
    h += box(36 + (3 - c) * 146, 96 + r * 96, 130, 80, `border-radius:10px;border:1.5px solid ${mix('#D9D9D9', PUR, on)};background:${mix('#FFFFFF', PUR, on)};color:${mix('#1F1F1F', '#FFFFFF', on)};font-size:30px;${n === 4 ? scaleP(lt, 0.4) : ''}`, `<div class="c" style="height:100%">${n}</div>`);
  }
  h += box(36, 292, 568, 68, 'border:1.5px solid #D9D9D9;border-radius:10px', txt(22, 16, 'عدد آخر', 'font-size:24px;color:#BFBFBF'));
  const en = S(lt - 0.42, 20);
  h += box(36, 382, 180, 58, `border-radius:10px;font-size:24px;background:${mix('#F5F5F5', PUR, en)};color:${mix('#BFBFBF', '#FFFFFF', en)};border:1.5px solid ${mix('#D9D9D9', PUR, en)};${scaleP(lt, 0.65)}`, '<div class="c" style="height:100%">فتح الطلب</div>');
  h += btn(228, 382, 120, 58, 'def', 'تخطي', 24);
  h += btn(360, 382, 120, 58, 'def', 'إلغاء', 24);
  return h;
};

const CHIPS = [['الكل', 'الحلويات', 'السلطات', 'الطعام الرئيسي'], ['العصائر', 'القهوة والشاي', 'المثلجات', 'المشروبات'], ['المشويات', 'المعجنات', 'المقبلات', 'المقليات']];
const SETS = [
  ['شاي أحمر', 'قهوة تركي', 'عصير برتقال طازج', 'فراخ مشوية', 'كباب لحمة', 'سمك مشوي', 'حمص شامي', 'بابا غنوج'],
  ['كباب لحمة', 'فراخ مشوية', 'سمك مشوي'],
  ['حمص شامي', 'بابا غنوج'],
];
R.G = lt => {
  let h = '';
  // header
  h += box(24, 24, 1232, 88, 'border:1.5px solid #F0F0F0;border-radius:10px;background:#fff');
  h += box(1168, 36, 64, 64, `background:${PUR};border-radius:10px;color:#fff`, `<div class="c" style="height:100%">${ic('RightOutlined', 26)}</div>`);
  h += txt(130, 42, '<span style="color:#8C8C8C">صالة - 7 &nbsp;&gt;&nbsp; </span>طلب رقم 42', 'font-size:34px');
  h += box(16, 14, 150, 36, 'background:#52C41A;color:#fff;border-radius:4px;font-size:21px', '<div class="c" style="height:100%">تحت التشغيل</div>');
  // right column buttons
  const grid = [
    [['طباعة الفاتورة', 'PrinterOutlined', 'def'], ['طباعة في المطبخ', 'PrinterOutlined', 'def']],
    [['عدد الأفراد: 4', 'TeamOutlined', 'def'], ['خصم الطلب', 'PercentageOutlined', 'def']],
    [['حفظ', 'SaveOutlined', 'pri', 2.5], ['انهاء الطلب', 'CheckCircleOutlined', 'pri']],
  ];
  grid.forEach((row, r) => row.forEach(([l, i, cls, tc], c) => {
    h += btn(c === 0 ? 1052 : 840, 136 + r * 56, 204, 48, cls, `${ic(i, 22)}<span>${l}</span>`, 21, lt, tc);
  }));
  h += txt(24, 314, 'تفاصيل الطلب', 'font-size:26px;font-weight:700');
  // order lines
  const lines = [['كباب لحمة', 150, 1.0], ['فراخ مشوية', 120, 1.75], ['حمص شامي', 30, 2.25]];
  let sub = 0;
  lines.forEach(([name, price, t0], i) => {
    const k = S(lt - t0, 20, 0.85);
    let q = 1;
    let pv = price;
    if (i === 0) { q = lt >= 1.5 ? 2 : 1; pv = sp(lt, 1.5, 150, 300, 14, 0.9); }
    sub += pv * Math.min(1, k);
    if (k < 0.002) return;
    const y = 362 + i * 124;
    h += box(840, y, 416, 112, `border:1.5px solid #F0F0F0;border-radius:10px;background:#fff;opacity:${clamp(k * 1.4, 0, 1)};transform:translateX(${(1 - k) * -60}px) scale(${0.94 + 0.06 * k})`,
      txt(20, 12, name, 'font-size:24px;font-weight:500') +
      box(16, 14, 32, 32, `color:#595959;${i === 0 ? scaleP(lt, 1.5, 0.15) : ''}`, ic('PlusCircleOutlined', 32)) +
      box(56, 10, 76, 42, 'border:1.5px solid #D9D9D9;border-radius:8px;font-size:22px', `<div class="c" style="height:100%">${q}</div>`) +
      box(140, 14, 32, 32, 'color:#595959', ic('MinusCircleOutlined', 32)) +
      txt(20, 66, `السعر : <span style="background:#F6FFED;border:1px solid #B7EB8F;color:#52C41A;border-radius:6px;padding:2px 10px;margin-right:6px">${fmt1(pv)} ج.م</span>`, 'font-size:20px') +
      box(16, 66, 34, 34, `background:${PUR};border-radius:6px;color:#fff`, `<div class="c" style="height:100%">${ic('EditOutlined', 20)}</div>`) +
      box(58, 66, 34, 34, 'border:1.5px solid #D9D9D9;border-radius:6px', `<div class="c" style="height:100%">${ic('PercentageOutlined', 18)}</div>`) +
      box(100, 66, 34, 34, 'background:#E35D6A;border-radius:6px;color:#fff', `<div class="c" style="height:100%">${ic('DeleteOutlined', 20)}</div>`));
  });
  const svc = sub * 0.12;
  h += box(840, 744, 416, 132, 'border:1.5px solid #F0F0F0;border-radius:10px',
    txt(20, 12, 'المجموع', 'font-size:21px;color:#595959') + txtL(20, 12, fmt1(sub) + ' ج.م', 'font-size:21px') +
    txt(20, 50, 'الخدمة', 'font-size:21px;color:#595959') + txtL(20, 50, fmt1(svc) + ' ج.م', 'font-size:21px') +
    txt(20, 88, 'الاجمالي', 'font-size:23px;font-weight:700') + txtL(20, 88, fmt1(sub + svc) + ' ج.م', 'font-size:23px;font-weight:700'));
  // left panel
  h += box(24, 136, 792, 740, 'border:1.5px solid #F0F0F0;border-radius:10px');
  h += txt(484, 152, 'الاصناف', 'font-size:26px;font-weight:700');
  h += box(48, 150, 240, 48, 'border:1.5px solid #D9D9D9;border-radius:8px', txt(16, 8, 'بحث', 'font-size:21px;color:#BFBFBF') + txtL(14, 12, ic('SearchOutlined', 22, '#8C8C8C')));
  const selMain = S(lt - 0.5, 22) - S(lt - 2.0, 22);
  const selApp = S(lt - 2.0, 22);
  const selAll = 1 - S(lt - 0.5, 22);
  CHIPS.forEach((row, r) => row.forEach((l, c) => {
    const on = l === 'الكل' ? selAll : l === 'الطعام الرئيسي' ? selMain : l === 'المقبلات' ? selApp : 0;
    const tc = l === 'الطعام الرئيسي' ? 0.5 : l === 'المقبلات' ? 2.0 : null;
    h += box(48 + (3 - c) * 188, 222 + r * 62, 180, 54, `border-radius:8px;font-size:23px;background:${mix('#FFFFFF', PUR, on)};color:${mix('#1F1F1F', '#FFFFFF', on)};${tc != null ? scaleP(lt, tc) : ''}`, `<div class="c" style="height:100%">${l}</div>`);
  }));
  h += box(48, 418, 744, 1, 'background:#F0F0F0');
  const setOp = [selAll, selMain, selApp];
  const setT = [-1, 0.5, 2.0];
  SETS.forEach((set, si) => {
    const o = setOp[si];
    if (o < 0.002) return;
    set.forEach((name, i) => {
      const c = i % 4, r = Math.floor(i / 4);
      const kk = si === 0 ? o : clamp(S(lt - setT[si] - 0.03 * i, 20) - (si === 1 ? S(lt - 2.0, 22) : 0), 0, 1);
      const tc = name === 'كباب لحمة' && si === 1 ? 1.0 : name === 'فراخ مشوية' && si === 1 ? 1.75 : name === 'حمص شامي' && si === 2 ? 2.25 : null;
      h += box(48 + (3 - c) * 188, 440 + r * 124, 180, 112, `background:#1E293B;color:#fff;border-radius:8px;font-size:23px;font-weight:700;opacity:${kk};filter:blur(${(1 - kk) * 6}px);transform:scale(${(0.96 + 0.04 * kk) * (1 - 0.06 * (tc != null ? press(lt, tc) : 0))})`,
        `<div class="c" style="height:100%;text-align:center">${name}</div>`);
    });
  });
  return h;
};

R.H = lt => {
  let h = txt(36, 28, 'تغييرات الطلب', 'font-size:30px;font-weight:700') + xIcon(32, 34);
  const cols = [[0, 260, 'المنتج'], [260, 170, 'الكمية السابقة'], [430, 170, 'الكمية الجديدة'], [600, 148, 'التغيير']];
  h += box(36, 90, 748, 56, 'background:#FAFAFA;border-radius:8px 8px 0 0;border-bottom:1px solid #F0F0F0');
  cols.forEach(([r, w, l], i) => { h += box(36 + 748 - r - w, 90, w, 56, `font-size:21px;font-weight:600;${i ? 'text-align:center' : 'text-align:right;padding-right:20px'}`, `<div style="line-height:56px">${l}</div>`); });
  [['كباب لحمة', 2], ['فراخ مشوية', 1], ['حمص شامي', 1]].forEach(([n, q], i) => {
    const k = S(lt - (0.25 + i * 0.125), 22);
    const vals = [n, '0', String(q), `<span style="background:#F6FFED;border:1px solid #B7EB8F;color:#52C41A;border-radius:6px;padding:1px 10px">+${q}</span>`];
    let row = '';
    cols.forEach(([r, w], j) => { row += box(748 - r - w, 0, w, 56, `font-size:22px;${j ? 'text-align:center' : 'text-align:right;padding-right:20px'}`, `<div style="line-height:56px">${vals[j]}</div>`); });
    h += box(36, 146 + i * 58, 748, 58, `border-bottom:1px solid #F0F0F0;opacity:${k};transform:translateY(${(1 - k) * 14}px)`, row);
  });
  h += btn(36, 346, 300, 60, 'pri', 'حفظ وطباعة في المطبخ', 23, lt, 0.75);
  h += btn(348, 346, 140, 60, 'def', 'حفظ فقط', 23);
  return h;
};

R.I = () => `<div class="c" style="position:absolute;inset:0;gap:16px;font-size:28px">${ic('InfoCircleFilled', 32, '#1677FF')}<span>تم إرسال التغييرات للمطبخ</span></div>`;

R.J = lt => {
  let h = box(0, 0, 560, 6, 'background:#3B82F6');
  h += box(0, 6, 560, 162, 'background:rgba(255,255,255,.02)');
  h += txt(28, 22, '<span dir="ltr">#42</span>', 'font-size:64px;font-weight:800;color:#F8FAFC;letter-spacing:-1px');
  const nb = 1 - S(lt - 0.5, 22);
  h += txt(160, 46, 'جديد', `background:#34D399;color:#052E16;font-size:19px;font-weight:800;border-radius:6px;padding:2px 10px;opacity:${nb};transform:scale(${0.8 + 0.2 * nb})`);
  h += txt(28, 108, `${ic('HomeOutlined', 20)}<span>صالة</span>`, 'display:flex;gap:8px;align-items:center;background:rgba(255,255,255,.06);border-radius:8px;padding:4px 12px;font-size:21px;font-weight:700;color:#CBD5E1');
  h += txt(150, 104, 'طاولة صالة - 7', 'font-size:27px;font-weight:800;color:#F8FAFC');
  const secs = 18 + Math.floor(lt);
  h += txtL(28, 24, `<span dir="ltr">00:${String(secs).padStart(2, '0')}</span>`, 'font-size:56px;font-weight:800;color:#F8FAFC');
  h += txtL(36, 96, 'الهدف 10د', 'font-size:19px;font-weight:700;color:#94A3B8');
  const done = [0.75, 1.0, 1.25].map(t => S(lt - t, 24, 0.8));
  const prog = 0.12 + 0.88 * (done[0] + done[1] + done[2]) / 3;
  h += box(0, 168, 560, 6, 'background:rgba(255,255,255,.06)', box(560 * (1 - prog), 0, 560 * prog, 6, 'background:#3B82F6'));
  [['كباب لحمة', 2], ['فراخ مشوية', 1], ['حمص شامي', 1]].forEach(([n, q], i) => {
    const y = 196 + i * 92, d = done[i];
    h += box(560 - 28 - 36, y, 36, 36, `border-radius:8px;border:2px solid ${mix('#3A4556', '#16A34A', d)};background:${mix('#141B27', '#16A34A', d)};color:#fff;${scaleP(lt, [0.75, 1.0, 1.25][i], 0.12)}`, `<div class="c" style="height:100%;opacity:${d};transform:scale(${d})">${ic('CheckOutlined', 22)}</div>`);
    h += box(560 - 80 - 60, y - 10, 60, 56, 'background:#253349;border-radius:10px;color:#F8FAFC;font-size:30px;font-weight:800', `<div class="c" style="height:100%">${q}</div>`);
    h += txt(156, y - 6, n, `font-size:34px;font-weight:700;color:#F8FAFC;opacity:${1 - 0.55 * d}`);
  });
  h += box(0, 492, 560, 228, 'background:rgba(0,0,0,.18);border-top:1px solid rgba(255,255,255,.08)');
  const cnt = done.filter(d => d > 0.5).length;
  h += txt(28, 512, 'تجهيز الأصناف', 'font-size:19px;font-weight:700;color:#94A3B8');
  h += txtL(28, 512, `<span dir="ltr">${cnt} / 3</span>`, `font-size:19px;font-weight:700;color:${cnt === 3 ? '#4ADE80' : '#CBD5E1'}`);
  const s = S(lt - 0.5, 18, 0.9);
  const ackW = 200 * (1 - s);
  if (ackW > 1) h += box(560 - 28 - ackW, 570, ackW, 96, `background:#F59E0B;color:#111827;border-radius:14px;font-size:26px;font-weight:800;overflow:hidden;opacity:${1 - s};${scaleP(lt, 0.5)}`, '<div class="c" style="height:100%;white-space:nowrap">تم الاطلاع</div>');
  const doneW = 290 + 214 * s;
  h += box(28, 570, doneW, 96, `background:#16A34A;color:#fff;border-radius:14px;font-size:30px;font-weight:800;${scaleP(lt, 1.5)}`, '<div class="c" style="height:100%">تم</div>');
  return h;
};

R.K = lt => box(0, 0, 440, 100, scaleP(lt, 0.5, 0.05), `<div class="c" style="width:100%;height:100%;gap:16px;color:#fff;font-size:34px;font-weight:500">${ic('CheckCircleOutlined', 34)}<span>انهاء الطلب</span></div>`);

R.L = lt => {
  let h = txt(40, 30, 'الحساب', 'font-size:32px;font-weight:700') + xIcon(36, 36);
  const g = S(lt - 0.12, 7, 0.95);
  const rows = [['المجموع', 450 * g], ['الخدمة', 54 * g], ['الخصم', 0], ['الاجمالي', 504 * g]];
  rows.forEach(([l, v], i) => {
    const y = 100 + i * 92;
    h += box(600, y, 540, 92, `border:1px solid #F0F0F0;${i ? 'border-top:none;' : 'border-radius:8px 8px 0 0;'}${i === 3 ? 'border-radius:0 0 8px 8px;' : ''}`,
      box(320, 0, 220, 90, 'background:#FAFAFA', txt(24, 26, l, 'font-size:24px;color:#595959')) +
      txt(244, 26, fmt1(v) + ' ج.م', `font-size:26px;${i === 3 ? 'font-weight:700' : ''}`));
  });
  const radio = (x, y, on) => box(x, y, 26, 26, `border-radius:13px;border:2px solid ${on ? PUR : '#D9D9D9'};background:#fff`, on ? box(5, 5, 12, 12, `border-radius:6px;background:${PUR}`) : '');
  h += radio(532, 108, 1) + txt(660, 102, 'الدفع بطريقة واحدة', 'font-size:24px');
  h += radio(532, 154, 0) + txt(660, 148, 'الدفع باكثر من طريقة', 'font-size:24px');
  h += txt(620, 204, 'المبلغ المدفوع' + req, 'font-size:24px');
  const full = S(lt - 0.75, 22);
  h += box(40, 244, 520, 68, `border:1.5px solid ${mix('#D9D9D9', PUR, full)};border-radius:10px`, txt(22, 14, full > 0.5 ? '504' : '0', 'font-size:28px'));
  h += btn(390, 330, 170, 56, 'def', 'المبلغ كامل', 23, lt, 0.75, `color:${mix('#1F1F1F', PUR, full)}`);
  h += txt(620, 410, `المبلغ المتبقي : ${fmt1(Math.max(0, 504 * g * (1 - full)))} ج.م`, 'font-size:24px');
  // payment methods; the dot stretches between فيزا and كاش (two edges, two springs)
  const methods = [['كاش', 545], ['فيزا', 440], ['فيزا طلبات', 300]];
  methods.forEach(([l, cx]) => {
    h += box(cx - 14, 472, 28, 28, 'border-radius:14px;border:2px solid #D9D9D9;background:#fff');
    h += txt(1180 - (cx - 14) + 10, 466, l, 'font-size:24px');
  });
  const lead = sp(lt, 0.5, 440 + 7, 545 + 7, 26, 0.9), trail = sp(lt, 0.5, 440 - 7, 545 - 7, 13, 0.9);
  const ringX = sp(lt, 0.5, 440, 545, 18, 0.9);
  h += box(ringX - 14, 472, 28, 28, `border-radius:14px;border:2px solid ${PUR}`);
  h += box(trail, 479, lead - trail, 14, `border-radius:7px;background:${PUR}`);
  // done button: label -> spinner -> check
  const sp1 = S(lt - 1.0, 30), ck = S(lt - 1.2, 26);
  const inner = ck > 0.02 ? `<span style="opacity:${ck};transform:scale(${ck})" class="c">${ic('CheckOutlined', 30)}</span>` :
    sp1 > 0.02 ? `<span style="transform:rotate(${(lt - 1.0) * 900}deg);display:inline-flex">${ic('LoadingOutlined', 28)}</span>` : 'تم';
  h += btn(460, 560, 100, 60, 'pri', inner, 26, lt, 1.0);
  return h;
};

R.M = () => `<div class="c" style="position:absolute;inset:0;gap:16px;font-size:28px">${ic('CheckCircleFilled', 34, '#52C41A')}<span>تم إنهاء الطلب بنجاح</span></div>`;

const notifHead = lt => {
  const wig = 12 * Math.sin(lt * 34) * Math.exp(-lt * 7);
  return box(640 - 32 - 40, 36, 40, 40, `color:#1890FF;transform:rotate(${wig}deg);transform-origin:50% 10%`, ic('BellOutlined', 40)) +
    txt(92, 34, 'طلب أونلاين جديد', 'font-size:30px;font-weight:700') + xIcon(32, 40);
};
R.N = lt => notifHead(lt);
R.N2 = lt => {
  let h = notifHead(lt + 0.5);
  ['رقم الطلب: 43', 'نوع الطلب: اونلاين دليفري', 'العميل: أحمد محمود', 'الإجمالي: 285 جنيه'].forEach((l, i) => {
    const k = S(lt - 0.04 * i, 22);
    h += txt(92, 100 + i * 50, l, `font-size:24px;opacity:${k};transform:translateY(${(1 - k) * 10}px)`);
  });
  h += btn(390, 316, 160, 54, 'pri', 'عرض الطلب', 22, lt, 0.25);
  return h;
};

R.O = lt => {
  let h = box(24, 24, 812, 84, 'border:1.5px solid #F0F0F0;border-radius:10px');
  h += txt(48, 44, '<span style="color:#8C8C8C">اونلاين دليفري &nbsp;&gt;&nbsp; </span>طلب رقم 43', 'font-size:30px');
  const acc = S(lt - 0.3, 20);
  h += box(16, 14, 150, 36, `background:${mix('#FA8C16', '#1677FF', acc)};color:#fff;border-radius:4px;font-size:20px`,
    `<div class="c" style="position:absolute;inset:0;opacity:${1 - acc}">في الإنتظار</div><div class="c" style="position:absolute;inset:0;opacity:${acc}">قيد التشغيل</div>`);
  const rows = [['نوع الطلب', 'اونلاين دليفري'], ['رقم الطلب', '43'], ['اسم العميل', 'أحمد محمود'], ['رقم العميل', '<span dir="ltr">01012345678</span>'], ['عنوان العميل', 'مدينة نصر، القاهرة'], ['الإجمالي', '285.0 جنيه']];
  rows.forEach(([l, v], i) => {
    const y = 132 + i * 60;
    h += box(24, y, 812, 60, `border:1px solid #F0F0F0;${i ? 'border-top:none' : ''}`,
      box(592, 0, 220, 58, 'background:#FAFAFA', txt(20, 14, l, 'font-size:22px;color:#595959')) + txt(244, 14, v, `font-size:22px;${i === 5 ? 'font-weight:700' : ''}`));
  });
  h += box(616, 520, 220, 64, `border-radius:10px;font-size:23px;background:${mix(PUR, '#F5F5F5', acc)};color:${mix('#FFFFFF', '#BFBFBF', acc)};border:1.5px solid ${mix(PUR, '#D9D9D9', acc)};${scaleP(lt, 0.25)}`,
    `<div class="c" style="height:100%;gap:10px">${ic('CheckCircleOutlined', 24)}<span>قبول الطلب</span></div>`);
  h += btn(384, 520, 220, 64, 'def', `${ic('PrinterOutlined', 24)}<span>طباعة الفاتورة</span>`, 23);
  h += txtL(24, 536, `<span style="display:inline-flex;gap:10px;align-items:center">${ic('CheckCircleFilled', 26, '#52C41A')}تم قبول الطلب بنجاح</span>`, `font-size:22px;opacity:${acc};transform:translateY(${(1 - acc) * 10}px)`);
  return h;
};

const stat = (x, w, label, val, desc, dcol, icon) =>
  box(x, 0, w, 250, '', txt(36, 34, label, 'font-size:22px;color:#595959') + txt(36, 74, val, 'font-size:52px;font-weight:700') +
    txt(36, 168, `<span style="display:inline-flex;gap:10px;align-items:center">${ic(icon, 24)}${desc}</span>`, `font-size:21px;color:${dcol}`));
R.P = lt => stat(0, 600, 'المبيعات', fmtMoney(18924 * S(lt - 0.05, 6, 0.95)) + ' جنيه', 'إجمالي المبيعات المكتملة', '#16A34A', 'DollarCircleOutlined');
R.P2 = lt => {
  const g = S(lt - 0.05, 7, 0.95);
  return box(0, 5, 1240, 250, '',
    stat(827, 413, 'المبيعات', '18,924.00 جنيه', 'إجمالي المبيعات المكتملة', '#16A34A', 'DollarCircleOutlined') +
    box(826, 40, 1, 180, 'background:#F0F0F0') +
    stat(413, 413, 'النقود المدفوعة كاش', fmtMoney(15180 * g) + ' جنيه', 'المدفوعات النقدية', '#3B82F6', 'IdcardOutlined') +
    box(412, 40, 1, 180, 'background:#F0F0F0') +
    stat(0, 413, 'متوسط الفرد', fmtMoney(148 * g) + ' جنيه', '128 فرد في 41 طلب', '#3B82F6', 'TeamOutlined'));
};

const SALES = [620, 980, 1640, 1310, 720, 560, 1080, 1890, 2640, 3420, 2510, 1554];
const ORDERS = [4, 6, 10, 8, 5, 4, 7, 12, 16, 21, 15, 9];
R.Q = lt => {
  let h = txt(40, 30, 'أداء المبيعات حسب الساعة', 'font-size:30px;font-weight:700');
  h += txt(40, 78, 'تحليل المبيعات والطلبات على مدار 24 ساعة', 'font-size:21px;color:#8C8C8C');
  h += box(0, 128, 1240, 1, 'background:#F0F0F0');
  const leg = (c, b, l) => `<span style="display:inline-flex;align-items:center;gap:8px;margin:0 14px"><span style="width:22px;height:14px;border:2px solid ${b};background:${c};border-radius:3px"></span>${l}</span>`;
  h += box(0, 150, 1240, 30, 'text-align:center;font-size:19px;color:#595959', leg('rgba(22,163,74,.15)', '#16A34A', 'المبيعات (ج.م)') + leg('rgba(59,130,246,.5)', '#3B82F6', 'عدد الطلبات'));
  const X0 = 110, X1 = 1150, Y0 = 740, Y1 = 210, step = (X1 - X0) / 12;
  let svg = `<svg width="1240" height="820" style="position:absolute;left:0;top:0;direction:ltr" font-family="Inter" font-size="17" fill="#8C8C8C">`;
  for (let i = 0; i <= 5; i++) {
    const y = Y0 - (Y0 - Y1) * i / 5;
    svg += `<line x1="${X0}" x2="${X1}" y1="${y}" y2="${y}" stroke="#F0F0F0"/>`;
    svg += `<text x="${X0 - 14}" y="${y + 6}" text-anchor="end">${(i * 800).toLocaleString('en-US')}</text>`;
    svg += `<text x="${X1 + 14}" y="${y + 6}">${i * 5}</text>`;
  }
  const hov = S(lt - 0.5, 22);
  ORDERS.forEach((o, i) => {
    const k = S(lt - 0.08 - i * 0.025, 16, 0.85);
    const bh = (Y0 - Y1) * (o / 25) * k;
    const x = X0 + step * i + step / 2 - 24;
    const on = i === 9 ? hov : 0;
    svg += `<rect x="${x}" y="${Y0 - bh}" width="48" height="${Math.max(0, bh)}" fill="rgba(59,130,246,${0.45 + 0.35 * on})" stroke="#3B82F6" stroke-width="2"/>`;
    svg += `<text x="${X0 + step * i + step / 2}" y="${Y0 + 30}" text-anchor="middle">${12 + i}:00</text>`;
  });
  const pts = SALES.map((s, i) => [X0 + step * i + step / 2, Y0 - (Y0 - Y1) * (s / 4000)]);
  let d = 'M' + pts.map(p => p.join(',')).join(' L');
  let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const lk = S(lt - 0.22, 7, 0.95);
  svg += `<path d="${d}" fill="none" stroke="#16A34A" stroke-width="4" stroke-linejoin="round" stroke-dasharray="${len}" stroke-dashoffset="${len * (1 - lk)}"/>`;
  pts.forEach(([x, y], i) => { const kk = clamp((lk * len - (i / 11) * len) / 30, 0, 1); svg += `<circle cx="${x}" cy="${y}" r="${5 * kk}" fill="#16A34A"/>`; });
  svg += '</svg>';
  h += svg;
  // tooltip
  const tx = X0 + step * 9.5 - 300, ty = 250;
  h += box(tx, ty, 260, 128, `background:rgba(0,0,0,.82);border-radius:8px;color:#fff;opacity:${hov};transform:translateY(${(1 - hov) * 8}px)`,
    txt(18, 10, '21:00', 'font-size:20px;font-weight:700') + txt(18, 46, 'المبيعات (ج.م): 3,420', 'font-size:19px') + txt(18, 82, 'عدد الطلبات: 21', 'font-size:19px'));
  return h;
};

R.R = lt => box(0, 0, 400, 96, scaleP(lt, 0.25), '<div class="c" style="height:100%;font-size:32px">انهاء الشيفت</div>');
R.S = lt => txt(36, 38, ic('ExclamationCircleFilled', 32, '#FAAD14'), '') + txt(84, 32, 'هل انت متأكد؟', 'font-size:28px;font-weight:600') +
  btn(36, 128, 100, 56, 'pri', 'نعم', 23, lt, 0.25) + btn(148, 128, 90, 56, 'def', 'لا', 23);
R.Tm = lt => {
  const ty = [0.05, 0.15, 0.25, 0.35], s = '1004';
  let n = 0; ty.forEach(t => { if (lt >= t) n++; });
  return txt(36, 28, 'انهاء الشيفت', 'font-size:30px;font-weight:700') + xIcon(32, 34) +
    txt(36, 96, 'النقدية الفعلية' + req, 'font-size:24px') +
    box(36, 136, 568, 72, `border:1.5px solid ${n ? PUR : '#D9D9D9'};border-radius:10px`, txt(22, 16, s.slice(0, n), 'font-size:30px;font-weight:500')) +
    btn(36, 248, 120, 62, 'pri', 'تم', 26, lt, 0.5);
};

// ---------- tracks ----------
const geomKeys = {};
['W', 'H', 'r', 'sh'].forEach(p => (geomKeys[p] = SEQ.map(([t, s]) => [t, G[s][p]])));
const colKeys = {};
['bg', 'bd'].forEach(p => [0, 1, 2].forEach(c => (colKeys[p + c] = SEQ.map(([t, s]) => [t, hex(G[s][p])[c]]))));
const CAM = SEQ.map(([t, s]) => [t, camOf(s), 720, 720]).filter(k => k[0] !== 6.0);
{
  const L = pt('G', 420, 506), Rr = pt('G', 1048, 520), Top = pt('G', 1000, 330);
  CAM.push([6.0, 1.0, 720, 720], [6.3, 1.3, L[0], L[1]], [7.2, 1.45, Rr[0], Rr[1]], [7.6, 1.3, L[0], L[1]], [8.3, 1.3, Top[0], Top[1]]);
  CAM.sort((a, b) => a[0] - b[0]);
}
const camKeys = CAM.map(k => [k[0], k[1]]), camXKeys = CAM.map(k => [k[0], k[2]]), camYKeys = CAM.map(k => [k[0], k[3]]);
const darkKeys = [[10.0, 1], [11.75, 0]];

const els = {};
function seek(tr) {
  tr = ((tr % window.TREAL) + window.TREAL) % window.TREAL;
  let t = toStory(tr);
  t = ((t % T) + T) % T;
  if (!els.shape) ['bg', 'cam', 'shape', 'content', 'cursor', 'logo'].forEach(id => (els[id] = document.getElementById(id)));
  const W = cyc(geomKeys.W, t, 16, 0.84), H = cyc(geomKeys.H, t, 16, 0.84), r = cyc(geomKeys.r, t, 16, 0.84), sh = cyc(geomKeys.sh, t, 18, 0.9);
  const col = p => `rgb(${[0, 1, 2].map(c => Math.round(clamp(cyc(colKeys[p + c], t, 28, 0.97), 0, 255))).join(',')})`;
  const cam = cyc(camKeys, t, 12, 0.9);
  const dark = clamp(cyc(darkKeys, t, 14, 0.95), 0, 1);
  els.bg.style.background = mix('#F9FAFB', '#090C12', dark);
  els.logo.style.opacity = 1 - dark * 0.85;
  const ccx = cyc(camXKeys, t, 12, 0.9), ccy = cyc(camYKeys, t, 12, 0.9);
  els.cam.style.transformOrigin = '0 0';
  els.cam.style.transform = `translate(${720 - ccx * cam}px,${720 - ccy * cam}px) scale(${cam})`;
  Object.assign(els.shape.style, {
    left: 720 - W / 2 + 'px', top: 720 - H / 2 + 'px', width: W + 'px', height: H + 'px', borderRadius: r + 'px',
    background: col('bg'), border: `1.5px solid ${col('bd')}`,
    boxShadow: `0 1px 2px rgba(16,24,40,${0.05 * sh}), 0 12px 32px rgba(16,24,40,${0.07 * sh})`,
  });
  // content layers
  let html = '';
  const n = SEQ.length;
  for (let i = 0; i < n; i++) {
    const [t0, s] = SEQ[i];
    const t1 = SEQ[(i + 1) % n][0] + (i === n - 1 ? T : 0);
    const keys = [[t0 + 0.05, 1], [t1 - 0.07, 0]].map(([a, v]) => [((a % T) + T) % T, v]).sort((a, b) => a[0] - b[0]);
    const op = clamp(cyc(keys, t, 30, 0.95), 0, 1);
    if (op < 0.003) continue;
    let lt = t - t0; if (lt < -1) lt += T; if (lt > T - 1) lt -= T;
    const g = G[s];
    html += `<div class="layer" style="width:${g.W}px;height:${g.H}px;margin-left:${-g.W / 2}px;margin-top:${-g.H / 2}px;opacity:${op};filter:blur(${((1 - op) * 10).toFixed(2)}px);transform:scale(${0.97 + 0.03 * op})">${R[s](lt)}</div>`;
  }
  els.content.innerHTML = html;
  // cursor (counter-scaled so it keeps its size while the camera zooms)
  const cx = cyc(curKeysX, t, 22, 0.97), cy = cyc(curKeysY, t, 22, 0.97);
  let p = 0;
  CLICKS.forEach(c => { p = Math.max(p, press(t, c[0]), press(t + T, c[0]), press(t - T, c[0])); });
  window.__cur = [cx, cy];
  const touch = clamp(cyc(touchKeys, t, 18, 0.95), 0, 1);
  const k = 1 / cam;
  els.cursor.style.transform = `translate(${cx}px,${cy}px) scale(${k * (1 - 0.16 * p)})`;
  els.cursor.style.transformOrigin = '0 0';
  els.cursor.innerHTML =
    `<svg width="44" height="44" viewBox="0 0 44 44" style="position:absolute;left:-4px;top:-2px;opacity:${1 - touch}"><path d="M6 3 L6 33 L13.5 26 L19 38.5 L24.5 36 L19.2 24 L29.5 24 Z" fill="#111" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg>` +
    `<div style="position:absolute;left:-30px;top:-30px;width:60px;height:60px;border-radius:30px;background:rgba(255,255,255,${0.32 + 0.3 * p});border:2px solid rgba(255,255,255,.7);opacity:${touch};transform:scale(${1 - 0.2 * p})"></div>`;
}
window.seek = seek;
window.T = window.TREAL;
window.ready = (async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); seek(0); return true; })();
