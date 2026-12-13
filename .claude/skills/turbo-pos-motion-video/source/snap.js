const { chromium } = require('playwright');
(async () => {
  const times = process.argv.slice(2).map(Number);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1440 }, deviceScaleFactor: 1 });
  const errs=[]; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
  await p.goto('file:///tmp/mv/index.html'); await p.evaluate(() => window.ready);
  for (const t of times) { await p.evaluate(t => seek(t), t); await p.screenshot({ path: `/tmp/mv/out/s_${t.toFixed(3)}.jpg`, type: 'jpeg', quality: 85 }); }
  console.log(errs.join('\n') || 'ok');
  await b.close();
})();
