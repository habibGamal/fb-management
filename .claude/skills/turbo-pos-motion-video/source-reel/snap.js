const { chromium } = require('playwright');
const times = process.argv[2].split(',').map(Number), out = process.argv[3];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:8123/index.html'); await p.evaluate(() => window.ready);
  for (const t of times) {
    await p.evaluate(async t => { seek(t); await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); }, t);
    await p.screenshot({ path: `${out}/s_${t.toFixed(2)}.jpg`, type: 'jpeg', quality: 80 });
  }
  await b.close();
})();
