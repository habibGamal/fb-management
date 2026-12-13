const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1440,height:1440}});
  await p.goto('file:///tmp/mv/index.html'); await p.evaluate(() => window.ready);
  console.log('T', await p.evaluate(() => window.T));
  for (const t of [0, 22, 7.0, 18.0]) { await p.evaluate(t => seek(t), t); await p.screenshot({ path: `/tmp/mv/out/L_${t}.jpg`, type:'jpeg' }); }
  await b.close(); })();
