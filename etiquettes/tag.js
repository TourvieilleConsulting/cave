/* Draws the neck tags (68 x 48 mm, front and back) and puts them on A4 sheets, 18 per sheet, as a PDF.
   Same layout as the tags printed since 21/12/2026 (Italy green since 31/12/2026, violet before). The back page is mirrored for "flip on the long edge". */
var CaveTag = (function () {
  'use strict';
  var DPI = 400, MM = DPI / 25.4, TW = 68, TH = 48, COLS = 3, ROWS = 6;
  var X0 = (210 - COLS * TW) / 2, Y0 = (297 - ROWS * TH) / 2;
  var URL_ = 'https://tourvieilleconsulting.github.io/cave/?';
  var FONT = 'Arial, "Liberation Sans", Helvetica, sans-serif';
  var COL = { 'Bordeaux': '#8c2341', 'Bourgogne': '#d0607a', 'Rhône': '#d9822b', 'Languedoc': '#c9a227', 'Sud-Ouest': '#2a8f7f' };
  var OTHER = '#2E5AAC', ITALY = '#6aa84f', ABROAD = '#7a5aa8';
  function P(mm) { return Math.round(mm * MM); }

  /* ---------- what is written on the tag ---------- */
  function vintage(v) {
    v = String(v || '').trim(); var m;
    if ((m = v.match(/^(\d{4})/))) return m[1];
    if (/^\d{2,3}\?/.test(v)) return v.match(/^[\d?]{4}/)[0];
    if (v.indexOf('Non millésimé') >= 0) return 'NM';
    if ((m = v.match(/^Après (\d{4})/))) return m[1] + '+';
    return '?';
  }
  function status(cat, win) {
    var Y = new Date().getFullYear(), low = win.toLowerCase(), m;
    if (/grande valeur|exceptionnel/i.test(cat)) return ['ask', 'Ne pas ouvrir sans demander'];
    if ((m = win.match(/^(\d{4})\s*[–-]/)) && +m[1] > Y) return ['young', 'Attendre ' + m[1]];
    var av = win.match(/avant (\d{4})/i), en = low.match(/(?:\d{4}|maintenant)\s*[–-]\s*(\d{4})/);
    if (/apogée passée|vite|vieux|au-delà|bientôt|probablement passé/.test(low) || (av && +av[1] <= Y) || (en && +en[1] <= Y)) return ['old', 'À boire vite'];
    var ys = (win.match(/\d{4}/g) || []).map(Number).filter(function (y) { return y >= Y; });
    if (ys.length) return ['ready', 'Prête · ' + (low.indexOf('avant') >= 0 ? 'avant ' : "jusqu'en ") + Math.max.apply(null, ys)];
    return ['ready', 'Prête · à boire'];
  }
  /* Short names chosen by hand, by inventory line. */
  var OVR = {
    '23': ['Horgelus Cab. Sauv.–Tannat', 'Côtes de Gascogne IGP'], '29': ['Mercurey Clos la Perrière', 'Château de Chamilly'],
    '38': ['Fitou VV Prestige', 'Fitou AOP'], '46': ["Fisherman's Creek Cab. Shiraz", 'South Eastern Australia'],
    '50': ['Jascala Reserve Merlot', 'Haute-Galilée, Israël'], '113': ['Rødvin « Comte Cathare »', 'Grieghallen, Bergen · Vin de France'],
    '116': ['Pinot noir de la mine de sel', 'Bex · Chablais AOC']
  };
  function label(w) {
    var col = w.c === 'Italie' ? ITALY : w.c && w.c !== 'France' ? ABROAD : COL[w.r] || OTHER, o = OVR[w.l];
    if (o) return { name: o[0], sub: o[1], col: col };
    var cuv = String(w.n || '').trim(), app = String(w.a || '').trim(), prod = String(w.p || '').replace(/\s*\(.*?\)/g, '').trim();
    var has = function (a, b) { return a.toLowerCase().indexOf(b.toLowerCase()) >= 0; };
    var name = cuv;
    if (prod && !/^(Château|Domaine|Clos|Ch\.)/.test(cuv) && !has(cuv, prod) && cuv.length <= 22 && !has(prod, 'embouteilleur')) name = cuv + ', ' + prod;
    var sub = app.replace(/,? *\(?à confirmer\)?/g, '').trim(), first = app.split(/[ -]/)[0];
    if (first && has(cuv, first) && prod && !has(name, prod)) sub = prod;
    return { name: name, sub: sub, col: col };
  }
  var ABBR = [[/ – Cuvée Monopole/g, ''], [/ – Sélection Terres Rouges/g, ' Terres Rouges'], [/Grand Clos Rousseau/g, 'Gd Clos Rousseau'], [/1er Cru Gd/g, '1er Gd'],
    [/Savigny-lès-Beaune/g, 'Savigny'], [/Côtes du Rhône Villages/g, 'CdR Villages'], [/Côtes du Rhône/g, 'CdR'], [/Saint-/g, 'St-'], [/Saint /g, 'St '],
    [/Vignerons/g, 'Vign.'], [/Château /g, 'Ch. '], [/Domaine /g, 'Dom. '], [/ AOC$/, ''], [/ AOP$/, ''], [/ DOCG$/, ''], [/ DOC$/, '']];

  /* ---------- drawing ---------- */
  var ICON = { // same drawings as the web pages, 100 x 100
    ready: [['f', 'M22 8h7v22a21 21 0 0 0 42 0V8h7v22a28 28 0 0 1-24.5 27.8V86H70v7H30v-7h16.5V57.8A28 28 0 0 1 22 30z'], ['f', 'M25 32h50a25 25 0 0 1-50 0z']],
    young: [[7, 'M22 8h56M22 92h56M28 8v14l22 28-22 28v14M72 8v14L50 50l22 28v14'], ['f', 'M31 18h38v5L50 45 31 23z']],
    old: [[8, 'M80 52a30 30 0 1 1-60 0a30 30 0 1 1 60 0z'], [8, 'M50 52V32M50 52l14 10M28 82l-8 12M72 82l8 12'], [10, 'M8 28a18 18 0 0 1 22-20M92 28A18 18 0 0 0 70 8']],
    ask: [['f', 'M28 44V30a22 22 0 0 1 44 0v14h-9V30a13 13 0 0 0-26 0v14z'], ['f', 'M24 42h52a8 8 0 0 1 8 8v38a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8V50a8 8 0 0 1 8-8z'], ['w', 'M57 63a7 7 0 1 1-14 0a7 7 0 1 1 14 0z']]
  };
  function font(mm, bold) { return (bold ? 'bold ' : '') + P(mm) + 'px ' + FONT; }
  function text(g, s, x, y, mm, bold, col, right) { // y = middle of the line, in mm
    g.font = font(mm, bold); g.fillStyle = col || '#000'; g.textAlign = right ? 'right' : 'left'; g.textBaseline = 'alphabetic';
    g.fillText(s, P(x), P(y) + .3465 * P(mm));
  }
  function fitText(g, s, x, y, mm, bold, col, maxmm) {
    var max = P(maxmm), wide = function (size) { g.font = font(size, bold); return g.measureText(s).width; };
    if (wide(mm * .88) > max && s.indexOf(', ') >= 0) s = s.split(', ')[0];
    for (var i = 0; i < ABBR.length && wide(mm * .88) > max; i++) s = s.replace(ABBR[i][0], ABBR[i][1]);
    var size = mm;
    while (size > mm * .8 && wide(size) > max) size -= .1;
    if (wide(size) > max) {
      var full = s;
      while (full && wide(size) > max) { full = full.slice(0, -1); s = full.replace(/[ ,·-]+$/, '') + '…'; }
    }
    text(g, s, x, y, size, bold, col);
  }
  function dot(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(P(x), P(y), P(r), 0, 7); g.fill(); }
  function blank() {
    var c = document.createElement('canvas'); c.width = P(TW); c.height = P(TH);
    var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = '#787878'; g.lineWidth = Math.max(1, P(.15)); g.beginPath(); // where to punch the hole
    g.moveTo(P(TW / 2 - 1.5), P(8)); g.lineTo(P(TW / 2 + 1.5), P(8)); g.moveTo(P(TW / 2), P(6.5)); g.lineTo(P(TW / 2), P(9.5)); g.stroke();
    return { c: c, g: g };
  }
  function front(id, w) {
    var b = blank(), g = b.g, L = label(w), v = vintage(w.v), st = status(w.cat || '', w.ab || '');
    dot(g, 11.3, 20.8, 6, L.col);
    text(g, v, 20.3, 20.8, v.length <= 4 ? 11.6 : 9.5, true);
    text(g, 'N° ' + id, TW - 5.2, 15.2, 2.5, false, '#6e6e6e', true);
    fitText(g, L.name, 5.3, 31.2, 4.3, true, '#000', TW - 10.6);
    fitText(g, L.sub, 5.3, 35.5, 3.2, false, '#464646', TW - 10.6);
    g.save(); g.translate(P(5.3), P(40.9 - 2.8)); g.scale(P(5.6) / 100, P(5.6) / 100);
    ICON[st[0]].forEach(function (q) {
      var p = new Path2D(q[1]);
      if (typeof q[0] === 'number') { g.strokeStyle = '#000'; g.lineWidth = q[0]; g.stroke(p); } else { g.fillStyle = q[0] === 'w' ? '#fff' : '#000'; g.fill(p); }
    });
    g.restore();
    fitText(g, st[1], 12.4, 40.9, 3.1, true, '#000', TW - 18);
    return b.c;
  }
  function back(id, w) {
    var b = blank(), g = b.g, q = qrcode(0, 'M'), x = 36.3;
    q.addData(URL_ + id); q.make();
    var n = q.getModuleCount(), S = P(27), ox = P(5.8), oy = P(15); g.fillStyle = '#000';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) {
      var l = Math.round(c * S / n), t = Math.round(r * S / n);
      g.fillRect(ox + l, oy + t, Math.round((c + 1) * S / n) - l, Math.round((r + 1) * S / n) - t);
    }
    text(g, 'Scannez', x, 17.8, 3.3, true);
    [[21.7, "avec l'appareil"], [25.2, 'photo du téléphone'], [29.8, 'Ouverte ? Scannez'], [33.3, 'pour le dire.']].forEach(function (s) { text(g, s[1], x, s[0], 2.75, false, '#3c3c3c'); });
    dot(g, x + 3, 39, 3, label(w).col);
    text(g, id, x + 8, 39, 6.2, true);
    return b.c;
  }

  /* ---------- PDF ---------- */
  function jpeg(c) { return atob(c.toDataURL('image/jpeg', .95).split(',')[1]); }
  function pt(mm) { return (mm * 72 / 25.4).toFixed(2); }
  /* items = [{ id: '0012', w: row of the live feed }]. Returns the PDF as a Blob: front page, back page, front page... */
  function pdf(items) {
    var objs = [null, null], pages = []; // 1 = catalogue, 2 = page tree
    function add(s) { objs.push(s); return objs.length; }
    function image(c) { var d = jpeg(c); return add('<</Type/XObject/Subtype/Image/Width ' + c.width + '/Height ' + c.height + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + d.length + '>>stream\n' + d + '\nendstream'); }
    function page(tags, side) {
      var res = '', body = '', n = tags.length, rows = Math.ceil(n / COLS), cols = Math.min(n, COLS), i;
      tags.forEach(function (t, k) {
        var col = k % COLS, row = Math.floor(k / COLS), x = X0 + (side ? COLS - 1 - col : col) * TW, y = Y0 + row * TH;
        var o = image(side ? back(t.id, t.w) : front(t.id, t.w));
        res += '/I' + k + ' ' + o + ' 0 R';
        body += 'q ' + pt(TW) + ' 0 0 ' + pt(TH) + ' ' + pt(x) + ' ' + pt(297 - y - TH) + ' cm /I' + k + ' Do Q\n';
      });
      body += '.69 G .43 w [5.67 4.54] 0 d\n'; // dashed cutting lines, only around the tags on this sheet
      var line = function (a, b, c, d) { body += pt(a) + ' ' + pt(297 - b) + ' m ' + pt(c) + ' ' + pt(297 - d) + ' l S\n'; };
      for (i = 0; i <= rows; i++) line(0, Y0 + i * TH, 210, Y0 + i * TH);
      for (i = 0; i <= cols; i++) { var x = X0 + (side ? COLS - i : i) * TW; line(x, 0, x, rows === ROWS ? 297 : Y0 + rows * TH); }
      var s = add('<</Length ' + body.length + '>>stream\n' + body + 'endstream');
      pages.push(add('<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + pt(210) + ' ' + pt(297) + ']/Resources<</XObject<<' + res + '>>>>/Contents ' + s + ' 0 R>>'));
    }
    for (var i = 0; i < items.length; i += COLS * ROWS) { var part = items.slice(i, i + COLS * ROWS); page(part, 0); page(part, 1); }
    objs[0] = '<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None/Duplex/DuplexFlipLongEdge>>>>';
    objs[1] = '<</Type/Pages/Count ' + pages.length + '/Kids[' + pages.map(function (p) { return p + ' 0 R'; }).join(' ') + ']>>';
    var out = '%PDF-1.4\n', at = [];
    objs.forEach(function (o, k) { at.push(out.length); out += (k + 1) + ' 0 obj' + o + '\nendobj\n'; });
    var xref = out.length;
    out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + at.map(function (a) { return ('000000000' + a).slice(-10) + ' 00000 n \n'; }).join('') +
      'trailer<</Size ' + (objs.length + 1) + '/Root 1 0 R>>\nstartxref\n' + xref + '\n%%EOF';
    var bytes = new Uint8Array(out.length);
    for (var j = 0; j < out.length; j++) bytes[j] = out.charCodeAt(j);
    return new Blob([bytes], { type: 'application/pdf' });
  }
  return { front: front, back: back, pdf: pdf, label: label, vintage: vintage, status: status, PER_SHEET: COLS * ROWS };
})();
