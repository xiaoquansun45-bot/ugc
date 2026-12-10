// usage: [MARKS=0,22,...,273] node render.js <startFrame> <endFrame(exclusive)> <out.mp4>
// Renders frames headlessly from index.html and encodes them with ffmpeg (H.264, light film grain).
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
(async () => {
  const [a, b, out] = process.argv.slice(2); const s = +a, e = +b;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', err => { console.error('PAGE ERROR', err); process.exit(1); });
  await page.goto('file://' + path.resolve(__dirname, 'index.html') + (process.env.MARKS ? '?marks=' + process.env.MARKS : ''));
  await page.evaluate(() => window.ready);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
    '-vf', 'noise=c0s=6:c0f=t+u,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-tune', 'grain',
    '-g', '60', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = s; f < e; f++) {
    const b64 = await page.evaluate(f => { window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', 0.95).slice(23); }, f);
    if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - s) % 300 === 0) console.log(`[${out}] frame ${f} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log(`[${out}] done ${e - s} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
})();
