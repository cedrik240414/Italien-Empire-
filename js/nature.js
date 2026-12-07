// ===== ITALIEN EMPIRE – Tierwelt (Vice-City-Stil) + Tornado =====
// Flamingos, Alligatoren, Haie, Delfine und ein umherziehender Tornado.
'use strict';
(function () {
  const T = THREE, IE = window.IE;
  const G = () => window.IEgame;
  const lam = c => new T.MeshLambertMaterial({ color: c });
  const basic = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: o !== undefined, opacity: o === undefined ? 1 : o });
  const N = IE.nature = {};
  let animals = [], tornado = null, built = false;

  function P() { return G().P; }
  function depth(x, z) { try { return -IE.terrainH(x, z); } catch (e) { return -10; } }  // >0 = Wassertiefe
  function box(p, w, h, d, c, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function findWater(cx, cz, minD, maxD, maxR) {
    for (let r = 80; r < (maxR || 1400); r += 55) for (let a = 0; a < 6.283; a += 0.35) {
      const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, d = depth(x, z);
      if (d >= minD && d <= maxD) return { x, z };
    }
    return null;
  }
  function anchor(id, fx, fz) { const c = IE.cityById && IE.cityById[id]; return c && typeof c.x === 'number' ? { x: c.x, z: c.z } : { x: fx, z: fz }; }

  // ---------- Tier-Modelle ----------
  function flamingo() {
    const g = new T.Group(); const pink = 0xff6fa3, pink2 = 0xff87b4;
    const body = new T.Mesh(new T.SphereGeometry(0.6, 10, 8), lam(pink)); body.scale.set(1.4, 0.9, 0.8); body.position.y = 1.5; g.add(body);
    for (const s of [-0.18, 0.18]) { const leg = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.5, 6), lam(0xd9557f)); leg.position.set(s, 0.75, 0); g.add(leg); }
    const neck = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 1.2, 6), lam(pink2)); neck.position.set(0.5, 2.1, 0); neck.rotation.z = -0.5; g.add(neck);
    const head = new T.Mesh(new T.SphereGeometry(0.22, 8, 6), lam(pink2)); head.position.set(0.85, 2.5, 0); g.add(head);
    box(g, 0.3, 0.1, 0.1, 0x1a1a1f, 1.05, 2.45, 0);   // Schnabel
    return g;
  }
  function gator() {
    const g = new T.Group(); const grn = 0x3a5a2a, grn2 = 0x2e4a22;
    box(g, 1.1, 0.5, 3.4, grn, 0, 0, 0);               // Körper
    box(g, 0.7, 0.4, 1.3, grn2, 0, 0.02, 2.2);         // Schnauze
    box(g, 0.5, 0.25, 1.0, grn, 0, 0.12, 2.1);
    for (let i = 0; i < 5; i++) { const c = new T.Mesh(new T.ConeGeometry(0.14, 0.3, 4), lam(grn2)); c.position.set(0, 0.32, -1.2 + i * 0.55); g.add(c); }
    box(g, 0.4, 0.3, 2.2, grn, 0, 0, -2.6); box(g, 0.25, 0.2, 1.4, grn2, 0, 0, -3.7); // Schwanz
    for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.1, 6, 5), basic(0xf2d21a)); e.position.set(s * 0.22, 0.28, 2.0); g.add(e); }
    return g;
  }
  function shark() {
    const g = new T.Group(); const grey = 0x6b7682, wh = 0xe8edf2;
    const body = new T.Mesh(new T.SphereGeometry(1, 12, 8), lam(grey)); body.scale.set(1, 1, 3.4); body.position.y = -0.3; g.add(body);
    box(g, 0.1, 1.4, 1.0, grey, 0, 0.6, 0.2);          // Rückenflosse
    const tail = new T.Mesh(new T.ConeGeometry(0.7, 1.4, 4), lam(grey)); tail.position.set(0, 0, -3.2); tail.rotation.x = -Math.PI / 2; g.add(tail);
    box(g, 1.6, 0.6, 0.1, wh, 0, -0.5, 1.6);           // Bauch hell
    return g;
  }
  function dolphin() {
    const g = new T.Group(); const grey = 0x7f8c99;
    const body = new T.Mesh(new T.SphereGeometry(0.8, 12, 8), lam(grey)); body.scale.set(1, 1, 2.6); g.add(body);
    box(g, 0.08, 0.8, 0.6, grey, 0, 0.5, 0);
    const snout = new T.Mesh(new T.ConeGeometry(0.3, 0.9, 8), lam(grey)); snout.position.set(0, 0, 1.9); snout.rotation.x = Math.PI / 2; g.add(snout);
    const tail = new T.Mesh(new T.ConeGeometry(0.5, 0.9, 4), lam(grey)); tail.position.set(0, 0, -2.1); tail.rotation.x = -Math.PI / 2; g.add(tail);
    box(g, 1.3, 0.5, 0.08, 0xdfe6ec, 0, -0.4, 0.3);
    return g;
  }

  function spawn(kind, model, x, z, homeR, speed, danger) {
    const g = model; g.position.set(x, 0, z); G().scene.add(g);
    animals.push({ kind, g, x, z, home: { x, z }, homeR, speed, dir: Math.random() * 6.283, t: Math.random() * 10, danger, cd: 0, leap: Math.random() * 6 });
  }

  function buildAnimals(scene) {
    // Flamingos – flache Küste bei Palermo (Süden)
    const pal = anchor('palermo', 1050, 1650);
    const shallow = findWater(pal.x, pal.z, 1.2, 5, 900);
    if (shallow) for (let i = 0; i < 7; i++) { const a = Math.random() * 6.283, r = Math.random() * 22; spawn('flamingo', flamingo(), shallow.x + Math.cos(a) * r, shallow.z + Math.sin(a) * r, 24, 0.6); }
    // Alligatoren – flaches Wasser bei Palermo & Neapel
    for (const id of ['palermo', 'neapel']) { const c = anchor(id, pal.x, pal.z); const w = findWater(c.x, c.z, 1.5, 6, 900); if (w) for (let i = 0; i < 2; i++) spawn('gator', gator(), w.x + (Math.random() - 0.5) * 30, w.z + (Math.random() - 0.5) * 30, 60, 3, 'bite'); }
    // Haie – tiefes Meer
    const deep = findWater(pal.x, pal.z, 12, 60, 1300) || findWater(0, 0, 12, 60, 1600);
    if (deep) for (let i = 0; i < 3; i++) spawn('shark', shark(), deep.x + (Math.random() - 0.5) * 120, deep.z + (Math.random() - 0.5) * 120, 220, 7, 'bite');
    // Delfine – tiefes Meer (springen, ungefährlich)
    if (deep) for (let i = 0; i < 4; i++) spawn('dolphin', dolphin(), deep.x + (Math.random() - 0.5) * 160, deep.z + (Math.random() - 0.5) * 160, 240, 9);
  }

  function updateAnimals(dt) {
    const g = G(), p = P();
    for (const a of animals) {
      a.t += dt; if (a.cd > 0) a.cd -= dt;
      // Schwimm-/Laufrichtung mit leichtem Wandern
      a.dir += (Math.random() - 0.5) * dt * 1.2;
      let nx = a.x + Math.sin(a.dir) * a.speed * dt, nz = a.z + Math.cos(a.dir) * a.speed * dt;
      const needWater = a.kind !== 'flamingo';
      const okDepth = needWater ? depth(nx, nz) > (a.kind === 'gator' ? 0.8 : 6) : true;
      const inHome = Math.hypot(nx - a.home.x, nz - a.home.z) < a.homeR;
      if (okDepth && inHome) { a.x = nx; a.z = nz; } else { a.dir += 2.2; }       // umdrehen
      // Höhe & Pose je nach Tierart
      if (a.kind === 'dolphin') {
        a.leap += dt; const ph = a.leap % 5;                                        // alle 5s ein Sprung
        const arc = ph < 1.4 ? Math.sin(ph / 1.4 * Math.PI) : 0;
        a.g.position.set(a.x, arc * 3.2 - 0.3, a.z); a.g.rotation.set(-arc * 0.9 + (ph < 0.7 ? -0.6 : 0.6) * (arc > 0 ? 1 : 0), a.dir, 0);
      } else if (a.kind === 'shark') {
        a.g.position.set(a.x, -0.3 + Math.sin(a.t * 1.5) * 0.08, a.z); a.g.rotation.y = a.dir; a.g.rotation.z = Math.sin(a.t * 2) * 0.1;
      } else if (a.kind === 'gator') {
        a.g.position.set(a.x, -0.12, a.z); a.g.rotation.y = a.dir;
      } else { // flamingo steht/watet
        a.g.position.set(a.x, -0.1 + Math.sin(a.t * 0.8) * 0.03, a.z); a.g.rotation.y = a.dir + Math.sin(a.t * 0.5) * 0.3;
      }
      // Gefahr für schwimmende Spieler
      if (a.danger && p && p.swim && !g.game.dead && a.cd <= 0) {
        const d = Math.hypot(p.pos.x - a.x, p.pos.z - a.z);
        if (d < (a.kind === 'shark' ? 7 : 5)) {
          a.cd = 1.3; if (g.hurtPlayer) g.hurtPlayer(a.kind === 'shark' ? 10 : 7);
          if (g.sfx) g.sfx('hit'); g.toast(a.kind === 'shark' ? '🦈 Ein Hai greift dich an – raus aus dem Wasser!' : '🐊 Ein Alligator beißt zu!', 2.2);
        }
      }
    }
  }

  // ---------- TORNADO ----------
  function buildTornado(scene) {
    const g = new T.Group();
    const mat = new T.MeshBasicMaterial({ color: 0x6b6f78, transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false });
    const funnel = new T.Mesh(new T.CylinderGeometry(4, 34, 150, 20, 8, true), mat); funnel.position.y = 75; g.add(funnel);
    const inner = new T.Mesh(new T.CylinderGeometry(2, 22, 150, 16, 1, true), new T.MeshBasicMaterial({ color: 0x40434a, transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false })); inner.position.y = 75; g.add(inner);
    const rings = [];
    for (let i = 0; i < 7; i++) { const r = 6 + i * 4; const ring = new T.Mesh(new T.TorusGeometry(r, 1.1, 8, 20), new T.MeshBasicMaterial({ color: 0x55585f, transparent: true, opacity: 0.45, depthWrite: false })); ring.rotation.x = Math.PI / 2; ring.position.y = 12 + i * 20; g.add(ring); rings.push(ring); }
    const debris = [];
    for (let i = 0; i < 10; i++) { const b = new T.Mesh(new T.BoxGeometry(1.2, 1.2, 1.2), lam([0x7a5a2a, 0x888d96, 0x4a4f56][i % 3])); g.add(b); debris.push(b); }
    g.visible = false; scene.add(g);
    // Rundkurs über Land – aber nur ganz selten aktiv
    tornado = { g, funnel, inner, rings, debris, pathA: Math.random() * 6.283, cx: 0, cz: -300, pathR: 950, t: 0, x: 0, z: 0, warned: 0, active: false, cd: 240 + Math.random() * 300, life: 0 };
  }
  function updateTornado(dt) {
    if (!tornado) return; const g = G(), p = P(); const t = tornado; t.t += dt;
    // Erscheint nur selten: lange Pause, dann kurzer Auftritt
    if (!t.active) {
      t.g.visible = false; t.cd -= dt;
      if (t.cd <= 0) { t.active = true; t.life = 55 + Math.random() * 50; t.pathA = Math.random() * 6.283; t.g.visible = true; t.warned = 0; if (g.banner) g.banner('🌪️ Unwetter', 'Ein Tornado zieht auf!', 'Halte Abstand – er verschwindet bald wieder', 4); }
      return;
    }
    t.life -= dt;
    if (t.life <= 0) { t.active = false; t.g.visible = false; t.cd = 540 + Math.random() * 720; return; }  // danach 9–21 Min Pause
    t.pathA += dt * 0.035;                                   // langsame Wanderung
    t.x = t.cx + Math.cos(t.pathA) * t.pathR; t.z = t.cz + Math.sin(t.pathA) * t.pathR;
    let gy = 0; try { gy = IE.groundH(t.x, t.z); } catch (e) {}
    t.g.position.set(t.x, Math.max(0, gy), t.z);
    t.funnel.rotation.y += dt * 3; t.inner.rotation.y -= dt * 4.5;
    for (let i = 0; i < t.rings.length; i++) t.rings[i].rotation.z += dt * (2 + i * 0.3);
    for (let i = 0; i < t.debris.length; i++) { const a = t.t * 2 + i * 0.63, h = 6 + (i / t.debris.length) * 120, r = 5 + (h / 120) * 28; t.debris[i].position.set(Math.cos(a) * r, h, Math.sin(a) * r); t.debris[i].rotation.set(a, a * 1.3, 0); }
    // Wirkung auf den Spieler in der Nähe
    if (p && !g.game.dead) {
      const d = Math.hypot(p.pos.x - t.x, p.pos.z - t.z);
      if (d < 45 && p.pos.y < gy + 60) {
        if (g.game.time - t.warned > 3) { t.warned = g.game.time; g.toast('🌪️ Ein Tornado! Bring dich in Sicherheit!', 2.5); }
        const push = (1 - d / 45);
        const ang = Math.atan2(p.pos.x - t.x, p.pos.z - t.z);
        if (p.veh) { p.veh.pos.x += Math.sin(ang) * push * 30 * dt; p.veh.pos.z += Math.cos(ang) * push * 30 * dt; if (push > 0.5) p.veh.health -= 40 * dt; }
        else { p.pos.x += Math.sin(ang) * push * 14 * dt; p.pos.z += Math.cos(ang) * push * 14 * dt; if (d < 18) { p.vy = Math.max(p.vy || 0, 10 + push * 8); p.onGround = false; } if (g.hurtPlayer && push > 0.6) g.hurtPlayer(10 * dt); }
      }
    }
  }
  N.tornadoPos = () => tornado ? { x: tornado.x, z: tornado.z } : null;

  // ---------- Einhängen ----------
  const _bw = IE.buildWorld;
  IE.buildWorld = function (scene) {
    if (_bw) _bw(scene);
    if (built) return; built = true;
    try { buildAnimals(scene); } catch (e) { console.error('Tiere', e); }
    try { buildTornado(scene); } catch (e) { console.error('Tornado', e); }
  };
  const _eu = IE.extraUpdate;
  IE.extraUpdate = function (dt) {
    if (_eu) _eu.call(this, dt);
    const g = G(); if (!g || g.game.state !== 'play') return;
    try { updateAnimals(dt); } catch (e) {}
    try { updateTornado(dt); } catch (e) {}
  };
  N.count = () => animals.length;
})();
