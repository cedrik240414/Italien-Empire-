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
  let CAMEL = null;          // Kamel-Stand im Wüstenland {x,z,h} + Reit-Kamel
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
  function snowyPine(g, x, y, z, s, lit) {
    box(g, 1.2 * s, 7 * s, 1.2 * s, lam(0x5a3a22), x, y + 3.5 * s, z);
    for (let k = 0; k < 3; k++) { const c = new T.Mesh(new T.ConeGeometry((4 - k) * s, 4 * s, 8), lam(0x256b33)); c.position.set(x, y + (6 + k * 2.6) * s, z); g.add(c); const sn = new T.Mesh(new T.ConeGeometry((4 - k) * s * 0.92, 1.4 * s, 8), lam(0xffffff)); sn.position.set(x, y + (7.1 + k * 2.6) * s, z); g.add(sn); }
    if (lit) for (let k = 0; k < 5; k++) { const b = new T.Mesh(new T.SphereGeometry(0.24 * s, 6, 5), new T.MeshBasicMaterial({ color: [0xff3030, 0xf2c230, 0x3a9bff, 0x48e07a][k % 4] })); b.position.set(x + (IE.rnd() - 0.5) * 5 * s, y + (6 + IE.rnd() * 6) * s, z + (IE.rnd() - 0.5) * 5 * s); g.add(b); }
  }
  function xmasTree(g, x, y, z, s) {
    box(g, 1.6 * s, 6 * s, 1.6 * s, lam(0x5a3a22), x, y + 3 * s, z);
    for (let k = 0; k < 4; k++) { const c = new T.Mesh(new T.ConeGeometry((6 - k * 1.2) * s, 5 * s, 9), lam(0x1e7d3a)); c.position.set(x, y + (6 + k * 3.2) * s, z); g.add(c); }
    for (let k = 0; k < 20; k++) { const b = new T.Mesh(new T.SphereGeometry(0.42 * s, 7, 6), new T.MeshBasicMaterial({ color: [0xff3030, 0xf2c230, 0x3a9bff, 0xffffff][k % 4] })); b.position.set(x + (IE.rnd() - 0.5) * 9 * s, y + (6 + IE.rnd() * 13) * s, z + (IE.rnd() - 0.5) * 9 * s); g.add(b); }
    const star = new T.Mesh(new T.ConeGeometry(1.1 * s, 2.4 * s, 5), new T.MeshBasicMaterial({ color: 0xffe066 })); star.position.set(x, y + 22 * s, z); g.add(star);
  }
  function buildSki(scene) {
    const cx = -500, cz = -5200, h = H0, HS = 560;
    ZONES.push({ x: cx, z: cz, hs: HS, h });
    const g = new T.Group(); g.position.set(cx, 0, cz); scene.add(g);
    const snow = lam(0xeef4fb), snowB = lam(0xf6fbff), wood = lam(0x6b4a2a), woodDk = lam(0x4a3420), white = lam(0xffffff);
    box(g, HS * 2, h + 14, HS * 2, snow, 0, h - (h + 14) / 2, 0);
    // Berg mit FLACHEM Gipfel (Frustum) + Schnee-Plateau
    const plateauY = h + 200, pcz = -200, topR = 155, botR = 390;
    const mtn = new T.Mesh(new T.CylinderGeometry(topR, botR, plateauY - h - 3, 10), lam(0x9aa6b3)); mtn.position.set(0, (plateauY + h) / 2 - 1.5, pcz); g.add(mtn);
    const plat = new T.Mesh(new T.CylinderGeometry(topR, topR, 4, 10), snow); plat.position.set(0, plateauY - 2, pcz); g.add(plat);   // Oberkante = plateauY (Geh-Höhe) -> Spieler versinkt nicht
    // Ski-/Rodelhang vom Plateau-Südrand hinunter
    const szTopL = pcz + topR - 28, szBotL = 210, topH = plateauY, botH = h, ang = Math.atan2(topH - botH, szBotL - szTopL);
    const ramp = box(g, 220, 5, Math.hypot(szBotL - szTopL, topH - botH) + 12, snowB, 0, (topH + botH) / 2 - 2.5, (szTopL + szBotL) / 2); ramp.rotation.x = ang;
    for (const s of [-1, 1]) for (let i = 0; i <= 8; i++) { const zz = szTopL + (szBotL - szTopL) * i / 8, yy = topH + (botH - topH) * i / 8; box(g, 0.8, 5, 0.8, lam(i % 2 ? 0xd11f2a : 0x1e5c2e), s * 108, yy + 2, zz); }
    // Gondelbahn (Stationen, Masten, Kabel, bewegliche Kabine)
    const gx = 100, stBz = szBotL + 14, stTz = szTopL - 10;
    for (const [sz, sy] of [[stBz, botH], [stTz, topH]]) { box(g, 12, 9, 10, wood, gx, sy + 4.5, sz); box(g, 13, 2, 11, white, gx, sy + 9.5, sz); }
    for (let i = 1; i < 6; i++) { const zz = stBz + (stTz - stBz) * i / 6, yy = botH + (topH - botH) * i / 6; box(g, 2, 26, 2, lam(0x555), gx, yy + 13, zz); }
    const cable = box(g, 0.6, 0.6, Math.hypot(stBz - stTz, topH - botH), lam(0x222), gx, (botH + topH) / 2 + 12, (stBz + stTz) / 2); cable.rotation.x = ang;
    const cabin = new T.Group(); box(cabin, 3.4, 3.6, 3, lam(0xc8372d), 0, 0, 0); box(cabin, 3.6, 0.5, 3.2, white, 0, 2, 0); box(cabin, 3.2, 1.6, 0.1, lam(0x9fd8f2), 0, 0.3, 1.5); scene.add(cabin);
    // Terrasse auf dem Plateau (Deck, Geländer, Schirme, Tische)
    box(g, 30, 0.6, 18, wood, 0, plateauY + 0.3, pcz + 92);
    for (const dx of [-14, 14]) for (const dz of [84, 100]) box(g, 0.4, 2.2, 0.4, woodDk, dx, plateauY + 1.4, pcz + dz);
    for (const dx of [-8, 8]) { box(g, 2, 1.2, 2, lam(0xe8e2d4), dx, plateauY + 1, pcz + 92); const par = new T.Mesh(new T.ConeGeometry(2.4, 1.4, 10), lam(0xd11f2a)); par.position.set(dx, plateauY + 3.1, pcz + 92); g.add(par); }
    // Schneehütten (Plateau + Basis)
    const hut = (px, pz, y2, s) => { box(g, 10 * s, 6 * s, 9 * s, wood, px, y2 + 3 * s, pz); const r = new T.Mesh(new T.ConeGeometry(7.6 * s, 4.6 * s, 4), white); r.position.set(px, y2 + 6 * s + 2.3 * s, pz); r.rotation.y = Math.PI / 4; g.add(r); box(g, 2.2 * s, 3 * s, 0.4, woodDk, px, y2 + 1.5 * s, pz + 4.6 * s); for (let k = 0; k < 4; k++) { const b = new T.Mesh(new T.SphereGeometry(0.2 * s, 6, 5), new T.MeshBasicMaterial({ color: [0xff3030, 0xf2c230, 0x48e07a][k % 3] })); b.position.set(px - 4 * s + k * 2.6 * s, y2 + 6.2 * s, pz + 4.7 * s); g.add(b); } };
    hut(-70, pcz + 36, plateauY, 1); hut(70, pcz - 24, plateauY, 1.1);
    hut(-170, 170, h, 1.2); hut(190, 140, h, 1); hut(-230, -40, h, 1.1); hut(230, -120, h, 1);
    // Ski- & Schlittenverleih auf dem Plateau
    box(g, 14, 8, 12, lam(0x2e5c3a), -75, plateauY + 4, pcz + 44); box(g, 15, 2, 13, white, -75, plateauY + 8.5, pcz + 44);
    box(g, 11, 2.4, 0.5, lam(0xd6b04a), -75, plateauY + 9.6, pcz + 44 + 6.6);
    // großer Weihnachtsbaum auf dem Plateau (immer)
    xmasTree(g, 25, plateauY, pcz, 1.7);
    // verschneiter Wald an der Basis
    for (let i = 0; i < 54; i++) { const a = IE.rnd() * 6.283, rr = 250 + IE.rnd() * 300, tx = Math.cos(a) * rr, tz = Math.sin(a) * rr; if (tz < 230 && tz > -80 && Math.abs(tx) < 90) continue; snowyPine(g, tx, h, tz, 0.8 + IE.rnd() * 0.7, i % 4 === 0); }
    // kleiner Flughafen direkt neben dem Berg (Ostseite) – hier kommt man an
    const aX = 470, aZ = -120;
    box(g, 170, 0.5, 24, lam(0x3b3b42), aX, h + 0.25, aZ);
    for (let i = -4; i <= 4; i++) box(g, 8, 0.52, 1.4, lam(0xdddddd), aX + i * 18, h + 0.27, aZ);
    box(g, 30, 11, 14, lam(0xb9d0e6), aX, h + 5.5, aZ + 42); box(g, 30, 2, 14, lam(0x8fb0cc), aX, h + 11.5, aZ + 42);
    box(g, 6, 16, 6, lam(0xcfe0ef), aX + 14, h + 8, aZ + 44); box(g, 9, 4, 4, lam(0x1a3a5a), aX, h + 8, aZ + 33);
    box(g, 9, 2.2, 0.5, lam(0x3a9bff), aX, h + 10.5, aZ + 49); // Flughafen-Schild
    // ---- kleine verschneite Bergstadt (Westseite, abseits von Piste & Flughafen) ----
    box(g, 230, 0.3, 8, lam(0xe7edf3), -230, h + 0.2, 150);     // verschneite Dorfstraße
    box(g, 8, 0.3, 170, lam(0xe7edf3), -230, h + 0.2, 150);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const vx = -320 + c * 58, vz = 110 + r * 66; if (Math.abs(vx + 230) < 10 || Math.abs(vz - 150) < 10) continue; hut(vx, vz, h, 0.85 + ((r + c) % 2) * 0.25); }
    for (let i = 0; i < 6; i++) snowyPine(g, -340 + i * 44, h, 96, 0.7, i % 2 === 0);
    // Schneemann am Dorfplatz
    { const sm = new T.Group(); sm.position.set(-230, h, 150); g.add(sm); for (const [sy, sr] of [[1.1, 1.1], [2.6, 0.8], [3.7, 0.55]]) { const b = new T.Mesh(new T.SphereGeometry(sr, 10, 8), white); b.position.y = sy; sm.add(b); } box(sm, 0.5, 0.5, 0.5, lam(0x1a1a1f), 0, 4.1, 0); box(sm, 1.1, 0.12, 1.1, lam(0x1a1a1f), 0, 4.35, 0); const no = new T.Mesh(new T.ConeGeometry(0.12, 0.6, 7), lam(0xf28a1a)); no.rotation.x = Math.PI / 2; no.position.set(0, 3.75, 0.5); sm.add(no); }
    const pcxW = cx, pczW = cz + pcz;
    SKI = {
      x: cx, z: cz, h, plateauY, plateau: { x: pcxW, z: pczW, r: topR - 8 },
      sx0: cx - 108, sx1: cx + 108, szTop: cz + szTopL, szBot: cz + szBotL, topH, botH,
      lift: { x: cx + gx, z: cz + stBz }, top: { x: pcxW + 60, z: pczW + 70 }, shop: { x: cx - 75, z: cz + pcz + 44 + 7 },
      cabin, cabA: { x: cx + gx, y: botH + 12, z: cz + stBz }, cabB: { x: cx + gx, y: topH + 12, z: cz + stTz }, cabT: 0,
      slopeH(x, zz) { if (x > this.sx0 && x < this.sx1 && zz > this.szTop && zz < this.szBot) return this.botH + (this.szBot - zz) / (this.szBot - this.szTop) * (this.topH - this.botH); return null; }
    };
    AIRPORTS.push({ id: 'ski', name: '⛷️ Skigebiet', h, desk: { x: cx + aX, z: cz + aZ + 33 }, spawn: { x: cx + aX - 20, z: cz + aZ + 22 } });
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
    const cx = 5400, cz = 4300, h = H0, HS = 620;      // weiter weg als das Skigebiet, aber groß & innerhalb der Welt
    ZONES.push({ x: cx, z: cz, hs: HS, h });
    const g = new T.Group(); g.position.set(cx, 0, cz); scene.add(g);
    box(g, HS * 2, h + 14, HS * 2, lam(0xdcc188), 0, h - (h + 14) / 2, 0);
    // Pyramiden (größer & mehr)
    for (const [dx, dz, r, ph] of [[-40, -60, 90, 110], [90, 10, 60, 74], [180, -90, 42, 52], [-180, 60, 50, 62]]) { const p = new T.Mesh(new T.ConeGeometry(r, ph, 4), lam(0xe0c88a)); p.position.set(dx, h + ph / 2, dz); p.rotation.y = Math.PI / 4; g.add(p); }
    // Sphinx
    box(g, 16, 8, 34, lam(0xd8bd82), -120, h + 4, 60); box(g, 9, 10, 9, lam(0xd8bd82), -120, h + 10, 44);
    // Kamele (verteilt über das größere Land)
    for (let i = 0; i < 12; i++) { const a = IE.rnd() * 6.283, rr = 90 + IE.rnd() * 420; camel(g, Math.cos(a) * rr, h, Math.sin(a) * rr + 40, IE.rnd() * 6.283); }
    // Palmen + Dünen + Häuser (weiter gestreut)
    for (let i = 0; i < 26; i++) { const a = IE.rnd() * 6.283, rr = 130 + IE.rnd() * 450, tx = Math.cos(a) * rr, tz = Math.sin(a) * rr; box(g, 1.2, 8, 1.2, lam(0x7a5a2a), tx, h + 4, tz); const fr = new T.Mesh(new T.SphereGeometry(3.4, 8, 6), lam(0x4f8a39)); fr.position.set(tx, h + 9, tz); fr.scale.y = 0.5; g.add(fr); }
    for (let i = 0; i < 16; i++) { const a = IE.rnd() * 6.283, rr = 250 + IE.rnd() * 330, du = new T.Mesh(new T.SphereGeometry(50 + IE.rnd() * 60, 12, 8, 0, 6.3, 0, 1.57), lam(0xcdb57a)); du.scale.y = 0.35; du.position.set(Math.cos(a) * rr, h - 2, Math.sin(a) * rr); g.add(du); }
    for (let i = 0; i < 12; i++) { const a = IE.rnd() * 6.283, rr = 170 + IE.rnd() * 330, bx = Math.cos(a) * rr, bz = Math.sin(a) * rr; box(g, 10, 7, 10, lam([0xd8c38c, 0xcdb279, 0xe0ca94][i % 3]), bx, h + 3.5, bz); }
    // ---- kleine Wüstenstadt (mit Gasse & Brunnen) ----
    const tcx = -260, tcz = -220;
    box(g, 12, 0.3, 150, lam(0xbfa877), tcx, h + 0.2, tcz);      // Sandgasse
    box(g, 150, 0.3, 12, lam(0xbfa877), tcx, h + 0.2, tcz);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { if (r === 1 && c === 1) continue; const bx = tcx - 60 + c * 60, bz = tcz - 60 + r * 60, bh = 6 + (r + c) % 3 * 3; box(g, 14, bh, 14, lam([0xd8c38c, 0xcdb279, 0xe0ca94, 0xcebf8a][(r + c) % 4]), bx, h + bh / 2, bz); box(g, 15, 0.8, 15, lam(0xb79f6a), bx, h + bh + 0.4, bz); if ((r + c) % 2) box(g, 2.2, 3.2, 0.4, lam(0x6b4a2a), bx, h + 1.6, bz + 7); }
    { const well = new T.Group(); well.position.set(tcx, h, tcz); g.add(well); const ring = new T.Mesh(new T.CylinderGeometry(2.2, 2.4, 2, 12), lam(0xa98f5e)); ring.position.y = 1; well.add(ring); for (const sx of [-2, 2]) box(well, 0.4, 4, 0.4, lam(0x6b4a2a), sx, 3, 0); const rf = new T.Mesh(new T.ConeGeometry(3, 1.6, 4), lam(0xc8341f)); rf.position.y = 5.3; rf.rotation.y = Math.PI / 4; well.add(rf); }
    for (let i = 0; i < 6; i++) { const px = tcx - 70 + i * 28, pz = tcz + 80; box(g, 1.1, 7, 1.1, lam(0x7a5a2a), px, h + 3.5, pz); const fr = new T.Mesh(new T.SphereGeometry(3, 8, 6), lam(0x4f8a39)); fr.position.set(px, h + 8, pz); fr.scale.y = 0.5; g.add(fr); }
    buildAirstrip(g, h);
    AIRPORTS.push({ id: 'pyramiden', name: '🐫 Pyramiden-Land', h, desk: { x: cx + 0, z: cz + 141 }, spawn: { x: cx - 18, z: cz + 118 } });
    // ---- Kamel-Stand (nahe der Ankunft) ----
    const stx = 70, stz = 96;                      // relativ zur Zone-Mitte
    const st = new T.Group(); st.position.set(stx, h, stz); g.add(st);
    // Marktstand/Zelt
    box(st, 7, 0.3, 5, lam(0xcdb279), 0, 0.15, 0);          // Boden-Teppich
    for (const px of [-3, 3]) for (const pz of [-2, 2]) box(st, 0.25, 3, 0.25, lam(0x8a6a3a), px, 1.5, pz);   // Pfosten
    const roof = new T.Mesh(new T.BoxGeometry(7.6, 0.3, 5.6), lam(0xc8341f)); roof.position.set(0, 3.15, 0); st.add(roof);
    box(st, 7.6, 0.3, 5.6, lam(0xe0c88a), 0, 3.45, 0);
    box(st, 6, 1, 1.4, lam(0x9a7340), 0, 0.9, -1.6);        // Theke
    const sign = new T.Mesh(new T.PlaneGeometry(4.6, 1.2), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide })); sign.position.set(0, 2.3, -2.45); st.add(sign);
    // angebundene Kamele am Stand
    camel(g, stx - 7, h, stz + 2, 1.2); camel(g, stx + 7, h, stz + 1, -1.1); camel(g, stx - 2, h, stz + 7, 2.4);
    CAMEL = { x: cx + stx, z: cz + stz, h, ride: null };
  }

  // ---------- Flugbuchung ----------
  function nearDesk() {
    const g = G(); if (!g || g.P.veh || g.P.interior || g.game.state !== 'play') return null;
    const P = g.P; for (const a of AIRPORTS) if (Math.hypot(P.pos.x - a.desk.x, P.pos.z - a.desk.z) < 9) return a;
    return null;
  }
  function flightPrice(from, to) {
    if (to.id === 'italien' || from.id !== 'italien') return 0;   // Rückflug / Flug ab Reiseziel ist kostenlos
    const d = Math.hypot(to.spawn.x - from.spawn.x, to.spawn.z - from.spawn.z); return Math.min(2000000, Math.max(40000, Math.round(d * 8 / 1000) * 1000));
  }
  function openFlightMenu(here) {
    const g = G(); if (!g) return;
    const rows = AIRPORTS.filter(a => a.id !== here.id).map(a => { const price = flightPrice(here, a); const free = price <= 0; return { name: a.name, stat: free ? 'Kostenlos' : 'Flugpreis: ' + g.fmt(price), btns: [{ label: free ? 'Kostenlos fliegen' : 'Fliegen · ' + g.fmt(price), buy: true, fn: () => bookFlight(here, a) }] }; });
    if (IE.xModal) IE.xModal('flight', '✈️ Flughafen · ' + here.name, rows, 'Hinflug ab Italien kostet Geld – Rückflug ist kostenlos. Mit dem eigenen Flugzeug fliegst du immer gratis.');
  }
  function bookFlight(from, to) {
    const g = G(), price = flightPrice(from, to);
    if (price > 0 && (g.S.money || 0) < price) { g.toast('Nicht genug Geld für den Flug', 2.5); return; }
    if (price > 0) { g.S.money = Math.max(0, Math.round(g.S.money - price)); try { g.saveGame(true); } catch (e) {} }
    g.closeModals(); g.teleportTo(to.spawn.x, to.h + 0.1, to.spawn.z);
    g.banner('Angekommen', to.name, 'Guten Aufenthalt!', 4); try { g.sfx('pass'); } catch (e) {}
  }

  // ---------- Gondel, Ski-/Schlittenverleih, Ski & Rodeln ----------
  function nearLift() { const g = G(); if (!g || !SKI || g.P.veh || g.P.interior || g.game.state !== 'play') return null; return Math.hypot(g.P.pos.x - SKI.lift.x, g.P.pos.z - SKI.lift.z) < 7 ? SKI : null; }
  function nearSkiShop() { const g = G(); if (!g || !SKI || g.P.veh || g.P.interior || g.game.state !== 'play') return null; return Math.hypot(g.P.pos.x - SKI.shop.x, g.P.pos.z - SKI.shop.z) < 6 ? SKI : null; }
  function buyGear(what, price) {
    const g = G(), S = g.S; S.skiGear = S.skiGear || { owned: {} }; S.skiGear.owned = S.skiGear.owned || {};
    if (what === 'ski') { if (!S.skiGear.ski) { if ((S.money || 0) < price) { g.toast('Nicht genug Geld', 2); return; } g.S.money -= price; } S.skiGear.ski = true; S.skiGear.sled = null; }
    else { const id = what.split(':')[1]; if (!S.skiGear.owned[id]) { if ((S.money || 0) < price) { g.toast('Nicht genug Geld', 2); return; } g.S.money -= price; S.skiGear.owned[id] = true; } S.skiGear.sled = id; }
    try { g.saveGame(true); } catch (e) {} g.sfx('pass'); openSkiShop();
  }
  // vom Garage-Menü aus bereits gekaufte Ausrüstung an-/ausziehen
  IE.equipSki = function (what) {
    const g = G(), S = g.S; S.skiGear = S.skiGear || { owned: {} }; S.skiGear.owned = S.skiGear.owned || {};
    if (what === 'none') { S.skiGear.ski = false; S.skiGear.sled = null; }
    else if (what === 'ski') { S.skiGear.ski = true; S.skiGear.sled = null; }
    else { const id = what.split(':')[1]; if (S.skiGear.owned[id]) S.skiGear.sled = id; }
    try { g.saveGame(true); } catch (e) {}
  };
  function openSkiShop() {
    const g = G(), S = g.S; S.skiGear = S.skiGear || { owned: {} }; const ow = S.skiGear.owned || {};
    const rows = [
      { name: '🎿 Ski', stat: S.skiGear.ski && !S.skiGear.sled ? 'Angezogen ✓' : (S.skiGear.ski ? 'Gekauft – anziehen' : 'Elegant den Hang runter · ' + g.fmt(80000)), btns: [{ label: S.skiGear.ski ? 'Anziehen' : 'Kaufen · ' + g.fmt(80000), buy: true, off: S.skiGear.ski && !S.skiGear.sled, fn: () => buyGear('ski', 80000) }] },
      { name: '🛷 Holzschlitten', stat: S.skiGear.sled === 'holz' ? 'In Benutzung ✓' : (ow.holz ? 'Gekauft – nehmen' : 'Gemütlich rodeln · ' + g.fmt(60000)), btns: [{ label: ow.holz ? 'Nehmen' : 'Kaufen · ' + g.fmt(60000), buy: true, off: S.skiGear.sled === 'holz', fn: () => buyGear('sled:holz', 60000) }] },
      { name: '🛷 Rennrodel (schnell)', stat: S.skiGear.sled === 'rennrodel' ? 'In Benutzung ✓' : (ow.rennrodel ? 'Gekauft – nehmen' : 'Richtig schnell den Berg runter · ' + g.fmt(150000)), btns: [{ label: ow.rennrodel ? 'Nehmen' : 'Kaufen · ' + g.fmt(150000), buy: true, off: S.skiGear.sled === 'rennrodel', fn: () => buyGear('sled:rennrodel', 150000) }] },
      { name: 'Ausrüstung weglegen', stat: 'Zu Fuß weiter', btns: [{ label: 'Weglegen', fn: () => { S.skiGear.ski = false; S.skiGear.sled = null; try { g.saveGame(true); } catch (e) {} openSkiShop(); } }] }
    ];
    if (IE.xModal) IE.xModal('ski', '🎿 Ski- & Schlittenverleih', rows, 'Kauf Ski oder einen Schlitten und fahr/rodel den Hang hinunter. Mit der Gondel (unten) kommst du wieder hoch.');
  }
  function skiUpdate(dt) {
    const g = G(); if (!g || !SKI || g.game.state !== 'play') return; const P = g.P, S = g.S;
    // Gondel-Kabine fährt hin und her
    if (SKI.cabin) { SKI.cabT = (SKI.cabT + dt * 0.1) % 1; const t = SKI.cabT < 0.5 ? SKI.cabT * 2 : (1 - SKI.cabT) * 2, a = SKI.cabA, b = SKI.cabB; SKI.cabin.position.set(a.x, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t); }
    const gear = S.skiGear || {};
    const onFoot = !P.veh && !P.interior;
    // Auf der Piste: hangabwärts gleiten
    const sh = onFoot ? SKI.slopeH(P.pos.x, P.pos.z) : null;
    if (sh != null && P.pos.y <= sh + 6) {
      P.pos.y = sh; P.onGround = true; P.vy = 0;          // auf der Piste bleiben
      let spd = 20; if (gear.sled) spd = 50; else if (gear.ski) spd = 34;   // auch ohne Ausrüstung rutscht man
      P.pos.z += spd * dt;
      if (!skiUpdate.told) { skiUpdate.told = 1; g.toast(gear.ski || gear.sled ? '⛷️ Fahr/rodel den Hang runter! (Gondel bringt dich wieder hoch)' : '⛷️ Du rutschst den Hang runter – oben gibt es Ski & Schlitten zum Kaufen', 4); }
    }
    // Ausrüstung bleibt sichtbar, solange man sie trägt (verschwindet nicht nach der Fahrt)
    const h = P.h;
    const showSled = onFoot && !!gear.sled, showSki = onFoot && !!gear.ski && !gear.sled;
    if (!showSled && SKI.sledMesh) SKI.sledMesh.visible = false;
    if (!showSki && SKI.skiRig) SKI.skiRig.visible = false;
    if (!h || (!showSled && !showSki)) return;
    // Boden-Neigung in Blickrichtung (damit Ski/Schlitten sich nach vorne neigen)
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), ds = 1.6;
    const hF = IE.groundH(P.pos.x + fx * ds, P.pos.z + fz * ds), hB = IE.groundH(P.pos.x - fx * ds, P.pos.z - fz * ds);
    let pitch = Math.atan2(hB - hF, 2 * ds); if (!isFinite(pitch)) pitch = 0; pitch = Math.max(-0.9, Math.min(0.9, pitch));
    const base = h.group;   // aktuelle Modell-Position -> Ausrüstung klebt am Spieler
    if (showSled) {
      if (!SKI.sledMesh) { SKI.sledMesh = buildSledMesh(); g.scene.add(SKI.sledMesh); }
      if (SKI.sledWood) SKI.sledWood.color.setHex(gear.sled === 'rennrodel' ? 0xc8101a : 0x6b4a2a);
      SKI.sledMesh.visible = true; SKI.sledMesh.rotation.order = 'YXZ';
      SKI.sledMesh.position.copy(base.position); SKI.sledMesh.rotation.set(pitch, P.yaw, 0);
      h.legL.rotation.set(1.1, 0, 0); h.legR.rotation.set(1.1, 0, 0); h.armL.rotation.set(0.3, 0, 0); h.armR.rotation.set(0.3, 0, 0); h.group.rotation.x = pitch + 0.05;
    } else {
      ensureSkiRig(g.scene);
      SKI.skiRig.visible = true; SKI.skiRig.rotation.order = 'YXZ';
      SKI.skiRig.position.copy(base.position); SKI.skiRig.rotation.set(pitch, P.yaw, 0);
      h.legL.rotation.set(0.12, 0, -0.1); h.legR.rotation.set(0.12, 0, 0.1); h.armL.rotation.set(0.35, 0, -0.18); h.armR.rotation.set(0.35, 0, 0.18); h.group.rotation.x = pitch + 0.12;
    }
  }
  // zwei lange Bretter + zwei Skistöcke, als Gruppe die wir an den Spieler setzen
  function ensureSkiRig(scene) {
    if (SKI.skiRig) return;
    const rig = new T.Group();
    const board = lam(0x2a2d33), tip = lam(0xd21f2a), pole = lam(0xb7bcc2);
    const mkSki = (sx) => {
      const sg = new T.Group();
      const b = new T.Mesh(new T.BoxGeometry(0.17, 0.07, 1.95), board); b.position.set(0, 0.05, 0.25); sg.add(b);
      const tp = new T.Mesh(new T.BoxGeometry(0.17, 0.07, 0.28), tip); tp.position.set(0, 0.12, 1.12); tp.rotation.x = -0.55; sg.add(tp);
      sg.position.x = sx; rig.add(sg);
    };
    mkSki(-0.19); mkSki(0.19);
    const mkPole = (px) => {
      const pg = new T.Group();
      const shaft = new T.Mesh(new T.BoxGeometry(0.045, 1.15, 0.045), pole); shaft.position.y = 0.6; pg.add(shaft);
      const grip = new T.Mesh(new T.BoxGeometry(0.07, 0.14, 0.07), lam(0x1a1a1f)); grip.position.y = 1.18; pg.add(grip);
      const basket = new T.Mesh(new T.BoxGeometry(0.17, 0.03, 0.17), pole); basket.position.y = 0.14; pg.add(basket);
      pg.position.set(px, 0, -0.1); pg.rotation.x = 0.28; rig.add(pg);
    };
    mkPole(-0.46); mkPole(0.46);
    rig.visible = false; SKI.skiRig = rig; scene.add(rig);
  }
  // richtiger Holzschlitten: Sitzlatten + zwei Kufen + vorne hochgebogen
  function buildSledMesh() {
    const grp = new T.Group();
    const wood = lam(0x6b4a2a), metal = lam(0x8a8f96);
    SKI.sledWood = wood;
    for (let i = 0; i < 4; i++) { const s = new T.Mesh(new T.BoxGeometry(1.15, 0.08, 0.22), wood); s.position.set(0, 0.36, -0.75 + i * 0.5); grp.add(s); }
    for (const sx of [-0.52, 0.52]) {
      const run = new T.Mesh(new T.BoxGeometry(0.1, 0.1, 2.6), metal); run.position.set(sx, 0.13, 0); grp.add(run);
      for (const sz of [-0.8, 0.8]) { const st = new T.Mesh(new T.BoxGeometry(0.1, 0.26, 0.1), wood); st.position.set(sx, 0.26, sz); grp.add(st); }
      const cu = new T.Mesh(new T.BoxGeometry(0.1, 0.1, 0.55), metal); cu.position.set(sx, 0.3, 1.4); cu.rotation.x = -0.85; grp.add(cu);
    }
    grp.visible = false; return grp;
  }

  // ---------- Kamel reiten ----------
  function nearCamelStand() {
    const g = G(); if (!g || !CAMEL || g.game.state !== 'play') return false;
    const P = g.P; if (P.veh || P.interior) return false;
    return Math.hypot(P.pos.x - CAMEL.x, P.pos.z - CAMEL.z) < 8;
  }
  function mountCamel() {
    const g = G(), P = g.P; if (!CAMEL) return;
    if (!CAMEL.ride) { const grp = new T.Group(); camel(grp, 0, 0, 0, 0); g.scene.add(grp); CAMEL.ride = grp; }
    CAMEL.riding = true; CAMEL.ride.visible = true; g.sfx('pass'); g.toast('🐫 Du reitest ein Kamel! Lauf wie gewohnt – E zum Absteigen', 4);
  }
  function dismountCamel() {
    if (!CAMEL) return; CAMEL.riding = false; if (CAMEL.ride) CAMEL.ride.visible = false;
    const g = G(); if (g && g.P && g.P.h) { g.P.h.legL.rotation.set(0, 0, 0); g.P.h.legR.rotation.set(0, 0, 0); g.P.h.armL.rotation.set(0, 0, 0); g.P.h.armR.rotation.set(0, 0, 0); g.P.h.group.rotation.x = 0; }
  }
  function camelUpdate(dt) {
    const g = G(); if (!g || !CAMEL || !CAMEL.riding) return;
    const P = g.P; if (P.veh || P.interior || g.game.state !== 'play') { dismountCamel(); return; }
    const gh = IE.groundH(P.pos.x, P.pos.z);
    CAMEL.ride.position.set(P.pos.x, gh, P.pos.z); CAMEL.ride.rotation.y = P.yaw - Math.PI / 2;
    P.pos.y = gh + 2.25; P.onGround = true; P.vy = 0;                 // auf dem Kamel sitzen
    const h = P.h; if (h) { h.legL.rotation.set(0.9, 0, -0.3); h.legR.rotation.set(0.9, 0, 0.3); h.armL.rotation.set(0.55, 0, 0); h.armR.rotation.set(0.55, 0, 0); h.group.rotation.x = 0; }
  }

  // ---------- Build-Hook (nach dem kompletten Welt-Build) ----------
  function buildAll(scene) {
    if (IE.water) IE.water.scale.set(2.6, 2.6, 1);      // riesiges Meer -> keine sichtbare Welt-Grenze
    // (Himmel NICHT skalieren: die Kugel folgt der Kamera; größer als die Sichtweite -> schwarzer Rand am Horizont)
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
  const farH = (x, z) => { if (SKI) { const p = SKI.plateau; if (Math.hypot(x - p.x, z - p.z) < p.r) return SKI.plateauY; const sh = SKI.slopeH(x, z); if (sh != null) return sh; } return zoneH(x, z); };
  IE.groundH = function (x, z) { if (x > -ITX && x < ITX && z > ITZ0 && z < ITZ1) return _gh(x, z); const h = farH(x, z); return h != null ? h : _gh(x, z); };
  IE.supportH = function (x, z, y) { if (x > -ITX && x < ITX && z > ITZ0 && z < ITZ1) return _sh(x, z, y); const h = farH(x, z); return h != null ? h : _sh(x, z, y); };

  // ---------- Prompt / Aktion ----------
  const _ep = IE.extraPrompt, _ea = IE.extraAct;
  IE.extraPrompt = function () { try { if (CAMEL && CAMEL.riding) return '<b>E</b> · 🐫 Absteigen'; if (nearDesk()) return '<b>E</b> · ✈️ Flug buchen'; if (nearSkiShop()) return '<b>E</b> · 🎿 Ski & Schlitten mieten'; if (nearLift()) return '<b>E</b> · 🚡 Mit der Gondel hoch'; if (nearCamelStand()) return '<b>E</b> · 🐫 Kamel reiten'; } catch (e) {} return _ep ? _ep.call(this) : ''; };
  IE.extraAct = function () { try { if (CAMEL && CAMEL.riding) { dismountCamel(); return true; } const a = nearDesk(); if (a) { openFlightMenu(a); return true; } if (nearSkiShop()) { openSkiShop(); return true; } const sk = nearLift(); if (sk) { G().teleportTo(sk.top.x, sk.plateauY + 0.3, sk.top.z); G().toast('🚡 Oben angekommen! Fahr oder rodel den Hang hinunter', 3); return true; } if (nearCamelStand()) { mountCamel(); return true; } } catch (e) {} return _ea ? _ea.call(this) : false; };

  // ---------- Ski-/Kamel-Update in extraUpdate einhängen ----------
  const _eu = IE.extraUpdate;
  IE.extraUpdate = function (dt) { if (_eu) _eu(dt); try { skiUpdate(dt); } catch (e) {} try { camelUpdate(dt); } catch (e) {} };

  IE.airports = AIRPORTS;
})();
