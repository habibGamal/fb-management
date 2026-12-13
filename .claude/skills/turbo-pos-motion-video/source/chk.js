const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file:///tmp/mv/index.html'); await p.evaluate(() => window.ready);
  const r = await p.evaluate(() => { const out=[]; for (const c of CLICKS) { seek(toReal(c[0])); const m=[0,...window.__cur]; const [X,Y]=pt(c[1],c[2],c[3]); out.push([c[0], Math.round(Math.hypot(+m[1]-X, +m[2]-Y))]); } return out; });
  console.log(r.filter(x=>x[1]>6).map(x=>x.join(':')).join(' ') || 'all on target'); await b.close(); })();
