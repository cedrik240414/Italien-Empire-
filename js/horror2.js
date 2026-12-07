// ===== ITALIEN EMPIRE – Gruselige Geheimnisse (Teil 2): 10 weitere Grusel-Secrets, teils mit kurzer Story =====
'use strict';
(function () {
  const T = THREE, IE = window.IE;
  const G = () => window.IEgame;
  const lam = c => new T.MeshLambertMaterial({ color: c });
  const basic = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: o !== undefined, opacity: o === undefined ? 1 : o });
  const H2 = IE.horror2 = {};
  let items = [], built = false;

  function P() { return G().P; }
  function night() { return IE.nightFactor || 0; }
  function gh(x, z) { try { return IE.groundH(x, z); } catch (e) { return 8; } }
  function depth(x, z) { try { return -IE.terrainH(x, z); } catch (e) { return -10; } }
  function box(p, w, h, d, c, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function cyl(p, rt, rb, h, c, x, y, z, s) { const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, s || 8), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function sph(p, r, c, x, y, z) { const m = new T.Mesh(new T.SphereGeometry(r, 12, 10), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function cone(p, r, h, c, x, y, z, s) { const m = new T.Mesh(new T.ConeGeometry(r, h, s || 10), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function basicMesh(p, geo, c, o, x, y, z) { const m = new T.Mesh(geo, basic(c, o)); m.position.set(x || 0, y || 0, z || 0); p.add(m); return m; }
  function deadTree(p, x, z, s) { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s || 1); cyl(g, 0.4, 0.6, 6, 0x241c14, 0, 3, 0, 6); for (let i = 0; i < 5; i++) { const br = cyl(g, 0.12, 0.2, 2.5, 0x241c14, 0, 5.5 + i * 0.2, 0, 5); br.rotation.set((Math.random() - 0.5) * 2, Math.random() * 6, (Math.random() - 0.5) * 2); } p.add(g); return g; }
  function anchor(id, fx, fz) { const c = IE.cityById && IE.cityById[id]; return c && typeof c.x === 'number' ? { x: c.x, z: c.z } : { x: fx, z: fz }; }
  function findLand(cx, cz, maxR, hiMin) { for (let r = 180; r < (maxR || 1000); r += 55) for (let a = Math.random(); a < 6.283; a += 0.35) { const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, g = gh(x, z); if (g > (hiMin || 2) && g < 240 && depth(x, z) < 0.3) return { x, z, y: g }; } return null; }
  function findShore(cx, cz, maxR) { for (let r = 180; r < (maxR || 1400); r += 60) for (let a = 0; a < 6.283; a += 0.3) { const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, g = gh(x, z); if (g > 1 && g < 6 && depth(x, z) < 0.3) return { x, z, y: g }; } return null; }

  // id, title, sub, amount, anchor, radius, nightOnly, make(group), upd(obj,dt,n), story:[[who,text],...]
  const DEFS = [
    { id: 'statueBleedFound', t: 'Die blutende Statue', s: 'Aus den Augen der Marmorfigur rinnt nachts dunkles Blut', amt: 2200000, a: ['rom', -400, 500], r: 11, night: true,
      make: g => { const base = box(g, 2.4, 1, 2.4, 0x6a6258, 0, 0.5, 0); const body = cyl(g, 0.7, 0.95, 3.4, 0xe8e4da, 0, 2.7, 0, 12); const head = sph(g, 0.7, 0xe8e4da, 0, 4.6, 0); const t1 = basicMesh(g, new T.PlaneGeometry(0.12, 1.6), 0x8a0a0a, 0.0, -0.22, 3.8, 0.66); const t2 = basicMesh(g, new T.PlaneGeometry(0.12, 1.6), 0x8a0a0a, 0.0, 0.22, 3.8, 0.66); g.userData.tears = [t1, t2]; },
      upd: (o, dt, n) => { const op = n > 0.5 ? 0.7 : 0; o.group.userData.tears.forEach(m => m.material.opacity = op); },
      story: [['???', 'Die alte Frau sagte: „Berühre sie nicht, wenn sie weint.“'], ['Du', 'Es ist nur Marmor … oder?'], ['???', 'Vor hundert Jahren verschwand hier ein ganzes Dorf. Die Statue blieb.']] },
    { id: 'dollsFound', t: 'Die Puppen im Wald', s: 'Dutzende alte Puppen hängen stumm in den Bäumen', amt: 1600000, a: ['florenz', 600, -600], r: 12, night: false,
      make: g => { for (let i = 0; i < 10; i++) { const d = new T.Group(); const a = Math.random() * 6.283, r = 2 + Math.random() * 5; d.position.set(Math.cos(a) * r, 2.5 + Math.random() * 2, Math.sin(a) * r); box(d, 0.5, 0.9, 0.3, [0x8a3a4a, 0x4a5a3a, 0x7a6a3a][i % 3], 0, 0, 0); sph(d, 0.3, 0xe8d0b0, 0, 0.7, 0); const rope = cyl(d, 0.03, 0.03, 2, 0x2a2018, 0, 1.8, 0, 4); d.rotation.z = (Math.random() - 0.5) * 0.6; g.add(d); } deadTree(g, 0, 0, 1.3); },
      story: [['Du', 'Wer hängt denn so viele Puppen in einen Baum …'], ['Kind (flüstert)', 'Das waren wir nicht. Die kommen jede Nacht von selbst zurück.']] },
    { id: 'gallowsFound', t: 'Der Galgenbaum', s: 'Ein toter Baum mit baumelnden Schlingen – was hing hier einst?', amt: 1900000, a: ['bologna', -600, -500], r: 12, night: true,
      make: g => { const tr = deadTree(g, 0, 0, 1.6); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283; const rope = cyl(g, 0.04, 0.04, 3, 0x2a2018, Math.cos(a) * 2.5, 7, Math.sin(a) * 2.5, 4); const loop = new T.Mesh(new T.TorusGeometry(0.35, 0.06, 6, 10), lam(0x2a2018)); loop.position.set(Math.cos(a) * 2.5, 5.4, Math.sin(a) * 2.5); g.add(loop); } } },
    { id: 'nunFound', t: 'Die stumme Nonne', s: 'Eine dunkle Gestalt steht reglos da – und dreht den Kopf immer zu dir', amt: 2600000, a: ['milan', -500, 600], r: 12, night: true,
      make: g => { const robe = cone(g, 1.3, 4.2, 0x14120f, 0, 2.1, 0, 12); const hood = sph(g, 0.9, 0x14120f, 0, 4, 0); const face = sph(g, 0.55, 0xd8d2c4, 0, 3.9, 0.55); const e1 = basicMesh(g, new T.SphereGeometry(0.1, 8, 8), 0x000000, 1, -0.2, 4.0, 0.95); const e2 = basicMesh(g, new T.SphereGeometry(0.1, 8, 8), 0x000000, 1, 0.2, 4.0, 0.95); g.userData.face = face; },
      upd: (o, dt, n) => { const p = P(); o.group.rotation.y = Math.atan2(p.pos.x - o.x, p.pos.z - o.z); o.group.visible = n > 0.4; },
      story: [['Du', 'Hallo? Alles in Ordnung?'], ['…', 'Die Gestalt antwortet nicht. Sie dreht nur langsam den Kopf.'], ['…', 'Egal, wohin du gehst – ihr Blick folgt dir.'], ['Du', 'Ich sollte besser gehen.']] },
    { id: 'moorFound', t: 'Das Blutmoor', s: 'Ein Sumpf mit rot gefärbtem Wasser und bleichen Knochen', amt: 2100000, a: ['neapel', -700, -400], r: 14, night: false,
      make: g => { const w = basicMesh(g, new T.CircleGeometry(9, 24), 0x5a0e0e, 0.9, 0, 0.1, 0); w.rotation.x = -Math.PI / 2; for (let i = 0; i < 8; i++) { const a = Math.random() * 6.283, r = Math.random() * 7; cyl(g, 0.08, 0.1, 1 + Math.random(), 0xe8e0cc, Math.cos(a) * r, 0.5, Math.sin(a) * r, 5).rotation.z = Math.random(); } sph(g, 0.5, 0xe8e0cc, 2, 0.4, 1).scale.z = 1.3; },
      upd: (o, dt, n) => {} },
    { id: 'screamTunnelFound', t: 'Der schreiende Tunnel', s: 'Aus dem alten Tunnel hallen Schreie – an den Wänden rote Handabdrücke', amt: 2400000, a: ['turin', 600, -600], r: 13, night: true,
      make: g => { const arch = box(g, 8, 6, 3, 0x3a342c, 0, 3, 0); const hole = basicMesh(g, new T.PlaneGeometry(4, 4.4), 0x000000, 1, 0, 2.6, 1.55); for (let i = 0; i < 6; i++) basicMesh(g, new T.PlaneGeometry(0.4, 0.5), 0x7a0a0a, 0.8, -3 + Math.random() * 6, 1 + Math.random() * 3.5, 1.56); g.userData.scr = 0; },
      upd: (o, dt, n) => { const g = G(), p = P(); if (n < 0.4) return; o.group.userData.scr = (o.group.userData.scr || 0) - dt; if (o.group.userData.scr <= 0 && Math.hypot(p.pos.x - o.x, p.pos.z - o.z) < 40) { o.group.userData.scr = 4 + Math.random() * 4; if (g.sfx) g.sfx('fail', 0.4); } } },
    { id: 'asylumFound', t: 'Die verlassene Klinik', s: 'Hinter zerbrochenen Fenstern flackert Licht – und etwas bewegt sich', amt: 2800000, a: ['genua', -500, -500], r: 14, night: true,
      make: g => { box(g, 16, 8, 10, 0x2a2e2a, 0, 4, 0); for (let i = 0; i < 5; i++) { const lit = i === 2; box(g, 1.6, 2, 0.3, lit ? 0x3a3a1a : 0x101410, -6 + i * 3, 5, 5.1); } box(g, 2.4, 3.6, 0.3, 0x060806, 0, 1.8, 5.2); const gur = new T.Group(); gur.position.set(7, 0, 8); box(gur, 1, 0.3, 2.4, 0x8a9088, 0, 1, 0); for (const [wx, wz] of [[0.4, 1], [-0.4, 1], [0.4, -1], [-0.4, -1]]) cyl(gur, 0.12, 0.12, 1, 0x555, wx, 0.5, wz, 6); g.add(gur); const win = box(g, 1.6, 2, 0.32, 0x3a3a1a, 0, 5, 5.12); g.userData.win = win; },
      upd: (o, dt, n) => { const w = o.group.userData.win; if (!w) return; const flick = Math.abs(Math.sin((o._t = (o._t || 0) + dt) * 7)); w.material.color.setHex(n > 0.5 ? (flick > 0.5 ? 0x6a6a2a : 0x101410) : 0x101410); },
      story: [['Akte', 'Patient 14 wurde nie entlassen. Die Klinik schloss über Nacht.'], ['Du', 'Da oben … hat sich gerade etwas am Fenster bewegt.'], ['…', 'Das Licht flackert. Jemand – oder etwas – ist noch hier.']] },
    { id: 'lakeChildFound', t: 'Das Kind am See', s: 'Am Ufer steht ein bleiches Kind – kommst du näher, ist es verschwunden', amt: 2300000, a: ['milan', 700, -300], r: 8, night: true,
      make: g => { const mats = []; const mk = (geo, x, y, z) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0xcfd8e8, transparent: true, opacity: 0 })); m.position.set(x, y, z); g.add(m); mats.push(m.material); return m; }; mk(new T.CylinderGeometry(0.3, 0.4, 1.1, 8), 0, 0.55, 0); mk(new T.SphereGeometry(0.32, 10, 8), 0, 1.3, 0); g.userData.mats = mats; },
      upd: (o, dt, n) => { const p = P(); const d = Math.hypot(p.pos.x - o.x, p.pos.z - o.z); const op = n > 0.5 ? Math.max(0, Math.min(0.85, (d - 5) / 18)) : 0; o.group.userData.mats.forEach(m => m.opacity = op); },
      story: [['Kind', '„Spielst du mit mir? Alle anderen sind schon gegangen …“'], ['Du', 'Wo sind deine Eltern?'], ['…', 'Du blinzelst – und das Kind ist fort. Nur nasse Fußspuren führen in den See.']] },
    { id: 'butcherFound', t: 'Die Hütte im Hinterwald', s: 'Eine einsame Hütte, an der Decke Haken – du willst nicht wissen, wofür', amt: 3000000, a: ['bologna', 700, 500], r: 12, night: false,
      make: g => { box(g, 7, 4, 6, 0x3a2e22, 0, 2, 0); cone(g, 5.2, 2, 0x2a2018, 0, 5, 0, 4); box(g, 1.8, 3, 0.3, 0x1a140e, 0, 1.5, 3.1); for (let i = 0; i < 4; i++) { const hk = cyl(g, 0.04, 0.04, 1.2, 0x888, -2 + i * 1.3, 3.2, 1.5, 4); const loop = new T.Mesh(new T.TorusGeometry(0.2, 0.05, 6, 8), lam(0x888)); loop.position.set(-2 + i * 1.3, 2.5, 1.5); g.add(loop); if (i % 2) sph(g, 0.25, 0x7a1a1a, -2 + i * 1.3, 2.3, 1.5); } },
      story: [['Du', 'Hallo? Ist da jemand?'], ['…', 'Die Tür steht offen. Drinnen tropft es leise.'], ['Notiz an der Wand', '„Frisch ist am besten.“'], ['Du', 'Nichts wie weg hier.']] },
    { id: 'crowsFound', t: 'Die Krähenversammlung', s: 'Hunderte Krähen um eine Vogelscheuche – und die dreht den Kopf', amt: 1700000, a: ['turin', -500, 500], r: 12, night: false,
      make: g => { const sc = new T.Group(); cyl(sc, 0.12, 0.12, 4, 0x4a3a28, 0, 2, 0, 6); box(sc, 3, 0.2, 0.2, 0x4a3a28, 0, 3, 0); box(sc, 1.6, 1.8, 0.6, 0x7a6a3a, 0, 3.4, 0); const head = sph(sc, 0.6, 0xd8c89a, 0, 4.6, 0); box(sc, 0.5, 0.1, 0.1, 0x000, 0, 4.6, 0.55); sc.userData.head = head; g.add(sc); g.userData.sc = sc; for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, r = 2 + Math.random() * 6; sph(g, 0.22, 0x0a0a0a, Math.cos(a) * r, 0.3 + (Math.random() < 0.3 ? 3 : 0), Math.sin(a) * r); } },
      upd: (o, dt, n) => { const sc = o.group.userData.sc; if (sc && sc.userData.head) sc.userData.head.rotation.y = Math.sin((o._t = (o._t || 0) + dt) * 0.6) * 1.2; } }
  ];

  const ALL = DEFS.map(d => d.id);
  function cnt() { const S = G().S; return ALL.reduce((n, f) => n + (S[f] ? 1 : 0), 0); }
  function checkBonus() {
    const g = G(), S = g.S; if (cnt() < ALL.length || S.nightmareBonus) return;
    S.nightmareBonus = true; S.skins = S.skins || []; if (!S.skins.includes('albtraum')) S.skins.push('albtraum');
    g.addMoney(12000000); if (g.saveGame) g.saveGame();
    setTimeout(() => g.banner('💀 ALLE 10 GRUSEL-GEHEIMNISSE', 'Nichts macht dir mehr Angst', 'Albtraum-Outfit freigeschaltet + ' + g.fmt(12000000), 7), 1300);
  }
  function discover(it) {
    const g = G(), S = g.S, def = it.def; if (S[def.id]) return; S[def.id] = true;
    if (g.sfx) g.sfx('fail');
    const pay = () => { g.addMoney(def.amt); if (g.sfx) g.sfx('cash'); if (g.saveGame) g.saveGame(); g.banner('🕯️ Grusel-Geheimnis (' + cnt() + '/' + ALL.length + ')', def.t, def.s + ' · + ' + g.fmt(def.amt), 5); checkBonus(); };
    if (def.story && g.showDialog) { try { g.showDialog(def.story.map(l => l.slice()), pay); return; } catch (e) {} }
    pay();
  }

  function build(scene) {
    for (const def of DEFS) {
      try {
        const a = anchor(def.a[0], def.a[1], def.a[2]);
        const spot = (def.id === 'moorFound' ? findShore(a.x, a.z, 1500) : (def.id === 'lakeChildFound' ? findShore(a.x, a.z, 1500) : findLand(a.x, a.z, 1100))) || { x: a.x, z: a.z, y: gh(a.x, a.z) };
        const grp = new T.Group(); grp.position.set(spot.x, spot.y != null ? spot.y : gh(spot.x, spot.z), spot.z); grp.rotation.y = Math.random() * 6.283;
        def.make(grp); scene.add(grp);
        items.push({ def, group: grp, x: spot.x, z: spot.z });
      } catch (e) { console.error('horror2 ' + def.id, e); }
    }
  }
  function update(dt) {
    const g = G(), p = P(), n = night();
    for (const it of items) {
      if (it.def.upd) try { it.def.upd(it, dt, n); } catch (e) {}
      if (g.S[it.def.id]) continue;
      if (it.def.night && n < 0.45) continue;
      if (Math.hypot(p.pos.x - it.x, p.pos.z - it.z) < it.def.r && !p.veh) discover(it);
    }
  }

  // ---------- Einhängen ----------
  const _bw = IE.buildWorld;
  IE.buildWorld = function (scene) { if (_bw) _bw(scene); if (built) return; built = true; try { build(scene); } catch (e) { console.error('horror2', e); } };
  const _eu = IE.extraUpdate;
  IE.extraUpdate = function (dt) { if (_eu) _eu.call(this, dt); const g = G(); if (!g || g.game.state !== 'play') return; try { update(dt); } catch (e) {} };
  H2.spots = () => items.map(it => ({ id: it.def.id, x: it.x, z: it.z, story: !!it.def.story }));
  H2.count = () => ALL.length;
  H2.foundCount = cnt;
})();
