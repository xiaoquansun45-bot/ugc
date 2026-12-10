// usage: node stills.js outdir t1 t2 ...   -> renders PNG stills at given seconds
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [out, ...ts] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto('file://' + path.resolve(__dirname, 'index.html'));
  await page.evaluate(() => window.ready);
  for (const t of ts) {
    const b64 = await page.evaluate(t => { window.renderTime(+t); return document.getElementById('c').toDataURL('image/jpeg', 0.85).split(',')[1]; }, t);
    fs.writeFileSync(path.join(out, `t${String(t).padStart(6, '0')}.jpg`), Buffer.from(b64, 'base64'));
  }
  if (errs.length) console.log('ERRORS:\n' + errs.join('\n'));
  await browser.close();
})();
