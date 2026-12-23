/* Where each wine sits in the cellar. Shared by the list, the map and the cellar plan:
   change the arrangement here and all three pages follow. */
var CavePlace = (function () {
  'use strict';
  /* These pages are public. true = the place of high-value bottles ("Demander d'abord") is shown too (owner's choice, 22/12/2026);
     false = they say to ask the owner and are left off the plan. */
  var SHOW_ASK = true;

  /* Rows kept empty at the bottom of the red rack: damp from the ground (owner, 22/12/2026). */
  var EMPTY = 1;

  /* on = shares the columns of that section and sits above it. at2 = where to look within shared columns.
     over = where a section's extra bottles go when it is full: top of that neighbouring section. */
  /* Red rack, facing it, left to right. cols = rack columns; the rack has 15 (counted by the owner, 23/12/2026). */
  var RACK = [
    { k: 'bdx', t: 'Bordeaux', c: '#8c2341', cols: 4, what: 'Tous les bordeaux rouges, sauf le Domaine de Chevalier (caisse en bois).' },
    { k: 'bou', t: 'Bourgogne', c: '#d0607a', cols: 2, what: 'Tous les bourgognes rouges.' },
    { k: 'rho', t: 'Rhône', c: '#d9822b', cols: 3, what: 'Toute la vallée du Rhône.' },
    { k: 'lan', t: 'Languedoc', c: '#c9a227', dark: 1, cols: 2, what: 'Tous les vins du Languedoc.' },
    { k: 'sdo', t: 'Sud-Ouest', c: '#2a8f7f', cols: 1, what: 'Cahors, Gaillac, Gascogne, Buzet et leurs voisins.' },
    { k: 'afr', t: 'Autres régions de France', s: 'Autres France', c: '#2E5AAC', cols: 1, what: 'Beaujolais, Loire, Alsace, Savoie, Provence.' },
    { k: 'ita', t: 'Italie', c: '#6aa84f', dark: 1, cols: 2, at2: 'La section Italie est en bas des deux dernières colonnes, sous les vins étrangers', what: 'Toutes les régions d\u2019Italie.' },
    { k: 'etr', t: 'Étranger', c: '#7a5aa8', cols: 2, on: 'ita', at2: 'La section Étranger est en haut des deux dernières colonnes, au-dessus de l\u2019Italie', over: 'lan', overAt: 'en haut de la section Languedoc', what: 'Tous les autres pays : Suisse, Hongrie, Portugal, Australie, Israël.' }
  ];
  var COLS = RACK.reduce(function (n, q) { return n + (q.on ? 0 : q.cols); }, 0);
  /* Holes left empty next to the bulb, top right: columns counted from the right, rows from the top. */
  var BULB = { cols: 3, rows: 3 };
  /* The three brown blocks to the left of the red rack, top to bottom. */
  var BLOCKS = [
    { k: 'sweet', t: 'Doux et liquoreux', s: 'Doux', c: '#6b4a3a', at: 'Bloc brun du haut', what: 'Sauternes, Tokaji, vin santo, porto, pineau, banyuls.' },
    { k: 'bulle', t: 'Champagne et bulles', s: 'Bulles', c: '#6b4a3a', at: 'Bloc brun du milieu', what: 'Tous les vins pétillants.' },
    { k: 'mag', t: 'Grands formats', s: 'Magnums', c: '#6b4a3a', at: 'Bloc brun du bas, étagère du haut', what: 'Les magnums, quelle que soit leur région. L\u2019étagère du bas reste vide, à cause de l\u2019humidité du sol.' }
  ];
  /* The wooden box lying on top of the brown blocks (owner, 22/12/2026). */
  var BOX = { k: 'caisse', t: 'Domaine de Chevalier', s: 'Chevalier', c: '#c79a5b', dark: 1, at: 'Caisse en bois', pos: 'posée sur les blocs bruns', what: 'Toutes les bouteilles du Domaine de Chevalier, posées sur les blocs bruns.' };
  var WHITE = { k: 'blanc', t: 'Casier des blancs', c: '#7d7a4a', at: 'Casier des blancs', what: 'Les blancs secs et les rosés.' };
  var BY = {}; RACK.concat(BLOCKS, [BOX, WHITE]).forEach(function (z) { BY[z.k] = z; });
  var REG = { 'Bordeaux': 'bdx', 'Bourgogne': 'bou', 'Rhône': 'rho', 'Languedoc': 'lan', 'Sud-Ouest': 'sdo' };
  /* Height inside a section, top to bottom: the more urgent, the higher. */
  var LEVELS = [
    { k: 'old', t: 'À boire en premier', h: 'Parmi les plus hautes de la section' },
    { k: 'ready', t: 'Prêtes à boire', h: 'Sous les bouteilles « À boire en premier »' },
    { k: 'young', t: 'À attendre', h: 'Vers le bas, sous les bouteilles prêtes' }
  ];
  if (SHOW_ASK) LEVELS.push({ k: 'ask', t: 'Demander d\u2019abord', h: 'En bas de la section, juste au-dessus de la rangée vide' });

  function zone(w) {
    var c = w.col || '', cl = parseFloat(String(w.f || '').replace(',', '.')) || 75;
    if (/domaine de chevalier/i.test(w.n + ' ' + w.p) && cl <= 100 && !/blanc/i.test(c)) return 'caisse';
    if (cl > 100) return 'mag';
    if (/pétillant|mousseux|champagne/i.test(c)) return 'bulle';
    if (/liqueur|liquoreux|doux|muté/i.test(c)) return 'sweet';
    if (/blanc|ros/i.test(c)) return 'blanc';
    if (w.c && w.c !== 'France') return w.c === 'Italie' ? 'ita' : 'etr';
    return REG[String(w.r || '').replace(/\s*\(.*\)$/, '')] || 'afr';
  }
  /* w = one row of the live feed. Returns { hidden, z, title, how }. */
  function place(w) {
    if (w.st === 'ask' && !SHOW_ASK) return { hidden: true, title: 'Demandez au propriétaire', how: 'Il vous dira où elle se trouve.' };
    var z = BY[zone(w)];
    if (z.at) return { z: z, title: z.at, how: z.k === 'blanc' ? 'En face du casier à rouges.' : z.t + ', ' + (z.pos || 'à gauche du casier à rouges') + '.' };
    var how = (LEVELS.filter(function (l) { return l.k === w.st; })[0] || LEVELS[1]).h;
    if (z.on && w.st === 'ask') how = 'En bas de la section';
    return { z: z, title: 'Casier à rouges, section ' + z.t, how: how + '.' + (z.at2 ? ' ' + z.at2 + '.' : '') + (z.over ? ' Pas là\u00a0? Regardez ' + z.overAt + '.' : '') };
  }

  /* Small drawing of the rack with one place lit up. */
  function mini(z) {
    var x = 34, h = '<svg class="mini" viewBox="0 0 250 78" aria-hidden="true">';
    function box(q, X, Y, W, H) {
      var on = q === z;
      return '<rect x="' + X + '" y="' + Y + '" width="' + W + '" height="' + H + '" rx="2" fill="' + q.c + '" fill-opacity="' + (on ? 1 : .2) + '"' + (on ? ' stroke="#1c1719" stroke-width="3"' : '') + '/>';
    }
    var a = '', top = '';
    [BOX].concat(BLOCKS).forEach(function (q, i) { var s = i ? box(q, 3, -3.5 + i * 20, 25, 18) : box(q, 3, 3, 25, 11); if (q === z) top = s; else a += s; });
    RACK.forEach(function (q) {
      if (q.on) return;
      var W = q.cols * 212 / COLS, up = RACK.filter(function (o) { return o.on === q.k; })[0], s = box(q, x, up ? 33 : 3, W - 2, up ? 42 : 72);
      if (q === z) top = s; else a += s;
      if (up) { s = box(up, x, 3, W - 2, 28); if (up === z) top = s; else a += s; }
      x += W;
    });
    return h + a + top + '</svg>';
  }
  return { EMPTY: EMPTY, COLS: COLS, BULB: BULB, RACK: RACK, BLOCKS: BLOCKS, BOX: BOX, WHITE: WHITE, LEVELS: LEVELS, zone: zone, place: place, mini: mini, showAsk: SHOW_ASK };
})();
