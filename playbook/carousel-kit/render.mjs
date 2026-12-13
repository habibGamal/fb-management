// Render a Turbo POS carousel from a JSON spec to 1080x1350 JPEG slides.
//
//   node playbook/carousel-kit/render.mjs <spec.json> [outDir]
//
// outDir defaults to media/YYYY-MM/<spec name without .json>/ in the repo.
// Also writes a contact sheet (all slides side by side) to the temp folder for review.
// Spec format and slide types: playbook/formats/carousel.md.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const KIT = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(KIT, '..', '..');
const [specArg, outArg] = process.argv.slice(2);
if (!specArg) {
  console.error('usage: node render.mjs <spec.json> [outDir]');
  process.exit(1);
}
const specPath = path.resolve(specArg);
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
const month = new Date().toISOString().slice(0, 7);
const outDir = path.resolve(outArg || path.join(ROOT, 'media', month, path.basename(specPath, '.json')));
fs.mkdirSync(outDir, { recursive: true });

const fontDir = path.join(KIT, 'node_modules/@fontsource/alexandria/files');
if (!fs.existsSync(fontDir)) {
  console.error(`fonts missing: run "npm install" in ${KIT}`);
  process.exit(1);
}
const font = (w) => `@font-face{font-family:Alex;font-weight:${w};src:url(${pathToFileURL(
  path.join(fontDir, `alexandria-arabic-${w}-normal.woff2`))}) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E;}
@font-face{font-family:Alex;font-weight:${w};src:url(${pathToFileURL(
  path.join(fontDir, `alexandria-latin-${w}-normal.woff2`))}) format('woff2');}`;

const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// **word** in any text becomes an orange highlight, ~~word~~ a red one.
const rich = (s = '') => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<mark>$1</mark>')
  .replace(/~~(.+?)~~/g, '<mark class="red">$1</mark>')
  .replace(/\n/g, '<br>');
const img = (p) => pathToFileURL(path.isAbsolute(p) ? p : path.join(ROOT, p)).href;
const logo = img(path.join(KIT, 'assets/turbo_logo.png'));

const MARK = { x: '<i class="mk x">✕</i>', check: '<i class="mk ok">✓</i>' };

const body = {
  hook: (s) => `
    ${s.kicker ? `<div class="kicker">${rich(s.kicker)}</div>` : ''}
    ${s.number ? `<div class="big ${s.tone || 'red'}">${esc(s.number)}</div>` : ''}
    <h1 class="${s.number ? '' : 'huge'}">${rich(s.title)}</h1>
    ${s.sub ? `<p class="sub">${rich(s.sub)}</p>` : ''}`,
  text: (s) => `
    ${s.step ? `<div class="step">${esc(s.step)}</div>` : ''}
    <h2>${rich(s.title)}</h2>
    ${(s.body || []).map((l) => `<p class="line">${rich(l)}</p>`).join('')}`,
  stat: (s) => `
    ${s.step ? `<div class="step">${esc(s.step)}</div>` : ''}
    <div class="label">${rich(s.label)}</div>
    <div class="card statcard"><div class="big ${s.tone || 'ink'}">${esc(s.value)}</div>
      ${s.unit ? `<div class="unit">${esc(s.unit)}</div>` : ''}</div>
    ${s.note ? `<p class="sub">${rich(s.note)}</p>` : ''}`,
  list: (s) => `
    ${s.step ? `<div class="step">${esc(s.step)}</div>` : ''}
    <h2>${rich(s.title)}</h2>
    <ul>${(s.items || []).map((it, i) => {
      const o = typeof it === 'string' ? { text: it } : it;
      const m = MARK[o.mark] || `<i class="mk n">${o.mark ?? i + 1}</i>`;
      return `<li>${m}<span>${rich(o.text)}</span></li>`;
    }).join('')}</ul>`,
  compare: (s) => `
    <h2>${rich(s.title)}</h2>
    <div class="cmp">
      ${[['before', 'x'], ['after', 'check']].map(([k, mk]) => `
        <div class="card col ${k}"><div class="colhead">${esc(s[k].label)}</div>
          ${(s[k].items || []).map((t) => `<div class="row">${MARK[mk]}<span>${rich(t)}</span></div>`).join('')}
        </div>`).join('')}
    </div>`,
  screen: (s) => `
    ${s.step ? `<div class="step">${esc(s.step)}</div>` : ''}
    <h2 class="tight">${rich(s.title)}</h2>
    <div class="card shot"><div class="shotin"><img src="${img(s.image)}">
      ${s.highlight ? `<div class="hl" style="left:${s.highlight.x}%;top:${s.highlight.y}%;width:${s.highlight.w}%;height:${s.highlight.h}%"></div>` : ''}
    </div></div>
    ${s.caption ? `<p class="sub">${rich(s.caption)}</p>` : ''}`,
  cta: (s) => `
    <img class="ctalogo" src="${logo}">
    <h2>${rich(s.title)}</h2>
    ${s.body ? `<p class="sub">${rich(s.body)}</p>` : ''}
    <div class="btn">${esc(s.button || 'ابعتلنا رسالة')}</div>`,
};

