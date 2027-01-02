// Lance les parties du test, trois à la fois (la 3D est lourde). `node part.js techno1` en lance une seule.
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
fs.mkdirSync(path.join(__dirname, 'captures'), { recursive: true });
const parts = process.argv.slice(2).length ? process.argv.slice(2) : ['logique', ...['techno', 'bio', 'enquete', 'langue', 'nombre', 'temps'].flatMap(w => [1, 2, 3, 4].map(i => w + i)), 'gestes', 'gestes2', 'gestes3', 'quiz', 'reprise', 'ecrans', 'station', 'tailles', 'tailles2', 'tailles3', 'horsligne', 'essais', 'enchaine'], bad = [];
const run = p => new Promise(r => { const t = Date.now(), c = spawn(process.execPath, ['part.js', p], { cwd: __dirname, stdio: 'inherit' }); c.on('exit', c => { console.log(`${c ? 'ECHEC' : 'ok   '} ${p} (${((Date.now() - t) / 1000).toFixed(0)} s)`); if (c) bad.push(p); r(); }); });
(async () => { await Promise.all([0, 1, 2].map(async () => { while (parts.length) await run(parts.shift()); })); console.log(bad.length ? 'ECHEC : ' + bad.join(', ') : 'TOUT EST BON'); process.exit(bad.length ? 1 : 0); })();
