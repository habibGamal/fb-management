const { chromium } = require('playwright');
const [,, wi, wn, fps, dir] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('http://127.0.0.1:8123/index.html'); await p.evaluate(() => window.ready);
  const F = Math.round(31.16 * +fps);
  for (let f = +wi; f < F; f += +wn) {
    await p.evaluate(async t => { seek(t); await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); }, f / +fps);
    await p.screenshot({ path: `${dir}/f_${String(f).padStart(6, '0')}.jpg`, type: 'jpeg', quality: 92 });
  }
  await b.close();
})();
