const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
 await p.goto('file:///tmp/mv2/index.html'); await p.evaluate(() => window.ready);
 require('fs').writeFileSync('/tmp/mv2/events.json', JSON.stringify(await p.evaluate(() => window.EVENTS))); await b.close(); })();
