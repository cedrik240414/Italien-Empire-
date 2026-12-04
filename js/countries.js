// ===================== LÄNDER & FLÜGE =====================
// Weitere Länder (Westeuropa, Nordeuropa, Nordafrika, Naher Osten) an ihren
// echten geografischen Positionen, jeweils mit Flughafen, Wahrzeichen, Läden
// und Häusern. Erreichbar per gebuchtem Flug (kostet Geld) ODER mit dem
// eigenen Flugzeug. Spawn bleibt in Italien.
'use strict';
(function () {
  const T = THREE, IE = window.IE;
  const lam = c => new T.MeshLambertMaterial({ color: c });
  const H0 = 8, HS = 3000;           // Plattformhöhe über dem Meer, halbe Plattformgröße (riesig -> Länder hängen zusammen)
  const ITX = 2150, ITZ0 = -2350, ITZ1 = 2400;
  const ZONES = [];                  // {x,z,hs,h} für groundH/supportH
  const AIRPORTS = [];               // {id,name,desk,spawn,h}
  const $ = id => document.getElementById(id);
  const G = () => window.IEgame;

  const COUNTRIES = [
    { id: 'frankreich',   short: 'Frankreich',   name: 'Frankreich · Paris',     lon: 2.35,  lat: 48.85, theme: 'eu',   lm: 'eiffel',      mt: [0.8, 0.6],  river: true },             // Alpen im SO
    { id: 'england',      short: 'England',      name: 'England · London',       lon: -0.13, lat: 51.50, theme: 'eu',   lm: 'bigben',      mt: [-0.4, -0.6], river: true, flat: true }, // flach/hügelig
    { id: 'spanien',      short: 'Spanien',      name: 'Spanien · Madrid',       lon: -3.70, lat: 40.42, theme: 'eu',   lm: 'palast',      mt: [0, -0.9],   dry: true },               // Pyrenäen im N
    { id: 'deutschland',  short: 'Deutschland',  name: 'Deutschland · Berlin',   lon: 13.40, lat: 52.52, theme: 'eu',   lm: 'brandenburg', mt: [0, 0.9],    river: true },             // Alpen im S
    { id: 'skandinavien', short: 'Skandinavien', name: 'Skandinavien · Stockholm', lon: 18.07, lat: 59.33, theme: 'snow', lm: 'kirche',     mt: [0.2, 0.1],  forest: 2 },               // überall Berge/Wälder
    { id: 'aegypten',     short: 'Ägypten',      name: 'Ägypten · Kairo',        lon: 31.24, lat: 30.04, theme: 'sand', lm: 'pyramiden',   mt: [1, 0.2],    river: true, dry: true },  // Nil
    { id: 'marokko',      short: 'Marokko',      name: 'Marokko · Rabat',        lon: -6.00, lat: 34.00, theme: 'sand', lm: 'moschee',     mt: [-0.3, 0.8], dry: true },               // Atlas
    { id: 'tuerkei',      short: 'Türkei',       name: 'Türkei · Istanbul',      lon: 28.98, lat: 41.01, theme: 'eu',   lm: 'moschee',     mt: [0.6, -0.4], river: true },
    { id: 'dubai',        short: 'Dubai',        name: 'Dubai · VAE',            lon: 55.27, lat: 25.20, theme: 'sand', lm: 'burj',        mt: [0.7, 0.3],  dry: true, flat: true },   // flache Wüste
    { id: 'iran',         short: 'Iran',         name: 'Iran · Teheran',         lon: 51.39, lat: 35.69, theme: 'sand', lm: 'moschee',     mt: [0, -0.9],   dry: true }                // Elburz im N
  ];

  const box = (parent, w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), c.isMaterial ? c : lam(c)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };

  // ---------- Wahrzeichen ----------
  function buildLandmark(g, type, x, z) {
    const y = H0;
    if (type === 'eiffel') {
      const m = lam(0x8a7a53);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const leg = box(g, 2.2, 26, 2.2, m, x + sx * 7, y + 13, z + sz * 7); leg.rotation.x = sz * 0.12; leg.rotation.z = -sx * 0.12; }
      box(g, 14, 2, 14, m, x, y + 14, z); box(g, 7, 20, 7, m, x, y + 30, z); box(g, 3, 16, 3, m, x, y + 46, z); box(g, 0.8, 8, 0.8, m, x, y + 57, z);
    } else if (type === 'bigben') {
      const m = lam(0xc9b58a); box(g, 9, 40, 9, m, x, y + 20, z); box(g, 7, 3, 7, lam(0xf4f4f0), x, y + 40, z);
      for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) box(g, 3.2, 3.2, 0.4, lam(0xf4f4f0), x + Math.sin(a) * 4.6, y + 36, z + Math.cos(a) * 4.6).rotation.y = a;
      const sp = new T.Mesh(new T.ConeGeometry(4.5, 10, 4), lam(0x3a5a3a)); sp.position.set(x, y + 46, z); sp.rotation.y = Math.PI / 4; g.add(sp);
    } else if (type === 'palast') {
      const m = lam(0xe6ddc8); box(g, 50, 20, 22, m, x, y + 10, z); box(g, 54, 3, 26, lam(0xcdbf9c), x, y + 21, z);
      const dome = new T.Mesh(new T.SphereGeometry(8, 16, 10, 0, 6.3, 0, 1.57), lam(0x9a6a2a)); dome.position.set(x, y + 22, z); g.add(dome);
      for (let i = -2; i <= 2; i++) box(g, 2, 16, 2, lam(0xf2ead6), x + i * 10, y + 8, z + 12);
    } else if (type === 'brandenburg') {
      const m = lam(0xe8e2d4); for (let i = -2; i <= 2; i++) box(g, 2.6, 18, 2.6, m, x + i * 6, y + 9, z);
      box(g, 34, 5, 7, m, x, y + 20, z); const q = box(g, 8, 4, 3, lam(0x3a3a2a), x, y + 24, z);
    } else if (type === 'kirche') {
      const m = lam(0xb53a3a); box(g, 14, 16, 20, m, x, y + 8, z); const r = new T.Mesh(new T.ConeGeometry(7, 7, 4), lam(0x6a2222)); r.position.set(x, y + 19, z); r.rotation.y = Math.PI / 4; g.add(r);
      box(g, 5, 26, 5, m, x - 4, y + 13, z - 11); const sp = new T.Mesh(new T.ConeGeometry(3.6, 12, 4), lam(0xd6b04a)); sp.position.set(x - 4, y + 32, z - 11); sp.rotation.y = Math.PI / 4; g.add(sp);
      for (let i = 0; i < 8; i++) { const px = x + (IE.rnd() - 0.5) * 80, pz = z + 20 + IE.rnd() * 40; box(g, 1, 6, 1, lam(0x5a3a22), px, y + 3, pz); const c = new T.Mesh(new T.ConeGeometry(3, 8, 7), lam(0xeef6ff)); c.position.set(px, y + 9, pz); g.add(c); }
    } else if (type === 'pyramiden') {
      for (const [dx, dz, r, h] of [[0, 0, 18, 22], [-26, 14, 13, 16], [24, 16, 10, 12]]) { const p = new T.Mesh(new T.ConeGeometry(r, h, 4), lam(0xdcc188)); p.position.set(x + dx, y + h / 2, z + dz); p.rotation.y = Math.PI / 4; g.add(p); }
      box(g, 10, 5, 16, lam(0xcdb379), x + 6, y + 2.5, z + 30);
    } else if (type === 'burj') {
      const m = lam(0xbfd0dc); let yy = y, w = 16; for (let i = 0; i < 9; i++) { box(g, w, 10, w, m, x, yy + 5, z); yy += 10; w *= 0.82; } box(g, 0.8, 18, 0.8, lam(0xdfe8ef), x, yy + 9, z);
      box(g, 12, 26, 12, lam(0x9fb3c4), x - 34, y + 13, z + 10); box(g, 10, 20, 10, lam(0xa8c0cf), x + 32, y + 10, z - 6);
    } else { // moschee (Türkei/Marokko/Iran)
      const m = lam(0xe8e0cf); box(g, 26, 14, 26, m, x, y + 7, z);
      const dome = new T.Mesh(new T.SphereGeometry(11, 18, 12, 0, 6.3, 0, 1.57), lam(0x2f7fb0)); dome.position.set(x, y + 14, z); g.add(dome);
      for (const sx of [-1, 1]) { box(g, 3, 30, 3, m, x + sx * 16, y + 15, z); const t = new T.Mesh(new T.ConeGeometry(2.2, 5, 10), lam(0x2f7fb0)); t.position.set(x + sx * 16, y + 32, z); g.add(t); }
    }
  }

  // ---------- ein Land bauen ----------
  function buildCountry(scene, c, idx) {
    const p = IE.geo(c.lon, c.lat); c.x = p.x; c.z = p.z;
    const h = H0 + idx * 0.08; c.h = h; const rnd = IE.rnd;
    ZONES.push({ x: p.x, z: p.z, hs: HS, h });
    IE.cityById[c.id] = { id: c.id, name: c.short, x: p.x, z: p.z, r: 90, base: h };
    const g = new T.Group(); g.position.set(p.x, 0, p.z); scene.add(g);
    // Riesige Plattform (so groß wie Italien, hängt mit den Nachbarn zusammen)
    const topMat = lam(c.theme === 'snow' ? 0xeaf2fb : c.theme === 'sand' ? 0xd9c48a : 0x5b8f3a);
    // pro Land eigener polygonOffset -> überlappende Plattformen flimmern nicht (kein Z-Fighting)
    topMat.polygonOffset = true; topMat.polygonOffsetFactor = -2 - idx * 2; topMat.polygonOffsetUnits = -2 - idx * 2;
    box(g, HS * 2, h + 16, HS * 2, topMat, 0, h - (h + 16) / 2, 0);
    // ----- Autobahnen (Kreuz durch die Hauptstadt) + Stadtstraßen -----
    function road(len, w, cx, cz, rot) {
      const rg = new T.Group(); rg.position.set(cx, h + 0.22, cz); rg.rotation.y = rot || 0; g.add(rg);
      rg.add(new T.Mesh(new T.BoxGeometry(len, 0.4, w), lam(0x34353b)));
      const mid = new T.Mesh(new T.BoxGeometry(len, 0.42, 1.1), lam(0xf2d24a)); mid.position.set(0, 0.03, 0); rg.add(mid);
      for (const s of [-1, 1]) { const gr = new T.Mesh(new T.BoxGeometry(len, 1, 0.6), lam(0xb6b6b6)); gr.position.set(0, 0.5, s * (w / 2 + 0.6)); rg.add(gr); }
    }
    road(HS * 1.9, 18, 0, 0, 0); road(HS * 1.9, 18, 0, 0, Math.PI / 2);
    for (const o of [-130, 130]) { road(520, 9, 0, o, 0); road(520, 9, o, 0, Math.PI / 2); }
    // ----- Landebahn -----
    box(g, 380, 0.5, 34, lam(0x3b3b42), 240, h + 0.25, -210);
    for (let i = -12; i <= 12; i++) box(g, 12, 0.52, 1.8, lam(0xdddddd), 240 + i * 15, h + 0.27, -210);
    // ----- Terminal + Tower + Schalter -----
    box(g, 50, 14, 20, lam(0xb9d0e6), 240, h + 7, 150);
    box(g, 50, 2, 20, lam(0x8fb0cc), 240, h + 14, 150);
    box(g, 9, 26, 9, lam(0xcfe0ef), 266, h + 13, 152);
    box(g, 10, 4, 4, lam(0x1a3a5a), 240, h + 9, 141); // "Schalter"
    // ----- Wahrzeichen -----
    buildLandmark(g, c.lm, 160, -250);
    // ----- Läden -----
    const types = ['weapon', 'car', 'luxury', 'boat', 'plane', 'heli', 'phone'];
    const signCol = { weapon: 0x7a0c14, car: 0x1f4fb0, luxury: 0xd6b04a, boat: 0x1b6f93, plane: 0x3a7a3a, heli: 0x8a5a2a, phone: 0x0b1830 };
    types.forEach((t, i) => {
      const lx = -210 + i * 30, lz = 120;
      box(g, 18, 10, 16, lam(0xcfc7b4), lx, h + 5, lz);
      box(g, 16, 2.6, 1, lam(signCol[t]), lx, h + 11, lz - 8);
      IE.shops.push({ type: t, city: c.id, x: p.x + lx, z: p.z + lz, mx: p.x + lx, mz: p.z + lz + 10 });
    });
    // ----- Fluss (Nil / Rhein / Themse …) -----
    if (c.river) { const rvr = new T.Mesh(new T.BoxGeometry(HS * 1.7, 0.3, 46), lam(0x2f7fb0)); rvr.position.set(0, h + 0.16, 0); rvr.rotation.y = (c.mt ? Math.atan2(c.mt[1], c.mt[0]) : 0) + 1.3; g.add(rvr); }
    // ----- Gebirge im Umland (an der realistischen Seite des Landes) -----
    const rock = c.theme === 'sand' ? 0xb89a5e : c.theme === 'snow' ? 0x8a97a6 : 0x6f6350;
    const bias = c.mt ? Math.atan2(c.mt[1], c.mt[0]) : rnd() * 6.283;
    // große Gebirgsmassive (richtig hoch, wie die Alpen in Italien)
    const bigN = c.flat ? 1 : 3, bigH = c.flat ? 0.6 : 1;
    for (let b = 0; b < bigN; b++) {
      const a = bias + (rnd() - 0.5) * 1.5, rr = 1300 + rnd() * 1400, bx = Math.cos(a) * rr, bz = Math.sin(a) * rr;
      const peaks = 3 + Math.floor(rnd() * 3);
      for (let k = 0; k < peaks; k++) {
        const ox = bx + (rnd() - 0.5) * 520, oz = bz + (rnd() - 0.5) * 520;
        const rad = 380 + rnd() * 320, ht = (620 + rnd() * 560) * bigH;
        const m = new T.Mesh(new T.ConeGeometry(rad, ht, 7), lam(rock)); m.position.set(ox, h + ht / 2 - 10, oz); m.rotation.y = rnd() * 6.283; g.add(m);
        const cap = new T.Mesh(new T.ConeGeometry(rad * 0.46, ht * 0.34, 7), lam(0xf4f9ff)); cap.position.set(ox, h + ht - ht * 0.17 - 10, oz); cap.rotation.y = m.rotation.y; g.add(cap);
      }
    }
    for (let i = 0; i < (c.flat ? 5 : 11); i++) {
      const a = bias + (rnd() - 0.5) * 2.4, rr = 1000 + rnd() * 1800, mx = Math.cos(a) * rr, mz = Math.sin(a) * rr;
      const rad = 180 + rnd() * 300, ht = (240 + rnd() * 420) * (c.flat ? 0.6 : 1);
      const m = new T.Mesh(new T.ConeGeometry(rad, ht, 6), lam(rock)); m.position.set(mx, h + ht / 2 - 8, mz); m.rotation.y = rnd() * 6.283; g.add(m);
      if (c.theme === 'snow' || ht > 430) { const cap = new T.Mesh(new T.ConeGeometry(rad * 0.4, ht * 0.32, 6), lam(0xf4f9ff)); cap.position.set(mx, h + ht - ht * 0.16 - 8, mz); cap.rotation.y = m.rotation.y; g.add(cap); }
    }
    // ----- Hügel / Dünen -----
    for (let i = 0; i < 16; i++) {
      const a = rnd() * 6.283, rr = 450 + rnd() * 1900, hx = Math.cos(a) * rr, hz = Math.sin(a) * rr, rad = 80 + rnd() * 150;
      const hill = new T.Mesh(new T.SphereGeometry(rad, 12, 8, 0, 6.3, 0, 1.57), lam(c.theme === 'sand' ? 0xcdb57a : c.theme === 'snow' ? 0xdfe8f2 : 0x4f8a35));
      hill.scale.y = 0.4; hill.position.set(hx, h - 2, hz); g.add(hill);
    }
    // ----- Bäume / Palmen / Tannen (Wüstenländer wenige) -----
    const foli = c.theme === 'snow' ? 0xeaf4ff : c.theme === 'sand' ? 0x5f8a39 : 0x2e7d32;
    const treeN = Math.round((c.dry ? 12 : 42) * (c.forest || 1));
    for (let i = 0; i < treeN; i++) {
      const a = rnd() * 6.283, rr = 220 + rnd() * 2100, tx = Math.cos(a) * rr, tz = Math.sin(a) * rr;
      box(g, 1.4, 7, 1.4, lam(0x5a3a22), tx, h + 3.5, tz);
      const f = new T.Mesh(new T.ConeGeometry(4, 9, c.theme === 'snow' ? 7 : 8), lam(foli)); f.position.set(tx, h + 10, tz); g.add(f);
    }
    // ----- Häuser (Hauptstadt + Umland) -----
    const hc = c.theme === 'sand' ? [0xd8c38c, 0xcdb279, 0xe0ca94] : c.theme === 'snow' ? [0xd8e2ee, 0xe8eef6, 0xc8d6e4] : [0xcf8f5a, 0xb9703e, 0xd8b68a];
    for (let i = 0; i < 46; i++) {
      const a = rnd() * 6.283, rr = 360 + rnd() * 1800, hx = Math.cos(a) * rr, hz = Math.sin(a) * rr;
      const w = 9 + rnd() * 7, ht = 7 + rnd() * 11;
      box(g, w, ht, w, lam(hc[i % 3]), hx, h + ht / 2, hz);
      const r = new T.Mesh(new T.ConeGeometry(w * 0.8, 4, 4), lam(0x7a4a2a)); r.position.set(hx, h + ht + 2, hz); r.rotation.y = Math.PI / 4; g.add(r);
    }
    // ----- Flughafen-Eintrag -----
    AIRPORTS.push({ id: c.id, name: c.name, h, desk: { x: p.x + 240, z: p.z + 141 }, spawn: { x: p.x + 218, z: p.z + 118 } });
  }

  // ---------- Flugbuchung ----------
  function nearDesk() {
    const g = G(); if (!g || g.P.veh || g.P.interior || g.game.state !== 'play') return null;
    const P = g.P; for (const a of AIRPORTS) if (Math.hypot(P.pos.x - a.desk.x, P.pos.z - a.desk.z) < 6) return a;
    return null;
  }
  function flightPrice(from, to) {
    const d = Math.hypot(to.spawn.x - from.spawn.x, to.spawn.z - from.spawn.z);
    return Math.min(3000000, Math.max(50000, Math.round(d * 10 / 1000) * 1000));
  }
  function openFlightMenu(here) {
    const g = G(); if (!g) return;
    const rows = AIRPORTS.filter(a => a.id !== here.id).map(a => {
      const price = flightPrice(here, a);
      return { name: '✈️ ' + a.name, stat: 'Flugpreis: ' + g.fmt(price), btns: [{ label: 'Fliegen · ' + g.fmt(price), buy: true, fn: () => bookFlight(here, a) }] };
    });
    if (IE.xModal) IE.xModal('flight', '✈️ Flughafen · ' + here.name, rows, 'Buche einen Flug in ein anderes Land (kostet Geld). Mit dem eigenen Flugzeug kommst du auch kostenlos hin.');
  }
  function bookFlight(from, to) {
    const g = G(), price = flightPrice(from, to);
    if ((g.S.money || 0) < price) { g.toast('Nicht genug Geld für den Flug', 2.5); return; }
    g.S.money = Math.max(0, Math.round(g.S.money - price)); try { g.saveGame(true); } catch (e) {}
    g.closeModals();
    g.teleportTo(to.spawn.x, to.h + 0.1, to.spawn.z);
    g.banner('Angekommen', to.name, 'Guten Aufenthalt!', 4); try { g.sfx('pass'); } catch (e) {}
  }

  // ---------- Build-Hook ----------
  function buildCountries(scene) {
    // Meer vergrößern, damit die fernen Länder nicht über dem Nichts liegen
    if (IE.water) IE.water.scale.set(1.9, 1.9, 1);
    // Italiens Flughafen als Abflug-Ort (Schalter versetzt, damit er nicht den Missionsstart überdeckt)
    if (IE.airport && IE.airport.spawn) {
      const dx = IE.airport.x, dz = IE.airport.z - 36, hh = IE.airport.h || 14;
      AIRPORTS.push({ id: 'italien', name: 'Italien · Neapel', h: hh, desk: { x: dx, z: dz }, spawn: { x: IE.airport.spawn.x, z: IE.airport.spawn.z } });
      const s = new T.Group(); s.position.set(dx, 0, dz); scene.add(s);
      box(s, 6, 2.4, 2, lam(0x1a3a5a), 0, hh + 1.2, 0);
      box(s, 7, 2.6, 1, lam(0x0b2a4a), 0, hh + 4, -1.2);
      const sm = new T.Mesh(new T.PlaneGeometry(6.4, 2), new T.MeshBasicMaterial({ color: 0x3a9bff })); sm.position.set(0, hh + 4, -0.6); s.add(sm);
    }
    COUNTRIES.forEach((c, i) => buildCountry(scene, c, i));
  }
  // Nach dem kompletten Welt-Build ausführen, damit die Länder-Läden nicht noch
  // von resolvePt/buildShops verarbeitet werden.
  const _bw = IE.buildWorld;
  IE.buildWorld = function (scene) { if (_bw) _bw(scene); try { buildCountries(scene); } catch (e) { console.error('Länder', e); } };

  // ---------- groundH / supportH: feste Plattformen ----------
  const _gh = IE.groundH, _sh = IE.supportH;
  const zoneH = (x, z) => { for (const c of ZONES) if (x > c.x - c.hs && x < c.x + c.hs && z > c.z - c.hs && z < c.z + c.hs) return c.h; return null; };
  IE.groundH = function (x, z) { if (x > -ITX && x < ITX && z > ITZ0 && z < ITZ1) return _gh(x, z); const h = ZONES.length ? zoneH(x, z) : null; return h != null ? h : _gh(x, z); };
  IE.supportH = function (x, z, y) { if (x > -ITX && x < ITX && z > ITZ0 && z < ITZ1) return _sh(x, z, y); const h = ZONES.length ? zoneH(x, z) : null; return h != null ? h : _sh(x, z, y); };

  // ---------- Prompt / Aktion am Flughafen ----------
  const _ep = IE.extraPrompt, _ea = IE.extraAct;
  IE.extraPrompt = function () { try { if (nearDesk()) return '<b>E</b> · ✈️ Flug buchen'; } catch (e) {} return _ep ? _ep.call(this) : ''; };
  IE.extraAct = function () { try { const a = nearDesk(); if (a) { openFlightMenu(a); return true; } } catch (e) {} return _ea ? _ea.call(this) : false; };

  IE.countries = COUNTRIES; IE.airports = AIRPORTS;
})();
