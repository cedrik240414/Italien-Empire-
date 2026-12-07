// ===== ITALIEN EMPIRE – Noch mehr Secrets (Teil 3): 15 weitere versteckte Fundorte quer durch Italien =====
'use strict';
(function () {
  const T = THREE, IE = window.IE;
  const G = () => window.IEgame;
  const lam = c => new T.MeshLambertMaterial({ color: c });
  const basic = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: o !== undefined, opacity: o === undefined ? 1 : o });
  const S3 = IE.secrets3 = {};
  let items = [], built = false;

  function P() { return G().P; }
  function night() { return IE.nightFactor || 0; }
  function gh(x, z) { try { return IE.groundH(x, z); } catch (e) { return 8; } }
  function depth(x, z) { try { return -IE.terrainH(x, z); } catch (e) { return -10; } }
  function box(p, w, h, d, c, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function cyl(p, rt, rb, h, c, x, y, z, s) { const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, s || 10), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function sph(p, r, c, x, y, z) { const m = new T.Mesh(new T.SphereGeometry(r, 12, 10), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function cone(p, r, h, c, x, y, z, s) { const m = new T.Mesh(new T.ConeGeometry(r, h, s || 12), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function glowball(p, r, c, o, y) { const m = new T.Mesh(new T.SphereGeometry(r, 12, 10), basic(c, o)); m.position.y = y || 0; p.add(m); p.userData.glow = m; return m; }
  function anchor(id, fx, fz) { const c = IE.cityById && IE.cityById[id]; return c && typeof c.x === 'number' ? { x: c.x, z: c.z } : { x: fx, z: fz }; }
  function findLand(cx, cz, maxR, hiMin) { for (let r = 180; r < (maxR || 1000); r += 55) for (let a = Math.random(); a < 6.283; a += 0.35) { const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, g = gh(x, z); if (g > (hiMin || 2) && g < 240 && depth(x, z) < 0.3) return { x, z, y: g }; } return null; }
  function findShallow(cx, cz, maxR) { for (let r = 200; r < (maxR || 1500); r += 70) for (let a = 0; a < 6.283; a += 0.3) { const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, d = depth(x, z); if (d > 2 && d < 14) return { x, z }; } return null; }
  function findHigh(cx, cz) { let best = { x: cx, z: cz, y: gh(cx, cz) }; for (let r = 120; r < 800; r += 70) for (let a = 0; a < 6.283; a += 0.4) { const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, y = gh(x, z); if (y > best.y && depth(x, z) < 0.3) best = { x, z, y }; } return best; }

  // flag, title, sub, amount, place: 'land'|'sea'|'high', anchor, radius, make(group), upd(obj,dt,n)
  const DEFS = [
    { id: 'bottleFound', t: 'Die Flaschenpost', s: 'Eine alte Flasche treibt im Wasser – mit einer Schatzkarte darin', amt: 800000, place: 'sea', a: ['cagliari', -2200, 3200], r: 16,
      make: g => { const b = cyl(g, 0.3, 0.4, 2, 0x3a7a4a, 0, 0.6, 0, 8); b.rotation.z = 1.3; cyl(g, 0.15, 0.2, 0.4, 0xcaa26a, 0.9, 1.0, 0, 6).rotation.z = 1.3; },
      upd: (o, dt, n, o2) => { o.group.position.y = Math.sin((o._t = (o._t || 0) + dt) * 0.9) * 0.4; } },
    { id: 'planeWreckFound', t: 'Das Flugzeugwrack', s: 'Hoch in den Bergen liegt ein zerschelltes Flugzeug', amt: 2200000, place: 'high', a: ['milan', -200, -1200], r: 16,
      make: g => { const b = cyl(g, 1.2, 1.4, 9, 0xbfc4c8, 0, 1.4, 0, 12); b.rotation.set(0.3, 0, 0.2); box(g, 10, 0.3, 2, 0xbfc4c8, -1, 1.6, 2).rotation.z = 0.2; cone(g, 1.3, 3, 0x9aa0a4, 0, 3.4, -4.5, 12); box(g, 14, 0.4, 0.3, 0x3a2e22, 6, 0.3, -2).rotation.y = 0.4; } },
    { id: 'statueFound', t: 'Die goldene Statue', s: 'Eine versteckte goldene Figur glänzt zwischen den Hügeln', amt: 2400000, place: 'land', a: ['rom', 600, 700], r: 12,
      make: g => { const gold = new T.MeshBasicMaterial({ color: 0xffd24a }); const base = new T.Mesh(new T.BoxGeometry(3, 1.5, 3), lam(0x8a8378)); base.position.y = 0.75; g.add(base); const body = new T.Mesh(new T.CylinderGeometry(0.7, 0.9, 3.4, 12), gold); body.position.y = 3.2; g.add(body); const head = new T.Mesh(new T.SphereGeometry(0.7, 12, 10), gold); head.position.y = 5.3; g.add(head); const arm = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 2.4, 8), gold); arm.position.set(0.3, 4.6, 0); arm.rotation.z = -1.1; g.add(arm); glowball(g, 3.5, 0xffe38a, 0.1, 3.5); },
      upd: (o, dt, n) => { o.group.rotation.y += dt * 0.25; if (o.group.userData.glow) o.group.userData.glow.material.opacity = 0.08 + Math.abs(Math.sin((o._t = (o._t || 0) + dt) * 1.5)) * 0.1; } },
    { id: 'footprintFound', t: 'Der Riesen-Fußabdruck', s: 'Ein gewaltiger Fußabdruck im Waldboden … von was?', amt: 1200000, place: 'land', a: ['turin', 500, 400], r: 12,
      make: g => { const d = new T.Mesh(new T.CylinderGeometry(3.2, 3.5, 0.6, 20), lam(0x2a2018)); d.position.y = -0.2; g.add(d); for (let i = 0; i < 5; i++) { const toe = new T.Mesh(new T.SphereGeometry(0.7 - i * 0.08, 10, 8), lam(0x241c14)); toe.position.set((i - 2) * 1.1, -0.1, 4); g.add(toe); } } },
    { id: 'pirateFound', t: 'Die Piraten-Schatztruhe', s: 'Am einsamen Strand ragt eine goldgefüllte Truhe aus dem Sand', amt: 3000000, place: 'land', a: ['palermo', 900, 1600], r: 11, hiMin: 1.5,
      make: g => { box(g, 3, 1.6, 2, 0x5a3a1e, 0, 0.8, 0); const lid = box(g, 3.1, 0.7, 2.1, 0x6a4524, 0, 1.7, -0.9); lid.rotation.x = -0.7; for (let i = 0; i < 8; i++) sph(g, 0.3, 0xffd24a, (Math.random() - 0.5) * 2, 1.5 + Math.random() * 0.3, (Math.random() - 0.5) * 1.2).material = new T.MeshBasicMaterial({ color: 0xffd24a }); glowball(g, 2.4, 0xffe38a, 0.12, 1.4); },
      upd: (o, dt) => { if (o.group.userData.glow) o.group.userData.glow.material.opacity = 0.08 + Math.abs(Math.sin((o._t = (o._t || 0) + dt) * 2)) * 0.1; } },
    { id: 'fairyFound', t: 'Der Feenring', s: 'Nachts leuchtet ein Kreis aus Pilzen magisch im Wald', amt: 1500000, place: 'land', a: ['florenz', -500, 500], r: 10, nightOnly: true,
      make: g => { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, mg = new T.Group(); mg.position.set(Math.cos(a) * 3, 0, Math.sin(a) * 3); cyl(mg, 0.12, 0.16, 0.5, 0xf0e8d8, 0, 0.25, 0, 6); const cap = sph(mg, 0.45, 0xd14a7a, 0, 0.6, 0); cap.scale.y = 0.6; g.add(mg); } glowball(g, 3.5, 0x9a6aff, 0.0, 0.6); },
      upd: (o, dt, n) => { if (o.group.userData.glow) o.group.userData.glow.material.opacity = n > 0.5 ? 0.12 + Math.abs(Math.sin((o._t = (o._t || 0) + dt) * 2)) * 0.14 : 0; } },
    { id: 'mineFound', t: 'Die verlassene Mine', s: 'Ein dunkler Stolleneingang – darin glitzern Kristalle', amt: 2600000, place: 'high', a: ['milan', 400, -900], r: 12,
      make: g => { box(g, 6, 5, 1.5, 0x3a2e22, 0, 2.5, 0); const hole = box(g, 3, 3.6, 0.6, 0x060606, 0, 1.8, 0.8); box(g, 0.5, 4, 0.5, 0x4a3a28, -2, 2, 0.9); box(g, 0.5, 4, 0.5, 0x4a3a28, 2, 2, 0.9); box(g, 4.5, 0.5, 0.5, 0x4a3a28, 0, 3.8, 0.9); for (let i = 0; i < 4; i++) { const cr = new T.Mesh(new T.OctahedronGeometry(0.4 + Math.random() * 0.3, 0), new T.MeshBasicMaterial({ color: 0x6af0ff })); cr.position.set(-1.2 + i * 0.8, 0.6 + Math.random(), 1.0); g.add(cr); } glowball(g, 2, 0x6af0ff, 0.1, 1.5); },
      upd: (o, dt) => { if (o.group.userData.glow) o.group.userData.glow.material.opacity = 0.08 + Math.abs(Math.sin((o._t = (o._t || 0) + dt) * 2.5)) * 0.1; } },
    { id: 'wishFound', t: 'Der Wünschelbrunnen', s: 'Ein alter Brunnen – wer hineinschaut, wird reich belohnt', amt: 1000000, place: 'land', a: ['bologna', -300, 300], r: 9,
      make: g => { const ring = new T.Mesh(new T.CylinderGeometry(1.8, 1.8, 1.4, 16, 1, true), lam(0x7a7066)); ring.position.y = 0.7; g.add(ring); const water = new T.Mesh(new T.CylinderGeometry(1.6, 1.6, 0.1, 16), new T.MeshBasicMaterial({ color: 0x2a6aa0 })); water.position.y = 1.0; g.add(water); for (const sx of [-1.8, 1.8]) cyl(g, 0.12, 0.12, 2.4, 0x4a3a28, sx, 2, 0, 6); const roof = cone(g, 2.4, 1.2, 0x8a2a24, 0, 3.6, 0, 4); } },
    { id: 'stoneFound', t: 'Der Steinkreis', s: 'Uralte Monolithen stehen rätselhaft im Kreis', amt: 2000000, place: 'land', a: ['turin', -700, 200], r: 16,
      make: g => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; const st = box(g, 1.4, 5 + Math.random(), 1, 0x8a8378, Math.cos(a) * 7, 2.6, Math.sin(a) * 7); st.rotation.y = a; if (i % 2 === 0) box(g, 3, 1, 1, 0x7a7066, Math.cos(a) * 7, 5.3, Math.sin(a) * 7).rotation.y = a; } } },
    { id: 'chessFound', t: 'Das Riesen-Schachbrett', s: 'Ein gigantisches Schachbrett mit mannshohen Figuren', amt: 900000, place: 'land', a: ['venedig', -400, -300], r: 13,
      make: g => { for (let x = 0; x < 8; x++) for (let z = 0; z < 8; z++) { const t2 = box(g, 1.5, 0.15, 1.5, (x + z) % 2 ? 0xf0ebe0 : 0x1a1a1a, (x - 3.5) * 1.5, 0.08, (z - 3.5) * 1.5); } cyl(g, 0.5, 0.7, 2.4, 0xf0ebe0, -5.25, 1.2, -5.25, 10); cyl(g, 0.5, 0.7, 2.4, 0x1a1a1a, 5.25, 1.2, 5.25, 10); cyl(g, 0.4, 0.5, 3, 0xf0ebe0, -5.25, 1.5, -3.75, 10); } },
    { id: 'cropFound', t: 'Der Kornkreis', s: 'Ein perfektes Muster liegt flach im Feld – wer war das?', amt: 1300000, place: 'land', a: ['bologna', 500, -400], r: 20,
      make: g => { const ring1 = new T.Mesh(new T.RingGeometry(6, 7.5, 32), new T.MeshBasicMaterial({ color: 0xcaa23a, side: T.DoubleSide })); ring1.rotation.x = -Math.PI / 2; ring1.position.y = 0.05; g.add(ring1); const ring2 = new T.Mesh(new T.RingGeometry(3, 4, 32), new T.MeshBasicMaterial({ color: 0xcaa23a, side: T.DoubleSide })); ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.05; g.add(ring2); const disc = new T.Mesh(new T.CircleGeometry(1.5, 24), new T.MeshBasicMaterial({ color: 0xcaa23a })); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.05; g.add(disc); } },
    { id: 'balloonFound', t: 'Der Heißluftballon', s: 'Ein abgestürzter Ballon hängt schlaff in den Bäumen', amt: 1100000, place: 'land', a: ['genua', 300, 300], r: 13,
      make: g => { const env = new T.Mesh(new T.SphereGeometry(4, 14, 12), lam(0xd1453b)); env.scale.y = 1.2; env.position.y = 5; g.add(env); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const str = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 4, 4), lam(0x3a2e22)); str.position.set(Math.cos(a) * 1.2, 2, Math.sin(a) * 1.2); g.add(str); } box(g, 2, 1.5, 2, 0x5a3a1e, 0, 0.75, 0); },
      upd: (o, dt) => { o.group.rotation.y = Math.sin((o._t = (o._t || 0) + dt) * 0.4) * 0.1; } },
    { id: 'dinoFound', t: 'Das Dino-Skelett', s: 'Im Wüstensand ragt das Skelett eines Urzeit-Giganten empor', amt: 3500000, place: 'land', a: [null, 4700, 3800], r: 16,
      make: g => { const bone = 0xe8e0cc; const spine = cyl(g, 0.4, 0.4, 14, bone, 0, 5, 0, 8); spine.rotation.z = Math.PI / 2; for (let i = 0; i < 10; i++) { const rib = new T.Mesh(new T.TorusGeometry(2 - Math.abs(i - 5) * 0.2, 0.18, 6, 10, Math.PI), lam(bone)); rib.position.set(-6 + i * 1.3, 5, 0); rib.rotation.y = Math.PI / 2; g.add(rib); } cyl(g, 0.5, 0.2, 3, bone, -7.5, 5, 0, 8).rotation.z = 1.2; const skull = sph(g, 1.1, bone, 7.6, 5.4, 0); skull.scale.z = 1.6; for (const sx of [-6, -3, 1, 4]) cyl(g, 0.2, 0.25, 5, bone, sx, 2.5, 1.5, 6); } },
    { id: 'lighthouseFound', t: 'Das Leuchtturm-Geisterlicht', s: 'Ein verlassener Leuchtturm – nachts kreist ein kaltes Licht', amt: 1800000, place: 'land', a: ['neapel', -200, 600], r: 16, hiMin: 1.5, nightOnly: true,
      make: g => { cyl(g, 1.6, 2.4, 14, 0xf0ece2, 0, 7, 0, 16); for (let i = 0; i < 3; i++) new T.Mesh(new T.TorusGeometry(2 - i * 0, 0.2, 6, 16), lam(0xd1453b)); const stripe = cyl(g, 1.75, 2.0, 3, 0xd1453b, 0, 5, 0, 16); const top = cyl(g, 2.2, 1.6, 3, 0x2a2e36, 0, 15.5, 0, 16); const lamp = new T.Mesh(new T.SphereGeometry(1, 10, 8), basic(0xfff0b0, 0.9)); lamp.position.y = 15.5; g.add(lamp); glowball(g, 5, 0xfff0b0, 0, 15.5); g.userData.lamp = lamp; },
      upd: (o, dt, n) => { const lamp = o.group.userData.lamp; o._t = (o._t || 0) + dt; if (o.group.userData.glow) o.group.userData.glow.material.opacity = n > 0.5 ? 0.1 + Math.abs(Math.sin(o._t * 1.5)) * 0.15 : 0; if (lamp) lamp.material.opacity = n > 0.5 ? 0.5 + Math.abs(Math.sin(o._t * 1.5)) * 0.5 : 0.1; } },
    { id: 'ventFound', t: 'Der Lavaschlot', s: 'Aus einem Felsspalt glüht heiße Lava – Vorsicht!', amt: 2800000, place: 'high', a: ['palermo', -300, -200], r: 12,
      make: g => { const rock = new T.Mesh(new T.ConeGeometry(5, 4, 8), lam(0x2a241e)); rock.position.y = 2; g.add(rock); const lava = new T.Mesh(new T.CylinderGeometry(1.6, 1.6, 0.6, 12), new T.MeshBasicMaterial({ color: 0xff5a2a })); lava.position.y = 3.9; g.add(lava); glowball(g, 3, 0xff6a2a, 0.15, 4); for (let i = 0; i < 5; i++) { const em = new T.Mesh(new T.SphereGeometry(0.3, 8, 8), new T.MeshBasicMaterial({ color: 0xff7a2a })); em.position.set((Math.random() - 0.5) * 2, 4 + Math.random() * 2, (Math.random() - 0.5) * 2); g.add(em); } },
      upd: (o, dt) => { o._t = (o._t || 0) + dt; if (o.group.userData.glow) o.group.userData.glow.material.opacity = 0.12 + Math.abs(Math.sin(o._t * 3)) * 0.14; } }
  ];

  const ALL = DEFS.map(d => d.id);
  function foundCount() { const S = G().S; return ALL.reduce((n, f) => n + (S[f] ? 1 : 0), 0); }
  function reward(def) {
    const g = G(), S = g.S; if (S[def.id]) return; S[def.id] = true;
    g.addMoney(def.amt); if (g.sfx) g.sfx('cash'); if (g.saveGame) g.saveGame();
    g.banner('🗺️ Geheimnis entdeckt (' + foundCount() + '/' + ALL.length + ')', def.t, def.s + ' · + ' + g.fmt(def.amt), 5);
    if (foundCount() >= ALL.length && !S.explorerBonus) {
      S.explorerBonus = true; S.skins = S.skins || []; if (!S.skins.includes('entdecker')) S.skins.push('entdecker');
      g.addMoney(15000000); if (g.saveGame) g.saveGame();
      setTimeout(() => g.banner('🧭 ALLE FUNDORTE ENTDECKT', 'Meister-Entdecker!', 'Entdecker-Outfit freigeschaltet + ' + g.fmt(15000000), 7), 1200);
    }
  }

  function build(scene) {
    for (const def of DEFS) {
      try {
        const a = anchor(def.a[0], def.a[1], def.a[2]);
        let spot;
        if (def.place === 'sea') spot = findShallow(a.x, a.z, 1600) || { x: a.x, z: a.z };
        else if (def.place === 'high') { spot = findHigh(a.x, a.z); }
        else spot = findLand(a.x, a.z, 1100, def.hiMin) || { x: a.x, z: a.z, y: gh(a.x, a.z) };
        const y = def.place === 'sea' ? 0 : (spot.y != null ? spot.y : gh(spot.x, spot.z));
        const grp = new T.Group(); grp.position.set(spot.x, y, spot.z); grp.rotation.y = Math.random() * 6.283;
        def.make(grp); scene.add(grp);
        items.push({ def, group: grp, x: spot.x, z: spot.z });
      } catch (e) { console.error('secret3 ' + def.id, e); }
    }
  }
  function update(dt) {
    const g = G(), p = P(), n = night();
    for (const it of items) {
      if (it.def.upd) try { it.def.upd(it, dt, n); } catch (e) {}
      if (g.S[it.def.id]) continue;
      if (it.def.nightOnly && n < 0.5) continue;
      if (Math.hypot(p.pos.x - it.x, p.pos.z - it.z) < it.def.r && !p.veh) reward(it.def);
    }
  }

  // ---------- Einhängen ----------
  const _bw = IE.buildWorld;
  IE.buildWorld = function (scene) { if (_bw) _bw(scene); if (built) return; built = true; try { build(scene); } catch (e) { console.error('secrets3', e); } };
  const _eu = IE.extraUpdate;
  IE.extraUpdate = function (dt) { if (_eu) _eu.call(this, dt); const g = G(); if (!g || g.game.state !== 'play') return; try { update(dt); } catch (e) {} };
  S3.spots = () => items.map(it => ({ id: it.def.id, x: it.x, z: it.z }));
  S3.count = () => ALL.length;
})();
