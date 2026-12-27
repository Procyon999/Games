// Fabrique les icônes de l'application (puppeteer-core doit être installé dans tests/) : node tools/icones.js
const P = require('../js/portraits.js'), D = require('../js/data.js'), path = require('path'), pp = require('../tests/node_modules/puppeteer-core');
(async () => {
  const b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true }), o = D.person('odette');
  for (const s of [180, 192, 512]) { const p = await b.newPage(); await p.setViewport({ width: s, height: s }); await p.setContent(`<body style="margin:0"><svg viewBox="0 0 100 100" width="${s}" height="${s}" style="display:block"><rect width="100" height="100" fill="#1f4654"/>${[...Array(12).keys()].map(i => `<path d="M50 56L${50 + 90 * Math.cos(i * Math.PI / 6)} ${56 + 90 * Math.sin(i * Math.PI / 6)}L${50 + 90 * Math.cos((i + 0.5) * Math.PI / 6)} ${56 + 90 * Math.sin((i + 0.5) * Math.PI / 6)}Z" fill="#dfae4e" opacity=".3"/>`).join('')}<g transform="translate(9 17) scale(.83)">${P.draw(o.look, 'f', '')}</g></svg>`); await p.screenshot({ path: path.join(__dirname, `../icons/icon-${s}.png`) }); }
  await b.close();
})();
