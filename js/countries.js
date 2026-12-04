// ===================== REISEZIELE: SKIGEBIET & PYRAMIDEN-LAND =====================
// Zwei kompakte Gebiete WEIT von Italien entfernt (keine Überlappung -> keine Bugs):
//  - Skigebiet: hinfliegen, mit dem Lift hoch, den Hang runter Ski fahren.
//  - Pyramiden-Land (noch weiter weg): kleines Wüstenland mit Pyramiden & Kamelen.
// Erreichbar per gebuchtem Flug (kostet Geld) ODER mit dem eigenen Flugzeug.
'use strict';
(function () {
  const T = THREE, IE = window.IE;
  const lam = c => new T.MeshLambertMaterial({ color: c });
  const ITX = 2150, ITZ0 = -2350, ITZ1 = 2400;
  const ZONES = [];          // flache Plattform-Zonen {x,z,hs,h}
  const AIRPORTS = [];
  const $ = id => document.getElementById(id);
  const G = () => window.IEgame;
  const box = (parent, w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), c.isMaterial ? c : lam(c)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };

  let SKI = null;            // Skigebiet-Daten (Zone, Hang)
  const H0 = 8;

  // ---------- gemeinsame Flughafen-Bauteile ----------
  function buildAirstrip(g, h) {
    box(g, 300, 0.5, 30, lam(0x3b3b42), 0, h + 0.25, -150);
    for (let i = -9; i <= 9; i++) box(g, 10, 0.52, 1.6, lam(0xdddddd), i * 16, h + 0.27, -150);
    box(g, 44, 13, 18, lam(0xb9d0e6), 0, h + 6.5, 150);
    box(g, 44, 2, 18, lam(0x8fb0cc), 0, h + 13.5, 150);
    box(g, 8, 22, 8, lam(0xcfe0ef), 22, h + 11, 152);
    box(g, 10, 4, 4, lam(0x1a3a5a), 0, h + 9, 141); // Schalter
  }

  // ---------- SKIGEBIET ----------
  function buildSki(scene) {
    const cx = -500, cz = -5200, h = H0, HS = 480;
    ZONES.push({ x: cx, z: cz, hs: HS, h });
    const g = new T.Group(); g.position.set(cx, 0, cz); scene.add(g);
    box(g, HS * 2, h + 14, HS * 2, lam(0xeef4fb), 0, h - (h + 14) / 2, 0);                 // Schnee-Plattform
    // großer Berg hinter dem Hang
    const topH = h + 250;
    const mtn = new T.Mesh(new T.ConeGeometry(360, 420, 7), lam(0x9aa6b3)); mtn.position.set(0, h + 210, -360); g.add(mtn);
    const cap = new T.Mesh(new T.ConeGeometry(360 * 0.5, 420 * 0.4, 7), lam(0xffffff)); cap.position.set(0, h + 320, -360); g.add(cap);
    // Ski-Hang (geneigte Schneerampe)
    const szTop = -230, szBot = 190, botH = h, len = 475, drop = topH - botH, ang = Math.atan2(drop, (szBot - szTop));
    const ramp = box(g, 120, 5, len, lam(0xf6fbff), 0, (topH + botH) / 2 - 2.5, (szTop + szBot) / 2); ramp.rotation.x = ang;
    // seitliche Begrenzung / Fahnen
    for (const s of [-1, 1]) for (let i = 0; i <= 8; i++) { const zz = szTop + (szBot - szTop) * i / 8, yy = botH + (topH - botH) * (1 - i / 8); box(g, 1, 6, 1, lam(0xd11f2a), s * 62, yy + 2, zz); }
    // Sessellift (Masten + Kabel + Gondeln)
    for (let i = 0; i <= 6; i++) { const zz = szBot - (szBot - szTop + 60) * i / 6, yy = botH + (topH - botH + 30) * i / 6; box(g, 2, 26, 2, lam(0x555), 72, yy + 13, zz); }
    const cable = box(g, 1.2, 1.2, (szBot - szTop + 80), lam(0x222), 72, botH + (topH - botH) / 2 + 26, (szTop + szBot) / 2); cable.rotation.x = ang;
    for (let i = 0; i < 6; i++) { const zz = szBot - (szBot - szTop) * i / 6, yy = botH + (topH - botH) * (i / 6) + 24; box(g, 3, 3, 2, lam(0xc8372d), 72, yy, zz); box(g, 2.4, 2, 2.4, lam(0x1a2a4a), 72, yy - 2.2, zz); }
    // Hütte + Tannen
    box(g, 16, 10, 14, lam(0x6b4a2a), -70, h + 5, 150); const roof = new T.Mesh(new T.ConeGeometry(13, 7, 4), lam(0x8a2a2a)); roof.position.set(-70, h + 13, 150); roof.rotation.y = Math.PI / 4; g.add(roof);
    for (let i = 0; i < 24; i++) { const a = IE.rnd() * 6.283, rr = 220 + IE.rnd() * 240, tx = Math.cos(a) * rr, tz = Math.sin(a) * rr; box(g, 1.4, 7, 1.4, lam(0x5a3a22), tx, h + 3.5, tz); const f = new T.Mesh(new T.ConeGeometry(4, 10, 7), lam(0xeaf4ff)); f.position.set(tx, h + 10, tz); g.add(f); }
    buildAirstrip(g, h);
    SKI = {
      x: cx, z: cz, h, topH, sx0: cx - 60, sx1: cx + 60, szTop: cz + szTop, szBot: cz + szBot, botH,
      lift: { x: cx + 72, z: cz + szBot - 4 }, top: { x: cx, z: cz + szTop + 10 },
      slopeH(x, zz) { if (x > this.sx0 && x < this.sx1 && zz > this.szTop && zz < this.szBot) return this.botH + (this.szBot - zz) / (this.szBot - this.szTop) * (this.topH - this.botH); return null; }
    };
    AIRPORTS.push({ id: 'ski', name: '⛷️ Skigebiet', h, desk: { x: cx + 0, z: cz + 141 }, spawn: { x: cx - 18, z: cz + 118 } });
  }

  // ---------- PYRAMIDEN-LAND ----------
  function camel(parent, x, y, z, rot) {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = rot || 0; parent.add(g);
    const tan = lam(0xc79a5b), dk = lam(0xb3863f);
    box(g, 2.6, 1.2, 1.0, tan, 0, 1.55, 0);
    const h1 = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), tan); h1.position.set(-0.3, 2.25, 0); h1.scale.set(1, 0.95, 1); g.add(h1);
    const h2 = new T.Mesh(new T.SphereGeometry(0.5, 10, 8), tan); h2.position.set(0.5, 2.2, 0); g.add(h2);
    box(g, 0.5, 1.3, 0.5, tan, 1.5, 2.0, 0); box(g, 0.75, 0.5, 0.5, tan, 1.95, 2.6, 0);
    for (const sx of [-0.95, 0.9]) for (const sz of [-0.35, 0.35]) box(g, 0.28, 1.5, 0.28, dk, sx, 0.75, sz);
  }
  function buildPyramids(scene) {
    const cx = 7200, cz = 5200, h = H0, HS = 360;      // noch weiter weg
    ZONES.push({ x: cx, z: cz, hs: HS, h });
    const g = new T.Group(); g.position.set(cx, 0, cz); scene.add(g);
    box(g, HS * 2, h + 14, HS * 2, lam(0xdcc188), 0, h - (h + 14) / 2, 0);
    // Pyramiden
    for (const [dx, dz, r, ph] of [[-30, -40, 60, 72], [60, 10, 44, 54], [120, -60, 32, 40]]) { const p = new T.Mesh(new T.ConeGeometry(r, ph, 4), lam(0xe0c88a)); p.position.set(dx, h + ph / 2, dz); p.rotation.y = Math.PI / 4; g.add(p); }
    // Sphinx
    box(g, 14, 7, 30, lam(0xd8bd82), -90, h + 3.5, 40); box(g, 8, 9, 8, lam(0xd8bd82), -90, h + 9, 26);
    // Kamele
    for (let i = 0; i < 7; i++) { const a = IE.rnd() * 6.283, rr = 80 + IE.rnd() * 200; camel(g, Math.cos(a) * rr, h, Math.sin(a) * rr + 40, IE.rnd() * 6.283); }
    // Palmen + Dünen + ein paar Häuser
    for (let i = 0; i < 14; i++) { const a = IE.rnd() * 6.283, rr = 120 + IE.rnd() * 220, tx = Math.cos(a) * rr, tz = Math.sin(a) * rr; box(g, 1.2, 8, 1.2, lam(0x7a5a2a), tx, h + 4, tz); const fr = new T.Mesh(new T.SphereGeometry(3.4, 8, 6), lam(0x4f8a39)); fr.position.set(tx, h + 9, tz); fr.scale.y = 0.5; g.add(fr); }
    for (let i = 0; i < 8; i++) { const a = IE.rnd() * 6.283, rr = 200 + IE.rnd() * 120, du = new T.Mesh(new T.SphereGeometry(40 + IE.rnd() * 40, 12, 8, 0, 6.3, 0, 1.57), lam(0xcdb57a)); du.scale.y = 0.35; du.position.set(Math.cos(a) * rr, h - 2, Math.sin(a) * rr); g.add(du); }
    for (let i = 0; i < 6; i++) { const a = IE.rnd() * 6.283, rr = 150 + IE.rnd() * 150, bx = Math.cos(a) * rr, bz = Math.sin(a) * rr; box(g, 10, 7, 10, lam([0xd8c38c, 0xcdb279, 0xe0ca94][i % 3]), bx, h + 3.5, bz); }
    buildAirstrip(g, h);
    AIRPORTS.push({ id: 'pyramiden', name: '🐫 Pyramiden-Land', h, desk: { x: cx + 0, z: cz + 141 }, spawn: { x: cx - 18, z: cz + 118 } });
  }

  // ---------- Flugbuchung ----------
  function nearDesk() {
    const g = G(); if (!g || g.P.veh || g.P.interior || g.game.state !== 'play') return null;
    const P = g.P; for (const a of AIRPORTS) if (Math.hypot(P.pos.x - a.desk.x, P.pos.z - a.desk.z) < 6) return a;
    return null;
  }
  function flightPrice(from, to) { const d = Math.hypot(to.spawn.x - from.spawn.x, to.spawn.z - from.spawn.z); return Math.min(2000000, Math.max(40000, Math.round(d * 8 / 1000) * 1000)); }
  function openFlightMenu(here) {
    const g = G(); if (!g) return;
    const rows = AIRPORTS.filter(a => a.id !== here.id).map(a => { const price = flightPrice(here, a); return { name: a.name, stat: 'Flugpreis: ' + g.fmt(price), btns: [{ label: 'Fliegen · ' + g.fmt(price), buy: true, fn: () => bookFlight(here, a) }] }; });
    if (IE.xModal) IE.xModal('flight', '✈️ Flughafen · ' + here.name, rows, 'Buche einen Flug (kostet Geld) oder flieg mit dem eigenen Flugzeug kostenlos hin.');
  }
  function bookFlight(from, to) {
    const g = G(), price = flightPrice(from, to);
    if ((g.S.money || 0) < price) { g.toast('Nicht genug Geld für den Flug', 2.5); return; }
    g.S.money = Math.max(0, Math.round(g.S.money - price)); try { g.saveGame(true); } catch (e) {}
    g.closeModals(); g.teleportTo(to.spawn.x, to.h + 0.1, to.spawn.z);
    g.banner('Angekommen', to.name, 'Guten Aufenthalt!', 4); try { g.sfx('pass'); } catch (e) {}
  }

  // ---------- Skilift & Ski fahren ----------
  function nearLift() { const g = G(); if (!g || !SKI || g.P.veh || g.P.interior || g.game.state !== 'play') return null; return Math.hypot(g.P.pos.x - SKI.lift.x, g.P.pos.z - SKI.lift.z) < 6 ? SKI : null; }
  function skiUpdate(dt) {
    const g = G(); if (!g || !SKI || g.game.state !== 'play') return; const P = g.P;
    if (P.veh || P.interior || !P.onGround) return;
    const sh = SKI.slopeH(P.pos.x, P.pos.z);
    if (sh == null) return;
    P.pos.z += 30 * dt;                       // den Hang hinunter
    if (!skiUpdate.told) { skiUpdate.told = 1; g.toast('⛷️ Ski! Lenke mit dem Joystick, fahr den Hang runter', 3); }
    const h = P.h; if (h) { h.legL.rotation.set(0.12, 0, -0.12); h.legR.rotation.set(0.12, 0, 0.12); h.armL.rotation.set(-0.4, 0, -0.5); h.armR.rotation.set(-0.4, 0, 0.5); h.group.rotation.x = 0.22; }
  }

  // ---------- Build-Hook (nach dem kompletten Welt-Build) ----------
  function buildAll(scene) {
    if (IE.water) IE.water.scale.set(1.9, 1.9, 1);
    if (IE.airport && IE.airport.spawn) {
      const dx = IE.airport.x, dz = IE.airport.z - 36, hh = IE.airport.h || 14;
      AIRPORTS.push({ id: 'italien', name: 'Italien · Neapel', h: hh, desk: { x: dx, z: dz }, spawn: { x: IE.airport.spawn.x, z: IE.airport.spawn.z } });
      const s = new T.Group(); s.position.set(dx, 0, dz); scene.add(s);
      box(s, 6, 2.4, 2, lam(0x1a3a5a), 0, hh + 1.2, 0);
      const sm = new T.Mesh(new T.PlaneGeometry(6.4, 2), new T.MeshBasicMaterial({ color: 0x3a9bff })); sm.position.set(0, hh + 4, -0.6); s.add(sm);
    }
    buildSki(scene); buildPyramids(scene);
  }
  const _bw = IE.buildWorld;
  IE.buildWorld = function (scene) { if (_bw) _bw(scene); try { buildAll(scene); } catch (e) { console.error('Reiseziele', e); } };

  // ---------- groundH / supportH ----------
  const _gh = IE.groundH, _sh = IE.supportH;
  const zoneH = (x, z) => { for (const c of ZONES) if (x > c.x - c.hs && x < c.x + c.hs && z > c.z - c.hs && z < c.z + c.hs) return c.h; return null; };
  const farH = (x, z) => { if (SKI) { const sh = SKI.slopeH(x, z); if (sh != null) return sh; } return zoneH(x, z); };
  IE.groundH = function (x, z) { if (x > -ITX && x < ITX && z > ITZ0 && z < ITZ1) return _gh(x, z); const h = farH(x, z); return h != null ? h : _gh(x, z); };
  IE.supportH = function (x, z, y) { if (x > -ITX && x < ITX && z > ITZ0 && z < ITZ1) return _sh(x, z, y); const h = farH(x, z); return h != null ? h : _sh(x, z, y); };

  // ---------- Prompt / Aktion ----------
  const _ep = IE.extraPrompt, _ea = IE.extraAct;
  IE.extraPrompt = function () { try { if (nearDesk()) return '<b>E</b> · ✈️ Flug buchen'; if (nearLift()) return '<b>E</b> · 🚡 Mit dem Lift hoch'; } catch (e) {} return _ep ? _ep.call(this) : ''; };
  IE.extraAct = function () { try { const a = nearDesk(); if (a) { openFlightMenu(a); return true; } const sk = nearLift(); if (sk) { G().teleportTo(sk.top.x, sk.topH + 0.3, sk.top.z); G().toast('⛷️ Oben! Fahr den Hang hinunter', 2.5); return true; } } catch (e) {} return _ea ? _ea.call(this) : false; };

  // ---------- Ski-Update in extraUpdate einhängen ----------
  const _eu = IE.extraUpdate;
  IE.extraUpdate = function (dt) { if (_eu) _eu(dt); try { skiUpdate(dt); } catch (e) {} };

  IE.airports = AIRPORTS;
})();
