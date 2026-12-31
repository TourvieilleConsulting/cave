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
  /* Who owns a bottle (feed field own; empty = the first one). One bottle, one owner (31/12/2026).
     The owner decides the rack: a son's bottle goes to the sons' rack, Olivier's go by type and region. */
  var OWNERS = ['Olivier', 'Arnaud', 'Thierry', 'Thibault', 'Rémy'];
  function de(n) { return (/^[aeéiouh]/i.test(n) ? 'd\u2019' : 'de ') + n; }
  /* The two other racks. dims = not measured yet: the page says so. */
  var WHITES = { k: 'w', t: 'Casier des blancs et rosés', s: 'Blancs et rosés', hex: 1, rows: 16, empty: 1, dims: 'Disposition provisoire : taille estimée d\u2019après photo, à mesurer.', z: [
    { k: 'blanc', t: 'Blancs secs', c: '#cfc27a', dark: 1, cols: 12, what: 'Tous les blancs secs d\u2019Olivier.' },
    { k: 'rose', t: 'Rosés', c: '#eeb0a6', dark: 1, cols: 3, what: 'Tous les rosés d\u2019Olivier.' }
  ] };
  /* Counted on the photo of 20/12/2026: 4 blocks side by side, 3 high, and one more on top at the right. One block column per son. */
  var SONS = { k: 'f', t: 'Casier des fils', s: 'Fils', dims: 'Disposition provisoire : la répartition des colonnes sera revue une fois les bouteilles saisies.', rows: 9, empty: 0, extra: 3, z: OWNERS.slice(1).map(function (n) {
    return { k: 'f-' + n, own: n, t: n, c: '#4a3a40', cols: 3, what: 'Toutes les bouteilles ' + de(n) + ' : rouges, blancs, rosés et bulles.' };
  }) };
  WHITES.z.concat(SONS.z).forEach(function (z) { z.rack = SONS.z.indexOf(z) < 0 ? WHITES : SONS; });
  var BY = {}; RACK.concat(BLOCKS, [BOX], WHITES.z, SONS.z).forEach(function (z) { BY[z.k] = z; });
  function owner(w) {
    var n = String(w.own || '').trim().toLowerCase();
    return OWNERS.filter(function (o) { return o.toLowerCase() === n; })[0] || String(w.own || '').trim() || OWNERS[0];
  }
  var REG = { 'Bordeaux': 'bdx', 'Bourgogne': 'bou', 'Rhône': 'rho', 'Languedoc': 'lan', 'Sud-Ouest': 'sdo' };
  /* Height inside a section, top to bottom: the more urgent, the higher. */
  var LEVELS = [
    { k: 'old', t: 'À boire en premier', h: 'Parmi les plus hautes de la section' },
    { k: 'ready', t: 'Prêtes à boire', h: 'Sous les bouteilles « À boire en premier »' },
    { k: 'young', t: 'À attendre', h: 'Vers le bas, sous les bouteilles prêtes' }
  ];
  if (SHOW_ASK) LEVELS.push({ k: 'ask', t: 'Demander d\u2019abord', h: 'En bas de la section, juste au-dessus de la rangée vide' });

  function zone(w) {
    if (BY['f-' + owner(w)]) return 'f-' + owner(w);
    var c = w.col || '', cl = parseFloat(String(w.f || '').replace(',', '.')) || 75;
    if (/domaine de chevalier/i.test(w.n + ' ' + w.p) && cl <= 100 && !/blanc/i.test(c)) return 'caisse';
    if (cl > 100) return 'mag';
    if (/pétillant|mousseux|champagne/i.test(c)) return 'bulle';
    if (/liqueur|liquoreux|doux|muté/i.test(c)) return 'sweet';
    if (/ros/i.test(c)) return 'rose';
    if (/blanc/i.test(c)) return 'blanc';
    return region(w);
  }
  function region(w) { // the dot on the tag
    if (w.c && w.c !== 'France') return w.c === 'Italie' ? 'ita' : 'etr';
    return REG[String(w.r || '').replace(/\s*\(.*\)$/, '')] || 'afr';
  }
  /* w = one row of the live feed. Returns { hidden, z, title, how }. */
  function place(w) {
    if (w.st === 'ask' && !SHOW_ASK) return { hidden: true, title: 'Demandez au propriétaire', how: 'Il vous dira où elle se trouve.' };
    var z = BY[zone(w)];
    if (z.at) return { z: z, title: z.at, how: z.t + ', ' + (z.pos || 'à gauche du casier à rouges') + '.' };
    if (z.rack === SONS) return { z: z, title: 'Casier des fils, colonnes ' + de(z.t), how: 'Le petit casier aux trous ronds. ' + (LEVELS.filter(function (l) { return l.k === w.st; })[0] || LEVELS[1]).h.replace(/, juste au-dessus.*/, '') + '.' };
    if (z.rack) return { z: z, title: z.rack.t + ', section ' + z.t, how: 'En face du casier à rouges. ' + (LEVELS.filter(function (l) { return l.k === w.st; })[0] || LEVELS[1]).h + '.' };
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
    if (z.rack) { // one of the two other racks: only its sections
      var n = z.rack.z.reduce(function (t, q) { return t + q.cols; }, 0); x = 3;
      z.rack.z.forEach(function (q) {
        var W = q.cols * 244 / n, s = box(q, x, 3, W - 2, 72) + (W > 55 ? '<text x="' + (x + W / 2 - 1) + '" y="43" text-anchor="middle" font-family="Arial,sans-serif" font-size="13"' + (q === z ? ' font-weight="700"' : '') + ' fill="' + (q === z && !q.dark ? '#fff' : '#1c1719') + '">' + q.t + '</text>' : '');
        if (q === z) top = s; else a += s; x += W;
      });
      return h + a + top + '</svg>';
    }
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
  /* Stars given by those who opened the wine (feed: et = average, etn = number of ratings). '' when nobody has rated it. */
  function stars(w) { // etn left out = the stars of one bottle, not an average
    if (!w.et) return '';
    var t = String(w.et).replace('.', ',');
    return '<span style="white-space:nowrap"><span role="img" aria-label="' + t + ' étoiles sur 5" style="position:relative;display:inline-block;color:#cfc8ca;letter-spacing:1px">' +
      '<span style="position:absolute;left:0;top:0;overflow:hidden;color:#b87a00;width:' + (+w.et * 20) + '%">★★★★★</span>★★★★★</span> ' + (w.etn ? t + ' (' + (+w.etn) + ' avis)' : '') + '</span>';
  }
  /* The bottles of a wine already opened (feed: bu, latest first). form = address of the form, to add stars afterwards. */
  function opened(w, form) {
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
    return (w.bu || []).map(function (b) {
      return '<div style="border-top:1px solid #dcd6d8;padding:10px 0"><b>' + esc(b.d || 'Date inconnue') + '</b>' + (b.q ? ', ' + esc(b.q) : '') + ' <span style="color:#665e62">(N° ' + esc(b.id) + ')</span>' +
        '<div>' + (b.e ? stars({ et: b.e }) : form ? '<a href="' + esc(form + b.id) + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;min-height:44px;color:#2E5AAC">Donner des étoiles</a>' : '') + '</div>' +
        (b.m ? '<div style="overflow-wrap:anywhere">« ' + esc(b.m) + ' »</div>' : '') + '</div>';
    }).join('');
  }
  /* Filters shared by the list and the map: type of wine, and dishes found in the sheet's "Accords" column. */
  var TYPES = ['Rouge', 'Blanc', 'Rosé', 'Bulles', 'Doux et liquoreux', 'Liqueur'];
  function type(w) {
    var c = w.col || '';
    return /pétillant|mousseux|champagne/i.test(c) ? 'Bulles' : /liqueur$/i.test(c) ? 'Liqueur' : /liquoreux|doux|muté/i.test(c) ? 'Doux et liquoreux' : /ros/i.test(c) ? 'Rosé' : /blanc/i.test(c) ? 'Blanc' : 'Rouge';
  }
  var DISHES = [
    ['Grillades', /grill|barbecue|burger|entrecôte|bistecca/i],
    ['Viandes rouges et plats mijotés', /bœuf|boeuf|viandes? rouges?|viandes rôties|entrecôte|bistecca|brasato|daube|goulasch|ragoût|repas du quotidien/i],
    ['Agneau', /agneau|gigot|tajine/i],
    ['Gibier', /gibier|sanglier/i],
    ['Volaille, canard, veau, porc', /volaille|poulet|canard|magret|cassoulet|veau|porc|viandes blanches/i],
    ['Poisson et fruits de mer', /poisson|fruits de mer|crustacé|huître|saumon|coquillage/i],
    ['Pâtes, pizza, risotto', /pâtes|pizza|risotto/i],
    ['Charcuterie et apéritif', /charcuterie|salumi|apéritif|rillettes|tapenade/i],
    ['Fromage, fondue, raclette', /fromage|fondue|raclette|pecorino/i],
    ['Foie gras et desserts', /foie gras|dessert|chocolat|tarte|gâteau|fruits secs|kir/i]
  ];
  function dishes(w) { return /ne pas ouvrir/i.test(w.acc || '') ? [] : DISHES.filter(function (d) { return d[1].test(w.acc || ''); }).map(function (d) { return d[0]; }); }
  return { TYPES: TYPES, type: type, DISHES: DISHES, dishes: dishes, stars: stars, opened: opened, EMPTY: EMPTY, COLS: COLS, BULB: BULB, RACK: RACK, BLOCKS: BLOCKS, BOX: BOX, WHITES: WHITES, SONS: SONS, OWNERS: OWNERS, owner: owner, de: de, region: function (w) { return BY[region(w)]; }, LEVELS: LEVELS, zone: zone, place: place, mini: mini, showAsk: SHOW_ASK };
})();
