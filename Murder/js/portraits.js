/* Portraits dessinés par le code, dans un carré de 100 x 100.
   Un portrait est décrit par une ligne : « s1 rond;h:raie brun;b:fine;c:smoking #26304a;e:mi »
   s0 à s5 teint, puis visage (rond, fin, long, carre) ; h cheveux et couleur ; b moustache ; f barbe ; g lunettes ;
   t chapeau et couleur ; c vêtement et couleur ; x bijou ; n nez ; m:rouge lèvres ; e regard (doux, vif, mi, triste, chat).
   Humeur (2e argument) : rien, « ruse » (coupable), « mort » (victime), « choc ». */
(function (root) {
  'use strict';
  const SKIN = [['#f7d9c4', '#e0ab90', '#c98a72'], ['#f0c5a2', '#d3976f', '#b87654'], ['#e2ab7f', '#bf7f55', '#9c6040'], ['#c68a5e', '#9f6440', '#7f4b2f'], ['#e8c08e', '#c5935f', '#a37243'], ['#8c5a3c', '#673d27', '#4b2a1a']];
  const HAIR = { noir: ['#25222b', '#4a4658'], brun: ['#4a2d1e', '#7a5036'], chatain: ['#7b5030', '#a97848'], blond: ['#d3a24a', '#f2d384'], roux: ['#b4501f', '#e08443'], gris: ['#8d8e98', '#bfc1ca'], blanc: ['#d9dbe2', '#ffffff'], rouge: ['#a3202e', '#de4a52'] };
  const INK = '#2b1a16';
  const SHAPE = { rond: [20.5, 60, 15, 71], fin: [17.5, 56, 8, 72], long: [17.5, 60, 11, 75], carre: [19.5, 64, 15, 72] };

  function shade(hex, k) { // k < 0 assombrit, k > 0 éclaircit
    const v = parseInt(hex.slice(1), 16), f = c => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
    return '#' + [v >> 16, v >> 8 & 255, v & 255].map(c => f(c).toString(16).padStart(2, '0')).join('');
  }
  const P = (d, fill, more) => `<path d="${d}" fill="${fill || 'none'}"${more || ''}/>`;
  const L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c || INK}" stroke-width="${w || 1.2}"/>`;
  const C = (x, y, r, fill, more) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${more || ''}/>`;
  const E = (x, y, a, b, fill, more) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}"${more || ''}/>`;
  const NO = ' stroke="none"';

  function parse(look) {
    const o = {}; look.split(';').forEach((s, i) => { if (!i) { const [a, b] = s.split(' '); o.skin = SKIN[+a[1]]; o.shape = SHAPE[b]; } else { const [k, v] = s.split(':'), [a, b] = v.split(' '); o[k] = a; o[k + 'c'] = b; } });
    return o;
  }

  function clothes(o) {
    const c = o.cc || '#444a5c', d = shade(c, -0.28), l = shade(c, 0.18), body = 'M9 101C9 86 24 81 39 77L61 77C76 81 91 86 91 101Z';
    const base = (f, e) => P(body, f) + P('M70 80C82 84 91 88 91 101L76 101C78 92 76 85 70 80Z', e || shade(f, -0.2), NO);
    const shirt = f => P('M39 77L50 101L61 77L56 74L44 74Z', f || '#f4efe4');
    const lapel = (f, w) => P(`M39 76L${31 - (w || 0)} 86L37 88L48 101L50 101Z`, f) + P(`M61 76L${69 + (w || 0)} 86L63 88L52 101L50 101Z`, f);
    const bow = (f, y) => P(`M50 ${y}L40 ${y - 5}L40 ${y + 5}ZM50 ${y}L60 ${y - 5}L60 ${y + 5}Z`, f) + C(50, y, 2.3, shade(f, -0.2));
    const tie = f => P('M47.500 80L52.500 80L51.500 84L54 101L46 101L48.500 84Z', f);
    const col = f => P('M43 74L50 83L40 87L36 77Z', f) + P('M57 74L50 83L60 87L64 77Z', f);
    switch (o.c) {
      case 'smoking': return base(c) + shirt() + lapel(d) + bow('#15131a', 82) + C(50, 93, 1.1, INK, NO);
      case 'soutane': return base(c) + P('M42 74H58L57 80H43Z', '#f6f2ea') + [88, 95].map(y => C(50, y, 1.2, l, NO)).join('');
      case 'tablier': return base('#efe6d6') + P('M34 83L40 78L42 87H58L60 78L66 83L69 101H31Z', c) + L('M40 87H60', d);
      case 'col': return base(c) + col('#f6efe2') + C(50, 88, 1.2, l, NO) + C(50, 95, 1.2, l, NO);
      case 'veste': return base(c) + shirt('#efe5d2') + tie(shade(c, -0.45)) + lapel(l);
      case 'gilet': return base('#f0e9da') + P('M30 82L41 78L50 96L59 78L70 82L68 101H32Z', c) + bow('#7a2f36', 82);
      case 'noeud': return base(c) + shirt() + lapel(d) + bow(o.cc === '#c9a032' ? '#c4353f' : '#c9973a', 82);
      case 'robe': return base(o.skin[0], o.skin[1]) + P('M9 101C9 89 19 84 27 81C31 93 40 97 50 97C60 97 69 93 73 81C81 84 91 89 91 101Z', c) + L('M27 81C31 93 40 97 50 97C60 97 69 93 73 81', l, 1.6);
      case 'chale': return base(c) + P('M39 77L50 92L61 77L56 74L44 74Z', o.skin[1]) + L('M39 77L50 93L61 77', l, 3) + L('M22 88L40 101M78 88L60 101', d, 1.6);
      case 'pull': return base(c) + P('M39 76C44 82 56 82 61 76L62 81C56 88 44 88 38 81Z', l) + [22, 32, 68, 78].map(x => L(`M${x} 90V101`, d, 1)).join('');
      case 'impermeable': return base(c) + shirt('#e9e2d2') + tie('#5a3240') + lapel(l, 6) + P('M43 73L38 71L30 82L38 85L48 80Z', l) + P('M57 73L62 71L70 82L62 85L52 80Z', l);
      case 'chemise': return base(c) + col(l) + L('M50 84V101', d) + C(52, 91, 1, '#fff', NO);
      case 'casaque': return base(c) + [[24, 92], [40, 96], [60, 96], [76, 92]].map(([x, y]) => P(`M${x} ${y - 7}L${x + 6} ${y}L${x} ${y + 7}L${x - 6} ${y}Z`, '#f3ead6', NO)).join('') + P('M41 74H59L58 81H42Z', '#f3ead6');
      case 'dompteur': return base(c) + P('M40 74H60L59 81H41Z', '#e3b341') + [86, 92, 98].map(y => L(`M34 ${y}H66`, '#e3b341', 2.2)).join('') + E(18, 88, 8, 4, '#e3b341') + E(82, 88, 8, 4, '#e3b341');
      case 'pyjama': return base(c) + [16, 26, 36, 64, 74, 84].map(x => L(`M${x} 85V101`, '#eef4ff', 2)).join('') + col('#eef4ff');
      case 'lavalliere': return base(c) + shirt() + lapel(l) + P('M50 80L38 78L41 90L50 83L59 90L62 78Z', '#8a2f3c') + P('M48 83L43 100L50 92L57 100L52 83Z', '#8a2f3c');
      case 'marin': return base('#f4f1e8', '#d6d3ca') + [84, 90, 96].map(y => L(`M${22 - (y - 84)} ${y + 3}C36 ${y} 64 ${y} ${78 + (y - 84)} ${y + 3}`, '#2f5488', 2.6)).join('') + P('M41 75C46 81 54 81 59 75L61 79C55 86 45 86 39 79Z', '#2f5488');
      case 'commissaire': return base('#3d4152') + shirt() + tie('#5f8a3a') + P('M39 77L46 101H36L31 84Z', '#6d7086') + P('M61 77L54 101H64L69 84Z', '#6d7086') + lapel('#2c2f3d') + P('M70 93l4-5 4 5-4 5z', '#7fa844');
      case 'brigadier': return base('#2c3f6b') + P('M40 74H60L59 82H41Z', '#22315a') + [[44, 88], [56, 88], [44, 96], [56, 96]].map(([x, y]) => C(x, y, 1.7, '#e8c25a')).join('') + L('M15 90L31 83M85 90L69 83', '#e8c25a', 2.4);
    }
    return base(c);
  }

  function hairBack(o, w) {
    const [h, l] = HAIR[o.hc] || HAIR.brun, a = 50 - w, b = 50 + w;
    switch (o.h) {
      case 'long': return P(`M${a - 4} 36C${a - 7} 60 ${a - 8} 74 ${a - 5} 86C${a + 6} 90 ${b - 6} 90 ${b + 5} 86C${b + 8} 74 ${b + 7} 60 ${b + 4} 36Z`, h);
      case 'carre': return P(`M${a - 4} 34C${a - 8} 48 ${a - 7} 60 ${a - 4} 67C${a + 4} 70 ${b - 4} 70 ${b + 4} 67C${b + 7} 60 ${b + 8} 48 ${b + 4} 34Z`, h);
      case 'chignon': return C(50, 13, 9.5, h) + L('M44 11C47 7 53 7 56 11', l, 1.4);
      case 'cran': return P(`M${a - 3} 34C${a - 9} 44 ${a - 5} 50 ${a - 7} 57C${a - 6} 66 ${a + 4} 66 ${a + 8} 62H${b - 8}C${b - 4} 66 ${b + 6} 66 ${b + 7} 57C${b + 5} 50 ${b + 9} 44 ${b + 3} 34Z`, h);
      case 'afro': return C(50, 33, 30, h) + L('M28 24C32 14 42 9 52 9', l, 2);
      case 'tresse': return P(`M${b - 2} 58C${b + 8} 66 ${b + 3} 72 ${b + 7} 78C${b + 9} 86 ${b + 2} 94 ${b - 2} 96C${b - 6} 90 ${b - 6} 82 ${b - 5} 76C${b - 8} 70 ${b - 6} 62 ${b - 2} 58Z`, h) + L(`M${b - 5} 68L${b + 4} 72M${b - 6} 77L${b + 6} 81M${b - 5} 86L${b + 5} 89`, l, 1.6);
      case 'boucles': return [[a - 5, 40], [a - 5, 50], [b + 5, 40], [b + 5, 50], [a - 2, 30], [b + 2, 30]].map(([x, y]) => C(x, y, 7, h)).join('');
    }
    return '';
  }

  function hairFront(o, w, hat) {
    const [h, l] = HAIR[o.hc] || HAIR.brun, a = 50 - w, b = 50 + w;
    const cap = line => P(`M${a - 2} 45C${a - 6} 12 ${b + 6} 12 ${b + 2} 45L${b - 1.5} 37${line}${a + 1.5} 37Z`, h);
    const sides = P(`M${a - 1.5} 47L${a - 2.5} 33L${a + 4} 32L${a + 2} 41Z`, h) + P(`M${b + 1.5} 47L${b + 2.5} 33L${b - 4} 32L${b - 2} 41Z`, h);
    switch (o.h) {
      case 'chauve': return P(`M${a + 5} 24C${a + 8} 19 ${a + 14} 17 ${a + 17} 17`, 'none', ` stroke="#fff" stroke-width="2.600" opacity=".45"`);
      case 'couronne': return P(`M${a - 2} 49C${a - 8} 44 ${a - 6} 31 ${a + 1} 28L${a + 3} 38Z`, h) + P(`M${b + 2} 49C${b + 8} 44 ${b + 6} 31 ${b - 1} 28L${b - 3} 38Z`, h);
    }
    if (hat && o.h !== 'boucles') return sides;
    switch (o.h) {
      case 'raie': return cap(`C${b - 5} 30 ${b - 16} 30 ${a + 11} 24C${a + 8} 30 ${a + 4} 31 `) + L(`M${a + 12} 23C${a + 18} 20 ${b - 8} 20 ${b - 1} 29`, l, 1.5) + L(`M${a + 14} 19C${a + 20} 17 ${b - 8} 17 ${b - 3} 24`, l, 1);
      case 'court': return cap(`C${b - 6} 28 ${b - 13} 32 50 28C${a + 13} 32 ${a + 6} 28 `) + L(`M${a + 6} 23C${a + 12} 17 50 17 54 19`, l, 1.6);
      case 'banane': return cap(`C${b - 6} 28 ${b - 12} 28 50 28C${a + 12} 28 ${a + 6} 28 `) + P(`M${a + 1} 28C${a} 8 ${b - 2} 3 ${b + 3} 18C${b + 2} 27 ${b - 10} 29 ${a + 1} 28Z`, h) + L(`M${a + 7} 21C${a + 12} 12 ${b - 8} 9 ${b - 2} 17`, l, 1.8);
      case 'dresse': return P(`M${a - 2} 44L${a - 7} 30L${a - 1} 28L${a - 4} 15L${a + 7} 18L${a + 9} 5L50 14L${b - 8} 4L${b - 6} 17L${b + 5} 13L${b + 1} 28L${b + 7} 30L${b + 2} 44L${b - 2} 34C${b - 8} 28 ${a + 8} 28 ${a + 2} 34Z`, h) + L(`M${a + 6} 24L${a + 8} 15M50 24V17M${b - 7} 24L${b - 6} 14`, l, 1.4);
      case 'boucles': return hat ? '' : [[a + 1, 24], [a + 9, 17], [50, 14], [b - 9, 17], [b - 1, 24]].map(([x, y]) => C(x, y, 7.5, h) + L(`M${x - 3} ${y - 1}C${x - 2} ${y - 5} ${x + 2} ${y - 5} ${x + 3} ${y - 2}`, l, 1.2)).join('');
      case 'afro': return cap(`C${b - 5} 27 ${a + 5} 27 `);
      case 'cran': return cap(`C${b - 1} 28 ${b - 9} 35 ${b - 13} 27C${b - 18} 33 ${a + 10} 30 ${a + 11} 24C${a + 8} 31 ${a + 5} 32 `) + L(`M${a + 13} 22C${a + 19} 26 ${b - 14} 17 ${b - 8} 23S${b} 27 ${b + 1} 33M${a + 14} 17C50 21 ${b - 12} 13 ${b - 4} 20`, l, 1.6);
      case 'carre': return cap(`C${b - 3} 33 ${a + 3} 33 `) + P(`M${a - 2} 38C${a - 5} 50 ${a - 4} 58 ${a + 1} 64C${a + 4} 56 ${a + 1} 46 ${a + 2} 36Z`, h) + P(`M${b + 2} 38C${b + 5} 50 ${b + 4} 58 ${b - 1} 64C${b - 4} 56 ${b - 1} 46 ${b - 2} 36Z`, h) + L(`M${a + 5} 26C${a + 10} 18 ${b - 10} 18 ${b - 5} 26`, l, 1.8);
      case 'bigoudis': return cap(`C${b - 5} 29 ${a + 5} 29 `) + [[a + 3, 19], [a + 12, 12], [b - 12, 12], [b - 3, 19]].map(([x, y]) => `<rect x="${x - 6}" y="${y - 4}" width="12" height="8" rx="4" fill="#e79ab4"/>` + L(`M${x - 2} ${y - 4}V${y + 4}M${x + 2} ${y - 4}V${y + 4}`, '#b35f7e', 1)).join('');
      case 'long': case 'tresse': case 'chignon': return cap(`C${b - 3} 30 ${b - 14} 27 50 21C${a + 14} 27 ${a + 3} 30 `) + L(`M48 18C${a + 12} 20 ${a + 5} 25 ${a + 1} 32M52 18C${b - 12} 20 ${b - 5} 25 ${b - 1} 32`, l, 1.5);
    }
    return '';
  }

  function hat(o, w) {
    const c = o.tc || '#4a4650', d = shade(c, -0.3), l = shade(c, 0.2), a = 50 - w, b = 50 + w;
    const dome = (top, y, f) => P(`M${a - 1} ${y}C${a - 2} ${top} ${b + 2} ${top} ${b + 1} ${y}Z`, f);
    const brim = (y, r, h, f) => E(50, y, r, h, f);
    switch (o.t) {
      case 'toque': return P(`M${a + 1} 29L${a} 17C${a - 11} 14 ${a - 4} 0 ${a + 8} 4C${a + 14} -5 ${b - 14} -5 ${b - 8} 4C${b + 4} 0 ${b + 11} 14 ${b} 17L${b - 1} 29C${b - 8} 26 ${a + 8} 26 ${a + 1} 29Z`, '#fdfbf5') + L(`M${a + 1} 21C${a + 8} 18 ${b - 8} 18 ${b - 1} 21M43 15V9M57 15V9`, '#c9c6bd', 1.3);
      case 'casquette': return P(`M${a - 3} 29C${a - 9} 8 ${b + 9} 8 ${b + 3} 29Z`, c) + P(`M${a - 1} 25H${b + 1}L${b + 2} 31H${a - 2}Z`, d) + P(`M${a} 30C${a + 6} 25 ${b - 6} 25 ${b} 30C${b - 2} 37 ${a + 2} 37 ${a} 30Z`, '#1d1a22') + C(50, 24, 2.6, '#e3b341') + L(`M${a + 3} 17C${a + 9} 12 50 11 54 12`, l, 1.6);
      case 'colonial': return dome(2, 28, '#e2cfa2') + brim(28.5, w + 11, 5, '#cdb780') + L(`M${a} 24C${a + 9} 21 ${b - 9} 21 ${b} 24`, '#8a6a38', 3);
      case 'bonnet': return dome(2, 31, c) + `<rect x="${a - 3}" y="25" width="${2 * w + 6}" height="8" rx="4" fill="${l}"/>` + C(50, 7, 5, '#f4ecdc');
      case 'bibi': return P(`M${a + 5} 25C${a + 8} 9 ${b - 3} 6 ${b + 3} 19C${b - 6} 24 ${b - 18} 26 ${a + 5} 25Z`, c) + P(`M${b - 6} 14C${b + 3} 2 ${b + 12} 2 ${b + 13} -1C${b + 13} 9 ${b + 6} 17 ${b - 3} 18Z`, l) + C(b - 6, 17, 3, '#e3b341');
      case 'feutre': return P(`M${a + 1} 26C${a - 1} 10 ${a + 9} 4 50 9C${b - 9} 4 ${b + 1} 10 ${b - 1} 26Z`, c) + P(`M${a} 21C${a + 9} 18 ${b - 9} 18 ${b} 21L${b} 27H${a}Z`, d) + P(`M${a - 11} 27C${a} 21 ${b} 21 ${b + 11} 27C${b + 4} 34 ${a - 4} 34 ${a - 11} 27Z`, c) + L(`M${a - 7} 27C${a + 3} 24 ${b - 3} 24 ${b + 7} 27`, l, 1.3);
      case 'foulard': return P(`M${a - 3} 40C${a - 8} 8 ${b + 8} 8 ${b + 3} 40C${b - 1} 28 ${a + 1} 28 ${a - 3} 40Z`, c) + [[a + 6, 22], [50, 16], [b - 6, 22], [a + 13, 25], [b - 13, 25]].map(([x, y]) => C(x, y, 1.7, '#fff3dc', NO)).join('') + P(`M50 14L41 5L45 15ZM50 14L59 5L55 15Z`, l);
      case 'melon': return dome(0, 26, c) + `<rect x="${a - 1}" y="20" width="${2 * w + 2}" height="6" fill="${d}"/>` + P(`M${a - 9} 24C${a} 30 ${b} 30 ${b + 9} 24C${b + 6} 33 ${a - 6} 33 ${a - 9} 24Z`, c) + L(`M${a + 4} 15C${a + 8} 8 48 7 50 7`, l, 2);
      case 'paille': return dome(5, 26, '#e6c36a') + L(`M${a} 22H${b}`, '#a83c36', 4) + brim(27.5, w + 13, 5.5, '#e6c36a') + L(`M${a - 8} 28C${a + 4} 31 ${b - 4} 31 ${b + 8} 28M${a + 6} 15L${b - 6} 15`, '#b88f38', 1);
      case 'bombe': return dome(2, 31, c) + P(`M${a - 1} 31C${a + 6} 26 ${b - 6} 26 ${b + 1} 31C${b - 3} 38 ${a + 3} 38 ${a - 1} 31Z`, '#1d1a22') + C(50, 9, 2, '#f0c74a') + L(`M${a + 4} 20C${a + 7} 12 45 9 47 9`, '#fff', 1.6);
      case 'tyrolien': return P(`M${a + 1} 26C${a + 3} 9 ${b - 12} 2 ${b - 5} 9C${b - 1} 15 ${b - 1} 20 ${b - 1} 26Z`, '#5a7046') + P(`M${a} 21H${b}V27H${a}Z`, '#33412a') + brim(28, w + 9, 4.5, '#5a7046') + P(`M${b - 5} 22C${b + 4} 16 ${b + 5} 4 ${b + 11} 0C${b + 13} 11 ${b + 7} 20 ${b - 1} 25Z`, '#c4502f');
      case 'nuit': return P(`M${a - 2} 29C${a - 2} 6 ${b - 6} 1 ${b + 9} 14C${b + 15} 20 ${b + 15} 32 ${b + 12} 40C${b + 9} 32 ${b + 6} 27 ${b + 2} 29Z`, c) + C(b + 12, 43, 4.5, '#fff') + `<rect x="${a - 3}" y="25" width="${2 * w + 6}" height="7" rx="3.500" fill="#fff"/>` + L(`M${a + 9} 13L${b + 6} 21`, '#eef4ff', 2.4);
      case 'cloche': return P(`M${a - 5} 37C${a - 8} 4 ${b + 8} 4 ${b + 5} 37C${b - 3} 28 ${a + 3} 28 ${a - 5} 37Z`, c) + L(`M${a - 4} 28C${a + 6} 20 ${b - 6} 20 ${b + 4} 28`, d, 4) + C(b - 3, 24, 5, l) + C(b - 3, 24, 2, d);
      case 'beret': return P(`M${a - 6} 25C${a - 13} 10 ${a + 12} 3 50 5C${b - 4} 5 ${b + 11} 11 ${b + 4} 22C${b} 28 ${a + 2} 31 ${a - 6} 25Z`, c) + L('M50 5L52 0', c, 2.4) + L(`M${a} 15C${a + 6} 9 46 9 50 9`, l, 1.6);
      case 'marin': return P(`M${a - 1} 21C${a - 8} 11 ${a + 6} 6 50 6C${b - 6} 6 ${b + 8} 11 ${b + 1} 21Z`, '#f7f4ec') + `<rect x="${a}" y="19" width="${2 * w}" height="10" rx="2" fill="#2a4676"/>` + C(50, 5, 4, '#cc3a3a') + L(`M${a + 6} 24H${b - 6}`, '#e3b341', 1.6);
      case 'kepi': return P(`M${a} 27L${a + 2} 8C${a + 9} 4 ${b - 9} 4 ${b - 2} 8L${b} 27Z`, '#2c3f6b') + E(50, 8, w - 2, 3.5, '#3d5490') + L(`M${a + 1} 21H${b - 1}`, '#e8c25a', 2) + P(`M${a} 27C${a + 6} 23 ${b - 6} 23 ${b} 27C${b - 2} 35 ${a + 2} 35 ${a} 27Z`, '#15131a') + C(50, 15, 3, '#e8c25a');
    }
    return '';
  }

  function face(o, w, mood, g) {
    const s = o.skin, dx = w * 0.43, y = 45, browC = (HAIR[o.hc] || HAIR.brun)[0], f = g === 'f';
    let out = '';
    // joues, yeux
    out += E(50 - dx - 2, 55, 4.2, 2.6, '#e0604a', NO + ' opacity=".22"') + E(50 + dx + 2, 55, 4.2, 2.6, '#e0604a', NO + ' opacity=".22"');
    [-1, 1].forEach(k => {
      const x = 50 + k * dx, X = v => (x + k * v).toFixed(1); // X : du nez vers l'oreille
      if (mood === 'mort') { out += L(`M${X(-3.6)} ${y - 3}L${X(3.6)} ${y + 3}M${X(3.6)} ${y - 3}L${X(-3.6)} ${y + 3}`, INK, 2); }
      else {
        const wide = o.e === 'vif' || mood === 'choc' ? 1.25 : 1, up = (4.4 * wide), cat = o.e === 'chat' ? 1.5 : 0, sad = o.e === 'triste' ? 1.3 : 0;
        out += P(`M${X(-4.6)} ${y + 1}C${X(-3)} ${y - up} ${X(3)} ${y - up} ${X(5)} ${y + sad - cat}C${X(3)} ${y + 3.6} ${X(-2.5)} ${y + 3.6} ${X(-4.6)} ${y + 1}Z`, '#fffdf8', NO);
        const ex = mood === 'ruse' ? 1.6 : 0.3;
        out += C((x + ex).toFixed(1), y + 0.2, 2.7, mood === 'ruse' ? '#6a3a1e' : ['#5a3a22', '#3f6a7a', '#4f7040'][(o.h || '').length % 3], NO) + C((x + ex).toFixed(1), y + 0.2, 1.5, '#17100e', NO) + C((x + ex - 1).toFixed(1), y - 0.9, 0.8, '#fff', NO);
        if (o.e === 'mi' || o.e === 'triste' || mood === 'ruse') out += P(`M${X(-5)} ${y + 0.6}C${X(-3)} ${y - up - 0.6} ${X(3)} ${y - up - 0.6} ${X(5.3)} ${y + sad}C${X(3)} ${y - 1.6} ${X(-2)} ${y - 1.9} ${X(-5)} ${y + 0.6}Z`, s[1], NO) + L(`M${X(-4.8)} ${y + 0.2}C${X(-2)} ${y - 2} ${X(3)} ${y - 1.7} ${X(5.2)} ${y + sad}`, INK, 1.5);
        else out += L(`M${X(-4.8)} ${y + 1}C${X(-3)} ${y - up} ${X(3)} ${y - up} ${X(5.2)} ${y + sad - cat}`, INK, 1.7);
        if (f) out += L(`M${X(4.6)} ${y - 0.6 - cat}L${X(7)} ${y - 2.6 - cat}M${X(3.4)} ${y - 2.2 - cat * 0.6}L${X(5)} ${y - 4.6 - cat}`, INK, 1.2);
        out += L(`M${X(-3)} ${y + 4.6}C${X(-1)} ${y + 5.8} ${X(2)} ${y + 5.6} ${X(4)} ${y + 4.2}`, s[2], 0.8);
      }
      // sourcils
      const by = y - (f ? 8.2 : 8), t = mood === 'ruse' ? [3.2, -1.6] : mood === 'choc' ? [-2.5, -1.5] : o.e === 'triste' || mood === 'mort' ? [-1.8, 1.8] : o.e === 'mi' ? [0.6, -0.4] : [0, 0.8];
      out += L(`M${X(-5)} ${by + t[0] + 0.8}C${X(-1.5)} ${by + (t[0] + t[1]) / 2 - 1.6} ${X(2)} ${by + (t[0] + t[1]) / 2 - 1.6} ${X(6)} ${by + t[1] + 1}`, browC, f ? 1.5 : 2.6);
    });
    // nez
    const ny = o.shape[3] > 73 ? 58 : 57;
    if (o.n === 'clown') out += C(50, ny - 1, 5.2, '#d8343a') + C(48.2, ny - 2.8, 1.5, '#fff', NO + ' opacity=".7"');
    else if (o.n === 'gros' || o.n === 'clairon') out += P(`M47.500 46C46 52 44 54 44 57C44 61 56 61 56 57C56 54 54 52 52.500 46`, o.n === 'clairon' ? '#d9705c' : s[0], NO) + P(`M52 47C54 53 56 54 56 57C56 60.500 50 60.600 48 60C53 59 53 54 52 47Z`, o.n === 'clairon' ? '#b34d42' : s[1], NO) + L('M44.200 56C43.600 60 48 60.400 50 60.300C52 60.400 56.400 60 55.800 56', s[2], 1.3);
    else if (o.n === 'long') out += P(`M51 44C53 52 56 58 54 62C52 64.500 48 64 46.500 62C51 62 52 56 51 44Z`, s[1], NO) + L('M46 60.500C46.600 63.500 52 65 54.600 61', s[2], 1.3);
    else if (o.n === 'fin') out += L('M51.500 46C52.600 51 53.600 55 52.600 57.500C51.600 58.600 49.500 58.400 48.500 57.800', s[2], 1.3);
    else out += P('M51 46C53 52 54.600 55 53.600 58C52 60 49 59.600 47 58.600C51 58 51.600 53 51 46Z', s[1], NO) + L('M46.600 57C47 59.600 52 60.600 54 57.600', s[2], 1.2);
    // bouche
    const my = o.shape[3] - 8.2 + (o.n === 'long' ? 0.8 : 0), lip = o.m === 'rouge' ? '#c22f3c' : f ? '#bd6257' : s[2];
    if (mood === 'choc') out += E(50, my, 3.4, 3.8, '#5a1f22');
    else if (mood === 'mort') out += L(`M44 ${my}C47 ${my - 2} 53 ${my + 2} 56 ${my}`, INK, 1.4) + P(`M51 ${my + 0.4}C50.500 ${my + 6} 56 ${my + 6} 55.500 ${my + 0.4}Z`, '#df6f74');
    else if (mood === 'ruse') out += P(`M42.500 ${my}C47 ${my + 2.4} 54 ${my + 1} 58.500 ${my - 3.4}C57.500 ${my + 4} 47 ${my + 5} 42.500 ${my}Z`, '#fff') + L(`M57 ${my - 4.600}L59.600 ${my - 2.600}`, INK, 1.2);
    else if (f || o.m) out += P(`M44.200 ${my}C46.500 ${my - 2.2} 48.500 ${my - 2.4} 50 ${my - 1.3}C51.500 ${my - 2.4} 53.500 ${my - 2.2} 55.800 ${my}C53 ${my + 3.4} 47 ${my + 3.4} 44.200 ${my}Z`, lip, NO) + L(`M44.200 ${my}C47 ${my + (o.e === 'triste' ? -1 : 0.9)} 53 ${my + (o.e === 'triste' ? -1 : 0.9)} 55.800 ${my}`, '#5a1f22', 0.9);
    else if (o.e === 'triste') out += L(`M44.500 ${my + 1}C47 ${my - 1.6} 53 ${my - 1.6} 55.500 ${my + 1}`, INK, 1.5);
    else if (o.e === 'mi') out += L(`M44.500 ${my}H55.500`, INK, 1.5) + L(`M47.500 ${my + 2.8}H52.500`, s[1], 1.2);
    else out += L(`M43.500 ${my - 0.8}C46.500 ${my + 2.2} 53.500 ${my + 2.2} 56.500 ${my - 0.8}`, INK, 1.5);
    // moustache
    const hc = (HAIR[o.hc] || HAIR.brun), mm = my - 2.6;
    if (o.b === 'fine') out += L(`M50 ${mm - 0.6}C47 ${mm - 1.4} 44 ${mm} 41.500 ${mm + 1.4}M50 ${mm - 0.6}C53 ${mm - 1.4} 56 ${mm} 58.500 ${mm + 1.4}`, hc[0], 2);
    if (o.b === 'brosse') out += P(`M41 ${mm + 2.600}C41 ${mm - 3} 46 ${mm - 3.4} 50 ${mm - 2.6}C54 ${mm - 3.4} 59 ${mm - 3} 59 ${mm + 2.600}C54 ${mm + 1} 46 ${mm + 1} 41 ${mm + 2.600}Z`, hc[0]) + L(`M45 ${mm - 1}L44.500 ${mm + 1}M50 ${mm - 1.500}V${mm + 0.800}M55 ${mm - 1}L55.500 ${mm + 1}`, hc[1], 0.8);
    if (o.b === 'guidon') out += P(`M50 ${mm - 1.8}C45 ${mm - 4} 41 ${mm + 3} 34 ${mm - 4}C35 ${mm + 5} 45 ${mm + 4} 50 ${mm + 1}C55 ${mm + 4} 65 ${mm + 5} 66 ${mm - 4}C59 ${mm + 3} 55 ${mm - 4} 50 ${mm - 1.8}Z`, hc[0]);
    if (o.b === 'gauloise') out += P(`M50 ${mm - 2.4}C44 ${mm - 4.6} 38 ${mm} 38 ${mm + 10}C42 ${mm + 8} 45 ${mm + 3} 50 ${mm + 1}C55 ${mm + 3} 58 ${mm + 8} 62 ${mm + 10}C62 ${mm} 56 ${mm - 4.6} 50 ${mm - 2.4}Z`, hc[0]) + L(`M46 ${mm - 1}C43 ${mm} 41 ${mm + 4} 40.500 ${mm + 6}M54 ${mm - 1}C57 ${mm} 59 ${mm + 4} 59.500 ${mm + 6}`, hc[1], 0.9);
    // lunettes
    if (o.g === 'rondes') out += [-1, 1].map(k => C(50 + k * dx, y + 0.5, 7, '#cfe6ee', ' fill-opacity=".28" stroke="#3a2a20" stroke-width="1.700"')).join('') + L(`M${50 - dx + 7} ${y}C49 ${y - 2} 51 ${y - 2} ${50 + dx - 7} ${y}`, '#3a2a20', 1.7);
    if (o.g === 'demi') out += [-1, 1].map(k => P(`M${50 + k * dx - 6} ${y + 2}H${50 + k * dx + 6}C${50 + k * dx + 6} ${y + 9} ${50 + k * dx - 6} ${y + 9} ${50 + k * dx - 6} ${y + 2}Z`, '#cfe6ee', ' fill-opacity=".35" stroke="#b08a3a" stroke-width="1.500"')).join('') + L(`M${50 - dx + 6} ${y + 3}H${50 + dx - 6}`, '#b08a3a', 1.5);
    if (o.g === 'papillon') out += [-1, 1].map(k => { const X = v => 50 + k * dx + k * v; return P(`M${X(-6)} ${y - 2}L${X(9)} ${y - 6}C${X(9)} ${y + 5} ${X(5)} ${y + 6} ${X(0)} ${y + 6}C${X(-5)} ${y + 6} ${X(-6)} ${y + 3} ${X(-6)} ${y - 2}Z`, '#cfe6ee', ' fill-opacity=".25" stroke="#a02c4a" stroke-width="2"'); }).join('') + L(`M${50 - dx + 6} ${y - 1}H${50 + dx - 6}`, '#a02c4a', 2);
    if (o.g === 'aviateur') out += L(`M${50 - w - 2} 27H${50 + w + 2}`, '#5a4030', 5) + [-1, 1].map(k => C(50 + k * dx, 27, 7.5, '#8fc4d0', ' stroke="#c99a3a" stroke-width="2.200"') + L(`M${50 + k * dx - 4} 26L${50 + k * dx - 1} 22.500`, '#fff', 1.4)).join('');
    return out;
  }

  function beard(o, w) {
    const h = HAIR[o.hc] || HAIR.brun, a = 50 - w, b = 50 + w, ch = o.shape[3];
    if (o.f === 'pleine') return P(`M${a - 0.500} 45C${a - 2} 62 ${a + 3} ${ch + 7} 50 ${ch + 9}C${b - 3} ${ch + 7} ${b + 2} 62 ${b + 0.500} 45L${b - 3} 53C${b - 8} 56 56 ${ch - 13} 50 ${ch - 12.500}C44 ${ch - 13} ${a + 8} 56 ${a + 3} 53Z`, h[0]) + L(`M${a + 5} 62C${a + 7} ${ch} 44 ${ch + 4} 46 ${ch + 5}M${b - 5} 62C${b - 7} ${ch} 56 ${ch + 4} 54 ${ch + 5}`, h[1], 1.2);
    if (o.f === 'bouc') return P(`M43.500 ${ch - 5}C46 ${ch - 3.500} 54 ${ch - 3.500} 56.500 ${ch - 5}C56.500 ${ch + 4} 52 ${ch + 7} 50 ${ch + 10}C48 ${ch + 7} 43.500 ${ch + 4} 43.500 ${ch - 5}Z`, h[0]) + L(`M50 ${ch - 1}V${ch + 6}`, h[1], 1);
    return '';
  }

  /* Rend le contenu SVG du portrait (sans la balise svg). `bg` : couleur du fond, ou null. */
  function draw(look, g, mood, bg) {
    const o = parse(look), [w, a, j, ch] = o.shape, s = o.skin, l = 50 - w, r = 50 + w;
    let out = bg ? `<rect width="100" height="100" fill="${bg}" stroke="none"/>` + E(50, 104, 58, 60, '#fff', NO + ' opacity=".13"') : '';
    out += `<g stroke="${INK}" stroke-width="1.500" stroke-linejoin="round" stroke-linecap="round">`;
    out += hairBack(o, w) + P(`M42 62V78C44 84 56 84 58 78V62Z`, s[1]) + clothes(o);
    out += E(l - 0.5, 48, 3.4, 5.2, s[0]) + E(r + 0.5, 48, 3.4, 5.2, s[1]);
    if (o.x === 'boucles') out += C(l - 1, 56.5, 2.4, '#e8c04a') + C(r + 1, 56.5, 2.4, '#e8c04a');
    out += P(`M${l} 40C${l} 13 ${r} 13 ${r} 40C${r} ${a} ${50 + j} ${ch} 50 ${ch}C${50 - j} ${ch} ${l} ${a} ${l} 40Z`, s[0]);
    out += P(`M${r - 0.8} 34C${r} ${a} ${50 + j} ${ch - 0.8} 51 ${ch - 0.8}C${50 + j - 4} ${ch - 4} ${r - 5} ${a - 2} ${r - 5} 34Z`, s[1], NO + ' opacity=".75"');
    out += beard(o, w) + face(o, w, mood, g) + hairFront(o, w, !!o.t);
    if (o.t) out += E(50, 32, w, 3, '#2b1a16', NO + ' opacity=".18"') + hat(o, w);
    if (o.x === 'perles') out += [-13, -8, -3, 3, 8, 13].map(x => C(50 + x, 83 + (13 - Math.abs(x)) * 0.42, 2.3, '#fbf4e6')).join('');
    if (o.x === 'bandeau') out += L(`M${l - 1} 31C${l + 8} 26 ${r - 8} 26 ${r + 1} 31`, '#f6f2ea', 4.6) + L(`M${l + 1} 30.500C${l + 9} 26 ${r - 9} 26 ${r - 1} 30.500`, '#c4353f', 1.2);
    if (mood === 'mort') out += [[22, 20], [50, 5], [78, 20]].map(([x, y]) => P(`M${x} ${y - 6}l1.800 4 4.200.500-3.200 2.800 1 4.200-3.800-2.200-3.800 2.200 1-4.200-3.200-2.800 4.200-.500z`, '#f4cf55')).join('');
    return out + '</g>';
  }
  // artichaut masqué : le professeur, tant qu'on ne sait pas qui il est
  function masked(bg) {
    let out = `<rect width="100" height="100" fill="${bg || '#26351f'}" stroke="none"/><g stroke="${INK}" stroke-width="1.600" stroke-linejoin="round">` + P('M9 101C9 86 24 81 39 77H61C76 81 91 86 91 101Z', '#1d1a22') + P('M39 76L30 60L46 72ZM61 76L70 60L54 72Z', '#2f2a38') + P('M50 82L40 77V87ZM50 82L60 77V87Z', '#7fa844');
    [[62, 30, '#5d7f35'], [52, 26, '#6d9340'], [41, 21, '#7da64a'], [31, 15, '#93bd59']].forEach(([y, w, c], i) => { for (let k = -2; k <= 2; k++) { const x = 50 + k * w * 0.42; out += P(`M${x} ${y - 24}C${x + 11} ${y - 10} ${x + 10} ${y + 6} ${x} ${y + 12}C${x - 10} ${y + 6} ${x - 11} ${y - 10} ${x} ${y - 24}Z`, k % 2 ? c : shade(c, 0.1)); } });
    return out + P('M28 47C36 41 45 44 50 47C55 44 64 41 72 47C71 57 58 59 50 52C42 59 29 57 28 47Z', '#17131a') + E(39, 49, 4.5, 2.8, '#f8f2d8') + E(61, 49, 4.5, 2.8, '#f8f2d8') + C(40.500, 49, 1.8, '#17131a') + C(62.500, 49, 1.8, '#17131a') + L('M42 64C46 68 55 68 60 62', INK, 2) + '</g>';
  }

  const api = { draw, masked, shade };
  if (typeof module !== 'undefined') module.exports = api; else root.Portraits = api;
})(this);
