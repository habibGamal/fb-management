const { chromium } = require('playwright');
const [,, wi, wn, fps, sub, dir, W, H] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1440 }, deviceScaleFactor: 1 });
  await p.goto('file:///tmp/mv/index.html'); await p.evaluate(() => window.ready);
  const F = Math.round(22 * +fps), SUB = +sub;
  for (let f = +wi; f < F; f += +wn) {
    for (let k = 0; k < SUB; k++) {
      const t = (f + (k - (SUB - 1) / 2) / SUB) / +fps;
      await p.evaluate(t => seek(t), t);
      await p.screenshot({ path: `${dir}/sub_${String(f * SUB + k).padStart(6, '0')}.jpg`, type: 'jpeg', quality: 93 });
    }
  }
  await b.close();
})();
