// Lance les treize parties du test en parallèle (environ 30 s). `node par.js 6` en lance une seule.
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
fs.mkdirSync(path.join(__dirname, 'captures'), { recursive: true });
const run = j => new Promise(r => spawn(process.execPath, ['par.js', String(j)], { cwd: __dirname, stdio: 'inherit' }).on('exit', r));
Promise.all(Array.from({ length: 13 }, (_, i) => i).map(run)).then(codes => {
  const ok = codes.every(c => c === 0);
  console.log(ok ? 'TOUT EST TERMINE (verifier que les listes "erreurs" sont vides)' : 'ECHEC');
  process.exit(ok ? 0 : 1);
});
