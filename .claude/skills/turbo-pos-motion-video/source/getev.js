const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file:///tmp/mv/index.html'); const ev = await p.evaluate(() => window.EVENTS);
  require('fs').writeFileSync('/tmp/mv/events.json', JSON.stringify(ev)); console.log(ev.length); await b.close(); })();
