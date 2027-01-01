/* Dessins 2D : icônes, Boulon le robot, petits décors. Tout est en SVG. */
(function () {
  'use strict';
  const I = {
    back: '<path d="M15 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
    gear: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500.8 1 .8 1.600h5.400c0-.6.2-1.100.8-1.600A6 6 0 0 0 12 3z"/>',
    book: '<path d="M12 6c-2-1.600-5-2-8-2v14c3 0 6 .4 8 2 2-1.600 5-2 8-2V4c-3 0-6 .4-8 2zM12 6v14"/>',
    brick: '<path d="M3 10h18v9H3zM6 10V7h4v3M14 10V7h4v3"/>', undo: '<path d="M9 5L4 10l5 5M4 10h10a5.500 5.500 0 0 1 0 11h-3"/>',
    erase: '<path d="M8 20h12M5 15l9-10 6 5.500L11.500 20H9z M9.500 10l6 5.500"/>', turn: '<path d="M19 8a8 8 0 1 0 1 6M20 3v5h-5"/>',
    camera: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>', next: '<path d="M9 5l7 7-7 7"/>',
    play: '<path d="M8 5l11 7-11 7z"/>', ask: '<path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.100-1.500 2.300M12 18.500v.1"/>',
    hand: '<path d="M8 12V6a1.500 1.500 0 0 1 3 0v5V4.500a1.500 1.500 0 0 1 3 0V11V6a1.500 1.500 0 0 1 3 0v8c0 4-2 7-6 7-3 0-4.500-1.500-6-4l-2-3.500c-.6-1.200 1-2.300 2-1.300z"/>',
    check: '<path d="M5 13l4.500 4.500L19 7"/>', star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',
    drop: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', sun: '<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>',
    up: '<path d="M12 20V5M6 11l6-6 6 6"/>', left: '<path d="M19 20v-6a4 4 0 0 0-4-4H5M10 5l-5 5 5 5"/>', right: '<path d="M5 20v-6a4 4 0 0 1 4-4h10M14 5l5 5-5 5"/>',
    loop: '<path d="M5 12a5 5 0 0 1 5-5h9M15 3l4 4-4 4M19 12a5 5 0 0 1-5 5H5M9 21l-4-4 4-4"/>', speaker: '<path d="M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>',
  };
  const ico = (n, c) => `<svg class="ico ${c || ''}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  /* Boulon : robot bricolé, un œil rond, une antenne-ampoule. mood : '', joie, oh, pense, oups, dort */
  function boulon(mood) {
    const eye = {
      joie: '<path d="M39 49q11-12 22 0" fill="none" stroke="#123" stroke-width="6" stroke-linecap="round"/>',
      dort: '<path d="M37 50q13 9 26 0" fill="none" stroke="#123" stroke-width="5" stroke-linecap="round"/>',
      oh: '<circle cx="50" cy="49" r="12" fill="#123"/><circle cx="54" cy="44" r="4.500" fill="#fff"/>',
      pense: '<circle cx="55" cy="43" r="8" fill="#123"/><circle cx="58" cy="40" r="2.800" fill="#fff"/>',
      oups: '<circle cx="50" cy="53" r="8" fill="#123"/><circle cx="53" cy="50" r="2.800" fill="#fff"/><path d="M33 37l14 5" stroke="#8d3a22" stroke-width="4" stroke-linecap="round"/>',
    }[mood] || '<g class="blink"><circle cx="50" cy="49" r="9" fill="#123"/><circle cx="53" cy="45" r="3.200" fill="#fff"/></g>';
    const mouth = { joie: '<path d="M35 73h30q-3 14-15 14t-15-14z" fill="#123"/><path d="M43 84q7-5 14 0-3 3-7 3t-7-3z" fill="#ff9d8a"/>', oh: '<ellipse cx="50" cy="77" rx="5" ry="5.500" fill="#123"/>', oups: '<path d="M41 79q5-6 9-1t9-1" fill="none" stroke="#123" stroke-width="3.500" stroke-linecap="round"/>', pense: '<path d="M45 77h11" stroke="#123" stroke-width="3.500" stroke-linecap="round"/>' }[mood] || '<path d="M42 75q8 6 16 0" fill="none" stroke="#123" stroke-width="3.500" stroke-linecap="round"/>';
    const lit = mood === 'joie' || mood === 'oh' || mood === 'pense';
    return `<svg class="boulon" viewBox="0 0 100 112" aria-hidden="true">
      <path d="M50 24V13" stroke="#8fa3ad" stroke-width="4"/><circle cx="50" cy="9" r="${lit ? 8 : 7}" fill="${lit ? '#ffe27a' : '#e8b93f'}"/>${lit ? '<circle cx="50" cy="9" r="14" fill="#ffe27a" opacity=".28"/>' : ''}
      <rect x="6" y="44" width="12" height="24" rx="5" fill="#c9502f"/><rect x="82" y="44" width="12" height="24" rx="5" fill="#c9502f"/>
      <rect x="14" y="22" width="72" height="68" rx="20" fill="#f4774e"/><path d="M14 66v4a20 20 0 0 0 20 20h32a20 20 0 0 0 20-20v-4a20 20 0 0 1-20 16H34a20 20 0 0 1-20-16z" fill="#d95d36"/>
      <path d="M26 30q6-4 14-4" stroke="#ffb596" stroke-width="5" stroke-linecap="round" fill="none"/>
      <circle cx="50" cy="49" r="20" fill="#fff6e3" stroke="#26404f" stroke-width="5"/>${eye}${mouth}
      <path d="M28 90h16v10H28zM56 90h16v10H56z" fill="#8fa3ad"/><rect x="22" y="98" width="25" height="11" rx="5" fill="#26404f"/><rect x="53" y="98" width="25" height="11" rx="5" fill="#26404f"/></svg>`;
  }

  const Art = { ico, boulon };
  if (typeof module !== 'undefined') module.exports = Art; else window.Art = Art;
})();
