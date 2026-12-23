/* Where does a wine go on the map? Shared by the page and the test harness. */
(function (root) {
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }
  // generic regional appellations: put the pin in the heart of the region, not at a random commune
  var OFFMAP = ['galil', 'israel', 'australi', 'californ', 'chili', 'argentin', 'afrique du sud', 'nouvelle zelande', 'liban'];
  function make(GEO) {
    var GENERIC = GEO.generic;
    var placeKeys = Object.keys(GEO.places).sort(function (a, b) { return b.length - a.length; });
    var areaKeys = Object.keys(GEO.areas || {}).sort(function (a, b) { return b.length - a.length; });
    var appKeys = Object.keys(GEO.apps).filter(function (k) { return k.length >= 4; }).sort(function (a, b) { return b.length - a.length; });
    var REGALIAS = { 'cognac charentes': 'Charentes', 'rhone': 'Rhône' };
    function findIn(keys, table, s) {
      for (var i = 0; i < keys.length; i++) { var k = keys[i]; if ((' ' + s).indexOf(' ' + k) >= 0) return table[k]; }
      return null;
    }
    function findPlace(s) { return findIn(placeKeys, GEO.places, s); }
    function findArea(s) { return findIn(areaKeys, GEO.areas || {}, s); }
    return function locate(w) {
      var a = norm(w.a), r = norm(w.r), p = norm(w.p), c = norm(w.c);
      var all = a + ' ' + r + ' ' + c;
      for (var o = 0; o < OFFMAP.length; o++) if ((' ' + all).indexOf(' ' + OFFMAP[o]) >= 0) return null;
      var hit = findPlace(a);
      if (hit) return { xy: hit, how: 'lieu' };
      var sa = ' ' + a + ' ';
      for (var i = 0; i < appKeys.length; i++) {
        var k = appKeys[i];
        if (sa.indexOf(' ' + k + ' ') >= 0) {
          if (k in GENERIC) { var pp = findPlace(p); if (pp) return { xy: pp, how: 'lieu' }; if (GENERIC[k]) return { xy: GENERIC[k], how: 'région' }; break; }
          return { xy: GEO.apps[k], how: 'appellation' };
        }
      }
      hit = findArea(a) || findPlace(r) || findArea(r) || findPlace(p);
      if (hit) return { xy: hit, how: 'lieu' };
      var rn = REGALIAS[r] || w.r;
      for (var j = 0; j < GEO.regions.length; j++) if (norm(GEO.regions[j].n) === norm(rn)) return { xy: GEO.regions[j].c, how: 'région' };
      if (GEO.ctry[w.c]) return { xy: GEO.ctry[w.c], how: 'pays' };
      return null;
    };
  }
  root.CaveLocate = { make: make, norm: norm };
})(typeof window !== 'undefined' ? window : globalThis);
