// Fabrique les icônes (puppeteer-core doit être installé dans tests/) : node tools/icones.js
const A = require('../js/art.js'), path = require('path'), pp = require('../tests/node_modules/puppeteer-core');
(async () => {
  const b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true }), p = await b.newPage();
  for (const s of [180, 192, 512]) { await p.setViewport({ width: s, height: s }); await p.setContent(`<body style="margin:0;width:100vw;height:100vh;overflow:hidden;background:radial-gradient(circle at 75% 20%,#2a9d94,#14506a 40%,#0d1a2b 85%)"><svg viewBox="0 0 100 100" style="position:absolute;inset:0"><circle cx="18" cy="24" r="1.500" fill="#fff"/><circle cx="84" cy="60" r="1.300" fill="#fff"/><circle cx="30" cy="10" r="1" fill="#ffd166"/><path d="M14 78h72v22H14z" fill="#ffd166"/><path d="M22 72h14v7H22zM43 72h14v7H43zM64 72h14v7H64z" fill="#ffd166"/></svg><div style="position:absolute;left:24%;top:16%;width:52%">${A.boulon('joie')}</div>`); await p.screenshot({ path: path.join(__dirname, `../icons/icon-${s}.png`) }); }
  await b.close();
})();