const css = `
${[500, 700, 800, 900].map(font).join('\n')}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#ccc;font-family:Alex,sans-serif;color:#1B1A17}
.slide{width:1080px;height:1350px;background:#F4F1EA;position:relative;overflow:hidden;direction:rtl;
  padding:120px 84px 150px;display:flex;flex-direction:column;justify-content:center;gap:34px}
.slide.dark{background:#1B1A17;color:#F4F1EA}
.top{position:absolute;top:48px;right:84px;left:84px;display:flex;justify-content:space-between;align-items:center;
  font-weight:700;font-size:30px;opacity:.75}
.foot{position:absolute;bottom:52px;right:84px;left:84px;display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:28px}
.foot img{height:54px}
.dark .foot img{filter:invert(1) hue-rotate(180deg)}
.swipe{background:#F7931E;color:#1B1A17;border:4px solid #1B1A17;border-radius:999px;padding:10px 26px;font-weight:800;box-shadow:6px 6px 0 #1B1A17}
h1{font-weight:900;font-size:88px;line-height:1.25}
h1.huge{font-size:104px}
h2{font-weight:900;font-size:70px;line-height:1.3}
h2.tight{font-size:58px}
.kicker,.label{font-weight:800;font-size:40px;opacity:.8}
.sub{font-weight:700;font-size:42px;line-height:1.55;opacity:.85}
.line{font-weight:700;font-size:46px;line-height:1.6}
mark{background:#F7931E;color:#1B1A17;padding:0 12px;border-radius:10px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
mark.red{background:#D7263D;color:#fff}
.big{font-weight:900;font-size:210px;line-height:1.05;font-variant-numeric:tabular-nums;direction:ltr;text-align:right}
.big.red{color:#D7263D}.big.orange{color:#F7931E}.big.ink{color:inherit}
.unit{font-weight:800;font-size:48px}
.step{align-self:flex-start;background:#F7931E;color:#1B1A17;font-weight:900;font-size:44px;border:5px solid #1B1A17;
  border-radius:18px;padding:6px 26px;box-shadow:8px 8px 0 #1B1A17}
.card{background:#fff;border:6px solid #1B1A17;border-radius:28px;box-shadow:14px 14px 0 #1B1A17;color:#1B1A17}
.statcard{padding:40px 50px}
ul{list-style:none;display:flex;flex-direction:column;gap:30px}
li{display:flex;gap:28px;align-items:flex-start;font-weight:700;font-size:46px;line-height:1.45}
.mk{flex:none;width:72px;height:72px;border-radius:18px;border:5px solid #1B1A17;display:grid;place-items:center;
  font-style:normal;font-weight:900;font-size:40px;background:#fff;color:#1B1A17}
.mk.x{background:#D7263D;color:#fff}.mk.ok{background:#F7931E}.mk.n{background:#F7931E}
.cmp{display:flex;gap:34px}
.col{flex:1;padding:34px 30px;display:flex;flex-direction:column;gap:26px}
.col.before{background:#F4F1EA}
.colhead{font-weight:900;font-size:46px;border-bottom:5px solid #1B1A17;padding-bottom:16px}
.row{display:flex;gap:18px;align-items:flex-start;font-weight:700;font-size:36px;line-height:1.45}
.row .mk{width:56px;height:56px;font-size:30px;border-width:4px;border-radius:14px}
.shot{padding:18px}
.shotin{position:relative;border-radius:14px;overflow:hidden;border:3px solid #1B1A17}
.shotin img{display:block;width:100%}
.hl{position:absolute;border:8px solid #F7931E;border-radius:16px;box-shadow:0 0 0 9999px rgba(27,26,23,.35)}
.ctalogo{height:110px;align-self:flex-start}
.btn{align-self:flex-start;background:#F7931E;border:6px solid #1B1A17;border-radius:22px;box-shadow:12px 12px 0 #1B1A17;
  font-weight:900;font-size:54px;padding:22px 48px;color:#1B1A17}
`;

const slides = spec.slides.map((s, i) => {
  const n = spec.slides.length;
  const dark = s.dark ?? (s.type === 'hook' && i === 0 && spec.darkHook !== false);
  const right = i === 0 ? `<span class="swipe">اسحب ←</span>` : `<span>${i + 1}/${n}</span>`;
  return `<section class="slide ${dark ? 'dark' : ''}">
    <div class="top"><span>${esc(spec.series || 'Turbo POS')}</span>${right}</div>
    ${body[s.type](s)}
    <div class="foot"><img src="${logo}"><span dir="ltr">${esc(spec.handle || '@turbo.software01')}</span></div>
  </section>`;
});

const html = `<!doctype html><html lang="ar"><head><meta charset="utf-8"><style>${css}</style></head>
<body>${slides.join('\n')}</body></html>`;
const htmlPath = path.join(outDir, '.carousel.html');
fs.writeFileSync(htmlPath, html);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(htmlPath).href);
await page.evaluate(() => document.fonts.ready);
const els = await page.$$('.slide');
const files = [];
for (let i = 0; i < els.length; i++) {
  // Warn when content overflows the safe area (text pushed off the slide).
  const over = await els[i].evaluate((el) => el.scrollHeight > el.clientHeight + 1);
  if (over) console.warn(`! slide ${i + 1} overflows: shorten its text`);
  const f = path.join(outDir, `${String(i + 1).padStart(2, '0')}.jpg`);
  await els[i].screenshot({ path: f, type: 'jpeg', quality: 90 });
  files.push(f);
}
// Contact sheet for review.
await page.setViewportSize({ width: 1080, height: 1350 });
const thumbs = files.map((f) => `<img src="${pathToFileURL(f).href}" style="width:270px;height:337px;margin:4px">`).join('');
await page.setContent(`<body style="margin:0;background:#888;display:flex;flex-wrap:wrap;width:${278 * Math.min(files.length, 5)}px">${thumbs}</body>`);
await page.setViewportSize({ width: 278 * Math.min(files.length, 5), height: 345 * Math.ceil(files.length / 5) });
const contact = path.join(os.tmpdir(), path.basename(outDir) + '-contact.jpg');
await page.screenshot({ path: contact, type: 'jpeg', quality: 80 });
await browser.close();
fs.unlinkSync(htmlPath);
console.log('contact sheet: ' + contact);
console.log(files.map((f) => path.relative(ROOT, f)).join('\n'));
