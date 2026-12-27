// node render.js <frames-dir> [t1 t2 ...]  renders every frame, or only stills at the given seconds
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [dir, ...at] = process.argv.slice(2), FPS = 60, DUR = 20, WORKERS = 4;
(async () => {
  fs.mkdirSync(dir, { recursive: true });
  const list = at.length ? at.map(t => Math.round(t * FPS)) : [...Array(FPS * DUR).keys()];
  const browser = await chromium.launch(); let next = 0;
  await Promise.all([...Array(WORKERS)].map(async () => {
    const page = await browser.newPage();
    page.on('pageerror', e => { console.error(e); process.exit(1); });
    await page.goto('file://' + path.join(__dirname, 'edit.html')); await page.evaluate('ready');
    while (next < list.length) {
      const i = list[next++];
      const b = await page.evaluate(i => { frame(i); return document.getElementById('c').toDataURL('image/jpeg', .96).split(',')[1]; }, i);
      fs.writeFileSync(path.join(dir, String(i).padStart(5, '0') + '.jpg'), Buffer.from(b, 'base64'));
    }
  }));
  await browser.close();
})();
