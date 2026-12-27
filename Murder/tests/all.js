// Lance toutes les parties du test en parallèle (environ 30 s). `node part.js actions` en lance une seule.
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
fs.mkdirSync(path.join(__dirname, 'captures'), { recursive: true });
const parts = [...[0, 1, 2, 3, 4, 5, 6, 7].map(k => 'histoire' + k), 'ecrans1', 'ecrans2', 'ecrans3', 'actions', 'libre', 'tailles', 'musique', 'horsligne', 'logique'], bad = [];
const run = p => new Promise(r => { const t = Date.now(); spawn(process.execPath, ['part.js', p], { cwd: __dirname, stdio: 'inherit' }).on('exit', c => { console.log(`${c ? 'ECHEC' : 'ok   '} ${p} (${((Date.now() - t) / 1000).toFixed(0)} s)`); if (c) bad.push(p); r(); }); });
(async () => { await Promise.all(Array.from({ length: Math.max(2, Math.min(8, os.cpus().length - 2)) }).map(async () => { while (parts.length) await run(parts.shift()); })); console.log(bad.length ? 'ECHEC : ' + bad.join(', ') : 'TOUT EST BON'); process.exit(bad.length ? 1 : 0); })();
