// ===== ITALIEN EMPIRE – Noch viel mehr Secrets: 10 goldene Gnome + Landmarken (Riesen-Ente, UFO-Wrack, Meteorkrater, Riesen-Teddy, Geisterauto) =====
'use strict';
(function () {
  const T = THREE, IE = window.IE;
  const G = () => window.IEgame;
  const lam = c => new T.MeshLambertMaterial({ color: c });
  const basic = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: o !== undefined, opacity: o === undefined ? 1 : o });
  const S2 = IE.secrets2 = {};
  let gnomes = [], duck = null, wreck = null, crater = null, teddy = null, ghostCar = null, built = false;

  function P() { return G().P; }
  function night() { return IE.nightFactor || 0; }
  function gh(x, z) { try { return IE.groundH(x, z); } catch (e) { return 8; } }
  function depth(x, z) { try { return -IE.terrainH(x, z); } catch (e) { return -10; } }
  function box(p, w, h, d, c, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function cyl(p, rt, rb, h, c, x, y, z, seg) { const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 10), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function sph(p, r, c, x, y, z) { const m = new T.Mesh(new T.SphereGeometry(r, 12, 10), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function anchor(id, fx, fz) { const c = IE.cityById && IE.cityById[id]; return c && typeof c.x === 'number' ? { x: c.x, z: c.z } : { x: fx, z: fz }; }
  function findLand(cx, cz, maxR) { for (let r = 180; r < (maxR || 900); r += 55) for (let a = Math.random(); a < 6.283; a += 0.35) { const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, g = gh(x, z); if (g > 2 && g < 240 && depth(x, z) < 0.3) return { x, z, y: g }; } return null; }
  function findDeep(cx, cz, minD, maxR) { for (let r = 250; r < (maxR || 1800); r += 90) for (let a = 0; a < 6.283; a += 0.3) { const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (depth(x, z) > minD) return { x, z }; } return null; }

  function reward(flag, title, sub, amount) {
    const g = G(), S = g.S; if (S[flag]) return false; S[flag] = true;
    g.addMoney(amount); if (g.sfx) g.sfx('cash'); if (g.saveGame) g.saveGame();
    g.banner('🔎 Geheimnis entdeckt', title, sub + ' · + ' + g.fmt(amount), 5);
    return true;
  }

  // ---------- 10 GOLDENE GNOME ----------
  function makeGnome() {
    const g = new T.Group();
    cyl(g, 0.55, 0.75, 1.0, 0x1f66c0, 0, 0.5, 0, 10);              // Körper (blauer Mantel)
    sph(g, 0.5, 0xf0d2b0, 0, 1.15, 0);                             // Kopf
    const hat = new T.Mesh(new T.ConeGeometry(0.55, 1.1, 12), lam(0xcc2222)); hat.position.set(0, 1.75, 0); g.add(hat); // rote Zipfelmütze
    sph(g, 0.42, 0xf5f5f5, 0, 0.95, 0.28);                          // weißer Bart
    sph(g, 0.1, 0xffbb77, 0, 1.2, 0.46);                            // Nase
    // goldener Glanz-Sockel
    const base = new T.Mesh(new T.CylinderGeometry(0.7, 0.8, 0.25, 14), new T.MeshBasicMaterial({ color: 0xffd24a })); base.position.y = 0.12; g.add(base);
    const halo = new T.Mesh(new T.SphereGeometry(1.4, 12, 10), basic(0xffe38a, 0.14)); halo.position.y = 1; g.add(halo);
    g.userData.halo = halo;
    return g;
  }
  function buildGnomes(scene) {
    // Verstreut an bekannten Orten quer durch Italien
    const places = [
      ['rom', 0, 0], ['milan', 0, 0], ['venedig', 0, 0], ['florenz', 0, 0], ['neapel', 0, 0],
      ['palermo', 0, 0], ['bologna', 0, 0], ['turin', 0, 0], ['genua', 0, 0], ['cagliari', 0, 0]
    ];
    const S = G().S; S.gnomes = S.gnomes || [];
    gnomes = [];
    for (let i = 0; i < places.length; i++) {
      const a = anchor(places[i][0], 0, (i - 5) * 500);
      const spot = findLand(a.x + 120, a.z - 120, 700) || { x: a.x + 160, z: a.z + 160, y: gh(a.x + 160, a.z + 160) };
      const gn = makeGnome(); gn.position.set(spot.x, spot.y, spot.z); gn.rotation.y = Math.random() * 6.283;
      if (S.gnomes.includes(i)) gn.visible = false;
      scene.add(gn);
      gnomes.push({ i, x: spot.x, z: spot.z, y: spot.y, group: gn, t: Math.random() * 6 });
    }
  }
  function updateGnomes(dt) {
    const g = G(), p = P(), S = g.S;
    for (const gn of gnomes) {
      if (S.gnomes.includes(gn.i)) { if (gn.group.visible) gn.group.visible = false; continue; }
      gn.t += dt; gn.group.rotation.y += dt * 1.1; gn.group.position.y = gn.y + 0.15 + Math.sin(gn.t * 2) * 0.12;
      const h = gn.group.userData.halo; if (h) h.material.opacity = 0.1 + Math.abs(Math.sin(gn.t * 3)) * 0.12;
      if (Math.hypot(p.pos.x - gn.x, p.pos.z - gn.z) < 4 && !p.veh) {
        S.gnomes.push(gn.i); gn.group.visible = false; g.addMoney(150000); if (g.sfx) g.sfx('cash'); if (g.saveGame) g.saveGame();
        const n = S.gnomes.length;
        if (n >= 10) {
          g.addMoney(10000000); S.skins = S.skins || []; if (!S.skins.includes('gnom')) S.skins.push('gnom');
          g.banner('🧙 ALLE 10 GNOME GEFUNDEN!', 'Goldrausch', 'Gnom-Outfit freigeschaltet + ' + g.fmt(10000000), 7);
        } else {
          g.toast('🧙 Goldener Gnom ' + n + '/10  (+ ' + g.fmt(150000) + ')', 'ok');
        }
      }
    }
  }

  // ---------- RIESEN-GUMMIENTE (im Meer) ----------
  function buildDuck(scene) {
    const a = anchor('palermo', 1600, 2600); const d = findDeep(a.x, a.z, 6, 1600) || { x: a.x + 500, z: a.z - 500 };
    const g = new T.Group(); g.position.set(d.x, 0, d.z); scene.add(g);
    sph(g, 14, 0xffd21a, 0, 6, 0);                                  // Körper
    const neck = cyl(g, 5, 6, 10, 0xffd21a, 0, 16, 7, 12);
    sph(g, 7, 0xffd21a, 0, 22, 10);                                 // Kopf
    const beak = new T.Mesh(new T.ConeGeometry(3, 7, 10), lam(0xff7b1a)); beak.rotation.x = Math.PI / 2; beak.position.set(0, 21, 18); g.add(beak); // Schnabel
    sph(g, 1.3, 0x111111, 3, 24, 15); sph(g, 1.3, 0x111111, -3, 24, 15); // Augen
    duck = { x: d.x, z: d.z, group: g, t: 0 };
  }
  function updateDuck(dt) {
    if (!duck) return; const g = G(), p = P(); duck.t += dt;
    duck.group.position.y = Math.sin(duck.t * 0.8) * 1.2; duck.group.rotation.y = Math.sin(duck.t * 0.3) * 0.15;
    if (Math.hypot(p.pos.x - duck.x, p.pos.z - duck.z) < 26) reward('duckFound', 'Die Riesen-Gummiente', 'Mitten im Meer schwimmt eine gigantische gelbe Ente …', 2500000);
  }

  // ---------- ABGESTÜRZTES UFO-WRACK (Wüste) ----------
  function buildWreck(scene) {
    const PYR = { x: 5400, z: 4300 }; const spot = findLand(PYR.x - 600, PYR.z - 500, 1400) || { x: PYR.x - 700, z: PYR.z - 500, y: gh(PYR.x - 700, PYR.z - 500) };
    const g = new T.Group(); g.position.set(spot.x, spot.y, spot.z); g.rotation.set(0.4, Math.random() * 6.28, 0.25); scene.add(g); // schief im Sand
    const saucer = new T.Mesh(new T.CylinderGeometry(9, 2, 2.6, 20), lam(0x7a8690)); saucer.position.y = 1; g.add(saucer);
    const dome = new T.Mesh(new T.SphereGeometry(3.6, 14, 8, 0, 6.28, 0, 1.1), new T.MeshLambertMaterial({ color: 0x1a2a2a, transparent: true, opacity: 0.6 })); dome.position.y = 2.2; g.add(dome);
    box(g, 5, 0.6, 2, 0x5a6670, 10, 0.6, 3); box(g, 0.6, 0.6, 4, 0x5a6670, 13, 0.7, 2); // abgebrochene Trümmer
    const scar = box(g, 24, 0.3, 6, 0x3a2e22, 16, -0.8, 0); scar.rotation.y = 0.3;        // Schleifspur im Sand
    // grüner Rauch/Glow
    const glow = new T.Mesh(new T.SphereGeometry(6, 12, 10), basic(0x7dff6a, 0.1)); glow.position.y = 2; g.add(glow);
    wreck = { x: spot.x, z: spot.z, group: g, glow, t: 0 };
  }
  function updateWreck(dt) {
    if (!wreck) return; const g = G(), p = P(); wreck.t += dt;
    wreck.glow.material.opacity = 0.06 + Math.abs(Math.sin(wreck.t * 2)) * 0.12;
    if (Math.hypot(p.pos.x - wreck.x, p.pos.z - wreck.z) < 12 && !p.veh) reward('ufoWreckFound', 'Das UFO-Wrack', 'Etwas ist hier in der Wüste abgestürzt …', 3000000);
  }

  // ---------- METEORKRATER MIT GLÜHSTEIN ----------
  function buildCrater(scene) {
    const a = anchor('turin', -900, -1600); const spot = findLand(a.x - 300, a.z - 400, 1100) || { x: a.x - 400, z: a.z - 400, y: gh(a.x - 400, a.z - 400) };
    const g = new T.Group(); g.position.set(spot.x, spot.y, spot.z); scene.add(g);
    const ring = new T.Mesh(new T.TorusGeometry(11, 3.2, 10, 24), lam(0x4a3a2c)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.2; g.add(ring); // Kraterwall
    const floor = new T.Mesh(new T.CylinderGeometry(10, 10, 0.4, 24), lam(0x2a221a)); floor.position.y = -0.3; g.add(floor);
    const rock = new T.Mesh(new T.DodecahedronGeometry(2.4, 0), new T.MeshBasicMaterial({ color: 0xff5a2a })); rock.position.y = 1.4; g.add(rock);  // Meteorit
    const glow = new T.Mesh(new T.SphereGeometry(4.5, 12, 10), basic(0xff7a2a, 0.18)); glow.position.y = 1.4; g.add(glow);
    crater = { x: spot.x, z: spot.z, group: g, rock, glow, t: 0 };
  }
  function updateCrater(dt) {
    if (!crater) return; const g = G(), p = P(); crater.t += dt;
    crater.rock.rotation.y += dt * 0.6; crater.rock.rotation.x += dt * 0.3;
    crater.glow.material.opacity = 0.12 + Math.abs(Math.sin(crater.t * 2.5)) * 0.14;
    const n = night(); crater.glow.material.opacity *= (1 + n * 0.8);
    if (Math.hypot(p.pos.x - crater.x, p.pos.z - crater.z) < 12 && !p.veh) reward('craterFound', 'Der Meteorkrater', 'Ein glühender Stein aus dem All liegt im Krater …', 2800000);
  }

  // ---------- RIESEN-TEDDY AUF DEM BERGGIPFEL ----------
  function buildTeddy(scene) {
    // Villa Calabra liegt bei x:1080 z:995 h:112 – wir setzen den Teddy auf einen nahen Gipfel
    let best = { x: 1080, z: 995, y: gh(1080, 995) };
    for (let r = 120; r < 700; r += 70) for (let a = 0; a < 6.283; a += 0.4) { const x = 1080 + Math.cos(a) * r, z = 995 + Math.sin(a) * r, y = gh(x, z); if (y > best.y && depth(x, z) < 0.3) best = { x, z, y }; }
    const g = new T.Group(); g.position.set(best.x, best.y, best.z); scene.add(g);
    const br = 0x8a5a2a, br2 = 0xb07a3a;
    sph(g, 5, br, 0, 6, 0);                                         // Bauch
    sph(g, 3.2, br, 0, 12, 0);                                      // Kopf
    sph(g, 1.3, br, -2.1, 14.2, 0); sph(g, 1.3, br, 2.1, 14.2, 0);  // Ohren
    sph(g, 1.3, 0xf0e0c0, -2.1, 14.2, 0.3); sph(g, 1.3, 0xf0e0c0, 2.1, 14.2, 0.3);
    sph(g, 1.6, br2, 0, 11, 2.6);                                   // Schnauze
    sph(g, 0.5, 0x161616, -1.2, 12.8, 2.8); sph(g, 0.5, 0x161616, 1.2, 12.8, 2.8); // Augen
    sph(g, 0.6, 0x161616, 0, 11.4, 4);                              // Nase
    for (const sx of [-1, 1]) { sph(g, 1.8, br, sx * 5.2, 6.5, 0); sph(g, 1.8, br, sx * 2.8, 1, 2.5); } // Arme/Beine
    teddy = { x: best.x, z: best.z, group: g, t: 0 };
  }
  function updateTeddy(dt) {
    if (!teddy) return; const g = G(), p = P(); teddy.t += dt;
    teddy.group.rotation.y = Math.sin(teddy.t * 0.2) * 0.1;
    if (Math.hypot(p.pos.x - teddy.x, p.pos.z - teddy.z) < 14) reward('teddyFound', 'Der Riesen-Teddy', 'Auf dem Gipfel thront ein gigantischer Teddybär …', 2600000);
  }

  // ---------- GEISTERAUTO (fährt nachts, verschwindet beim Näherkommen) ----------
  function buildGhostCar(scene) {
    const g = new T.Group(); g.visible = false; scene.add(g);
    const pale = new T.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.45, depthWrite: false });
    const body = new T.Mesh(new T.BoxGeometry(2.2, 1.0, 4.6), pale); body.position.y = 0.8; g.add(body);
    const cab = new T.Mesh(new T.BoxGeometry(2.0, 0.9, 2.4), pale); cab.position.set(0, 1.6, -0.2); g.add(cab);
    for (const [wx, wz] of [[1.1, 1.5], [-1.1, 1.5], [1.1, -1.5], [-1.1, -1.5]]) { const w = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.3, 10), new T.MeshBasicMaterial({ color: 0x223044, transparent: true, opacity: 0.5 })); w.rotation.z = Math.PI / 2; w.position.set(wx, 0.5, wz); g.add(w); }
    const hl1 = new T.Mesh(new T.SphereGeometry(0.35, 8, 8), basic(0xff4444, 0.9)); hl1.position.set(0.7, 0.9, 2.3); g.add(hl1);
    const hl2 = new T.Mesh(new T.SphereGeometry(0.35, 8, 8), basic(0xff4444, 0.9)); hl2.position.set(-0.7, 0.9, 2.3); g.add(hl2);
    const glow = new T.Mesh(new T.SphereGeometry(4, 12, 10), basic(0xbfe0ff, 0.08)); glow.position.y = 1; g.add(glow);
    ghostCar = { group: g, body, active: false, x: 0, z: 0, dir: 0, speed: 20, cd: 30 + Math.random() * 40, fade: 1, t: 0 };
  }
  function respawnGhostCar() {
    const p = P(); const a = Math.random() * 6.283, r = 160 + Math.random() * 120;
    const spot = findLand(p.pos.x + Math.cos(a) * r, p.pos.z + Math.sin(a) * r, 400);
    if (!spot) return false;
    ghostCar.x = spot.x; ghostCar.z = spot.z; ghostCar.y = spot.y;
    ghostCar.dir = Math.atan2(p.pos.z - spot.z, p.pos.x - spot.x) + (Math.random() - 0.5) * 1.5;
    ghostCar.active = true; ghostCar.fade = 1; ghostCar.group.visible = true;
    return true;
  }
  function updateGhostCar(dt) {
    if (!ghostCar) return; const g = G(), p = P(); const c = ghostCar; c.t += dt;
    const n = night();
    if (!c.active) { c.group.visible = false; if (n < 0.5 || p.veh) { c.cd = Math.max(c.cd, 12); return; } c.cd -= dt; if (c.cd <= 0) { if (!respawnGhostCar()) c.cd = 8; } return; }
    if (n < 0.45) { c.active = false; c.group.visible = false; c.cd = 25 + Math.random() * 35; return; }
    // fährt geradeaus über Land
    c.x += Math.cos(c.dir) * c.speed * dt; c.z += Math.sin(c.dir) * c.speed * dt;
    const y = gh(c.x, c.z); if (y < 1 || y > 220 || depth(c.x, c.z) > 0.3) { c.dir += 1.6; } // Hindernis: abbiegen
    const d = Math.hypot(p.pos.x - c.x, p.pos.z - c.z);
    // verschwindet beim Näherkommen
    if (d < 32) { c.fade = Math.max(0, (d - 10) / 22); }
    else c.fade = Math.min(1, c.fade + dt);
    c.body.material.opacity = 0.45 * c.fade;
    c.group.visible = c.fade > 0.02;
    c.group.position.set(c.x, (ghostCar.y || y) + 0.1, c.z); c.group.rotation.y = -c.dir + Math.PI / 2;
    if (d < 16 && !p.veh) { reward('ghostCarFound', 'Das Geisterauto', 'Ein Wagen ohne Fahrer – und löst sich vor dir in Luft auf …', 3200000); c.active = false; c.group.visible = false; c.cd = 60 + Math.random() * 60; }
    if (d < 11) { c.active = false; c.group.visible = false; c.cd = 40 + Math.random() * 40; } // er entwischt immer
  }

  // ---------- Einhängen ----------
  const _bw = IE.buildWorld;
  IE.buildWorld = function (scene) {
    if (_bw) _bw(scene);
    if (built) return; built = true;
    try { buildGnomes(scene); } catch (e) { console.error('Gnome', e); }
    try { buildDuck(scene); } catch (e) { console.error('Ente', e); }
    try { buildWreck(scene); } catch (e) { console.error('UFO-Wrack', e); }
    try { buildCrater(scene); } catch (e) { console.error('Krater', e); }
    try { buildTeddy(scene); } catch (e) { console.error('Teddy', e); }
    try { buildGhostCar(scene); } catch (e) { console.error('Geisterauto', e); }
  };
  const _eu = IE.extraUpdate;
  IE.extraUpdate = function (dt) {
    if (_eu) _eu.call(this, dt);
    const g = G(); if (!g || g.game.state !== 'play') return;
    try { updateGnomes(dt); } catch (e) {}
    try { updateDuck(dt); } catch (e) {}
    try { updateWreck(dt); } catch (e) {}
    try { updateCrater(dt); } catch (e) {}
    try { updateTeddy(dt); } catch (e) {}
    try { updateGhostCar(dt); } catch (e) {}
  };
  S2.spots = () => ({
    gnomes: gnomes.map(x => ({ i: x.i, x: x.x, z: x.z })),
    duck: duck && { x: duck.x, z: duck.z },
    wreck: wreck && { x: wreck.x, z: wreck.z },
    crater: crater && { x: crater.x, z: crater.z },
    teddy: teddy && { x: teddy.x, z: teddy.z },
    ghostCar: ghostCar && ghostCar.active && { x: ghostCar.x, z: ghostCar.z }
  });
  S2.forceGhostCar = () => { if (ghostCar) { ghostCar.cd = 0; ghostCar.active = false; } };
})();
