// node art.js <out-dir>  draws the flat pictures the points copy, reusing the scenes in ../edit.html
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2], b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, '../edit.html')); await p.evaluate('ready');
  const save = async (name, js) => fs.writeFileSync(path.join(out, name + '.png'), Buffer.from((await p.evaluate(js)).split(',')[1], 'base64'));
  await save('pic', `made.pic.toDataURL()`);
  await save('ids', `(() => { const c = document.createElement('canvas'); c.width = JX * JS; c.height = JY * JS; const x = c.getContext('2d');
    for (const q of pieces) { const s = document.createElement('canvas'); s.width = s.height = JS + 2 * JT; const y = s.getContext('2d'); y.drawImage(q.img, 0, 0);
      y.globalCompositeOperation = 'source-in'; y.fillStyle = 'rgb(' + (q.x * 20 + 10) + ',' + (q.y * 30 + 10) + ',0)'; y.fillRect(0, 0, 999, 999); x.drawImage(s, q.x * JS - JT, q.y * JS - JT); } return c.toDataURL(); })()`);
  const crop = t => `(() => { g.save(); computer(${t}); g.restore(); const c = document.createElement('canvas'); c.width = 1100; c.height = 860; c.getContext('2d').drawImage(cv, -70, -110); return c.toDataURL(); })()`;
  await save('boot', crop(1.1)); await save('desk', crop(3.7));
  await b.close();
})();
