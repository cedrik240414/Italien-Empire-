// ===== ITALIEN EMPIRE – Gruselige Geheimnisse: Geisterhaus, Geisterschiff, Friedhof & "Der Beobachter" (verfolgt dich) =====
'use strict';
(function () {
  const T = THREE, IE = window.IE;
  const G = () => window.IEgame;
  const lam = c => new T.MeshLambertMaterial({ color: c });
  const basic = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: o !== undefined, opacity: o === undefined ? 1 : o });
  const H = IE.horror = {};
  let house = null, ship = null, grave = null, watcher = null, built = false;

  function P() { return G().P; }
  function night() { return IE.nightFactor || 0; }
  function gh(x, z) { try { return IE.groundH(x, z); } catch (e) { return 8; } }
  function depth(x, z) { try { return -IE.terrainH(x, z); } catch (e) { return -10; } }
  function box(p, w, h, d, c, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function anchor(id, fx, fz) { const c = IE.cityById && IE.cityById[id]; return c && typeof c.x === 'number' ? { x: c.x, z: c.z } : { x: fx, z: fz }; }
  function findLand(cx, cz, maxR) { for (let r = 220; r < (maxR || 900); r += 60) for (let a = 0; a < 6.283; a += 0.3) { const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, g = gh(x, z); if (g > 2 && g < 220 && depth(x, z) < 0.3) return { x, z, y: g }; } return null; }
  function findDeep(cx, cz, minD, maxR) { for (let r = 250; r < (maxR || 1800); r += 90) for (let a = 0; a < 6.283; a += 0.3) { const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (depth(x, z) > minD) return { x, z }; } return null; }

  const CREEPY = ['houseFound', 'shipFound', 'graveFound', 'watcherFound'];
  function creepyCount() { const S = G().S; return CREEPY.reduce((n, f) => n + (S[f] ? 1 : 0), 0); }
  function reward(flag, title, sub, amount) {
    const g = G(), S = g.S; if (S[flag]) return false; S[flag] = true;
    g.addMoney(amount); if (g.sfx) g.sfx('fail'); if (g.saveGame) g.saveGame();
    g.banner('🕯️ Gruseliges Geheimnis (' + creepyCount() + '/' + CREEPY.length + ')', title, sub + ' · + ' + g.fmt(amount), 5);
    if (creepyCount() >= CREEPY.length && !S.creepyBonus) {
      S.creepyBonus = true; S.skins = S.skins || []; if (!S.skins.includes('geist')) S.skins.push('geist');
      g.addMoney(8000000); if (g.saveGame) g.saveGame();
      setTimeout(() => g.banner('👻 ALLE GRUSEL-GEHEIMNISSE GELÜFTET', 'Du Mutiger!', 'Geist-Outfit freigeschaltet + ' + g.fmt(8000000), 7), 1200);
    }
    return true;
  }

  // ---------- GEISTERHAUS ----------
  function buildHouse(scene) {
    const a = anchor('florenz', 350, -1400); const spot = findLand(a.x, a.z, 900) || { x: a.x + 400, z: a.z + 400, y: gh(a.x + 400, a.z + 400) };
    const g = new T.Group(); g.position.set(spot.x, spot.y, spot.z); g.rotation.y = Math.random() * 6.283; scene.add(g);
    const dk = 0x2a2420, dk2 = 0x1c1814, wood = 0x3a2e24;
    box(g, 11, 7, 9, dk, 0, 3.5, 0);                               // Wände (dunkel, morsch)
    const roofL = box(g, 8, 0.5, 11, dk2, -2.6, 7.6, 0); roofL.rotation.z = 0.5;
    const roofR = box(g, 8, 0.5, 11, dk2, 2.6, 7.4, 0); roofR.rotation.z = -0.42;  // schiefes Dach
    box(g, 1.2, 4, 1.2, dk2, 3.5, 9, -2);                          // Schornstein
    box(g, 2.2, 3.6, 0.3, 0x0a0806, 0, 1.8, 4.55);                // Tür
    const win = box(g, 1.8, 1.8, 0.3, 0x101014, -3, 4.3, 4.55);    // linkes Fenster (leuchtet nachts)
    for (const [bx, by] of [[3, 4.3], [0, 5.6]]) box(g, 1.6, 1.6, 0.32, 0x14100c, bx, by, 4.54); // vernagelte Fenster
    box(g, 0.2, 1.8, 0.35, wood, -3, 4.3, 4.6); box(g, 1.8, 0.2, 0.35, wood, -3, 4.3, 4.6);       // Bretter vor Fenster
    // toter Baum daneben
    const tr = new T.Group(); tr.position.set(-8, 0, 3); g.add(tr); box(tr, 0.8, 7, 0.8, 0x2a2018, 0, 3.5, 0);
    for (let i = 0; i < 5; i++) { const br = box(tr, 0.3, 3, 0.3, 0x2a2018, 0, 6 + i * 0.3, 0); br.rotation.z = (Math.random() - 0.5) * 2; br.rotation.x = (Math.random() - 0.5) * 2; }
    // Geistergesicht im Fenster (nachts)
    const face = new T.Mesh(new T.SphereGeometry(0.6, 12, 10), basic(0xdfe8ff, 0)); face.position.set(-3, 4.3, 4.3); g.add(face);
    house = { x: spot.x, z: spot.z, group: g, win, face, t: 0 };
  }
  function updateHouse(dt) {
    if (!house) return; const g = G(), p = P(); house.t += dt;
    const n = night(), flick = 0.4 + Math.abs(Math.sin(house.t * 6)) * 0.6;
    house.win.material.color.setHex(n > 0.5 ? 0x4aff8a : 0x101014); if (n > 0.5) house.win.material.color.multiplyScalar(0.3 + flick * 0.5);
    house.face.material.opacity = n > 0.55 ? (0.3 + Math.sin(house.t * 1.3) * 0.3) * (Math.sin(house.t * 0.5) > 0 ? 1 : 0.2) : 0;
    if (n > 0.5 && Math.hypot(p.pos.x - house.x, p.pos.z - house.z) < 7 && !p.veh) reward('houseFound', 'Das Geisterhaus', 'Ein verlassenes Haus – im Fenster ein Gesicht …', 2000000);
  }

  // ---------- GEISTERSCHIFF ----------
  function buildShip(scene) {
    const a = anchor('neapel', 300, 150); const d = findDeep(a.x, a.z, 10, 1600) || { x: a.x - 700, z: a.z + 300 };
    const g = new T.Group(); g.position.set(d.x, 0, d.z); g.visible = false; scene.add(g);
    const pale = new T.MeshBasicMaterial({ color: 0xbfe8e0, transparent: true, opacity: 0.5, depthWrite: false });
    const hull = new T.Mesh(new T.BoxGeometry(5, 3, 18), pale); hull.position.y = 1; g.add(hull);
    box(g, 4, 2, 10, 0xaad8d0, 0, 3, -1).material = pale;
    for (const mz of [-5, 0, 5]) { const mast = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 14, 6), pale); mast.position.set(0, 8, mz); g.add(mast); const sail = new T.Mesh(new T.PlaneGeometry(6, 7), new T.MeshBasicMaterial({ color: 0xdff2ee, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false })); sail.position.set(0, 9, mz); g.add(sail); }
    const glow = new T.Mesh(new T.SphereGeometry(10, 12, 10), basic(0x7fe8d8, 0.08)); glow.position.y = 5; g.add(glow);
    ship = { x: d.x, z: d.z, home: { x: d.x, z: d.z }, group: g, glow, dir: Math.random() * 6.283, t: Math.random() * 10 };
  }
  function updateShip(dt) {
    if (!ship) return; const g = G(), p = P(); ship.t += dt; const on = night() > 0.6;
    ship.group.visible = on; if (!on) return;
    ship.dir += (Math.random() - 0.5) * dt * 0.4;
    let nx = ship.x + Math.sin(ship.dir) * 6 * dt, nz = ship.z + Math.cos(ship.dir) * 6 * dt;
    if (depth(nx, nz) > 7 && Math.hypot(nx - ship.home.x, nz - ship.home.z) < 500) { ship.x = nx; ship.z = nz; } else ship.dir += 2.3;
    ship.group.position.set(ship.x, 0.1 + Math.sin(ship.t * 1.1) * 0.4, ship.z); ship.group.rotation.y = ship.dir; ship.group.rotation.z = Math.sin(ship.t * 0.9) * 0.05;
    ship.glow.material.opacity = 0.06 + Math.sin(ship.t * 2) * 0.04;
    if (Math.hypot(p.pos.x - ship.x, p.pos.z - ship.z) < 42) reward('shipFound', 'Das Geisterschiff', 'Es segelt ohne Mannschaft durch die Nacht', 2500000);
  }

  // ---------- FRIEDHOF ----------
  function buildGrave(scene) {
    const a = anchor('bologna', 250, -1700); const spot = findLand(a.x, a.z, 900) || { x: a.x - 400, z: a.z - 400, y: gh(a.x - 400, a.z - 400) };
    const g = new T.Group(); g.position.set(spot.x, spot.y, spot.z); scene.add(g);
    box(g, 26, 0.3, 20, 0x23301f, 0, 0.15, 0);                     // dunkles Gras
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) box(g, 0.3, 1.2, 0.3, 0x3a3a40, s * 12, 0.6, -8 + i * 5.3); // Zaunpfosten
    const stoneC = 0x6b6b72;
    const spots = [[-7, -4], [-2, -6], [4, -3], [8, 2], [-6, 4], [1, 5], [6, 6], [-9, 0]];
    for (const [sx, sz] of spots) { const st = box(g, 1.6, 2.2, 0.4, stoneC, sx, 1.1, sz); st.rotation.y = (Math.random() - 0.5) * 0.5; st.rotation.z = (Math.random() - 0.5) * 0.2; box(g, 0.4, 0.9, 0.42, stoneC, sx, 2.2, sz); }
    // Skelett, das nachts aus einem Grab steigt
    const sk = new T.Group(); sk.position.set(1, 0, 5); g.add(sk);
    const bone = 0xeae6da;
    box(sk, 0.9, 1.2, 0.5, bone, 0, 1.4, 0); for (let i = 0; i < 4; i++) box(sk, 1.0, 0.1, 0.55, 0xd8d2c4, 0, 1.0 + i * 0.3, 0);
    const skull = new T.Mesh(new T.SphereGeometry(0.42, 12, 10), lam(bone)); skull.position.y = 2.4; sk.add(skull);
    for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.1, 6, 5), basic(0x101014)); e.position.set(s * 0.17, 2.45, 0.34); sk.add(e); const arm = box(sk, 0.14, 1.1, 0.14, bone, s * 0.6, 1.4, 0); arm.rotation.z = s * 0.5; }
    grave = { x: spot.x, z: spot.z, group: g, sk, t: 0 };
  }
  function updateGrave(dt) {
    if (!grave) return; const g = G(), p = P(); grave.t += dt; const n = night();
    grave.sk.visible = n > 0.5;
    grave.sk.position.y = n > 0.5 ? -2 + Math.min(2, (Math.sin(grave.t * 0.6) * 0.5 + 0.5) * 2.4) : -2;
    if (n > 0.5 && Math.hypot(p.pos.x - grave.x, p.pos.z - grave.z) < 7 && !p.veh) reward('graveFound', 'Der verfluchte Friedhof', 'Hier steigt nachts etwas aus den Gräbern …', 1800000);
  }

  // ---------- DER BEOBACHTER (verfolgt dich nachts) ----------
  function buildWatcher(scene) {
    const g = new T.Group(); g.visible = false; scene.add(g);
    const suit = 0xf4f4f0, skin = 0xeef0f2;
    box(g, 0.9, 2.4, 0.5, suit, 0, 2.6, 0);                        // schmaler, großer Oberkörper
    for (const s of [-1, 1]) box(g, 0.28, 2.6, 0.28, suit, s * 0.3, 1.3, 0);   // lange Beine
    for (const s of [-1, 1]) { const arm = box(g, 0.24, 2.6, 0.24, suit, s * 0.62, 2.6, 0); arm.rotation.z = s * 0.06; } // lange Arme
    const head = new T.Mesh(new T.SphereGeometry(0.5, 14, 12), lam(skin)); head.position.y = 4.2; g.add(head);  // bleicher, gesichtsloser Kopf
    watcher = { group: g, active: false, x: 0, z: 0, t: 0, cd: 0, caught: 0 };
  }
  function faceCamAngle(dx, dz) {
    const g = G(); const cy = g.cam ? g.cam.yaw : 0; // Blickrichtung
    const ang = Math.atan2(dx, dz); let d = ang - cy; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; return Math.abs(d);
  }
  function updateWatcher(dt) {
    if (!watcher) return; const g = G(), p = P(); watcher.t += dt; if (watcher.cd > 0) watcher.cd -= dt;
    // Der Beobachter erwacht erst, nachdem man genug Grusel-Geheimnisse gestört hat
    if (!g.S.watcherAwake) {
      const found = ['houseFound', 'shipFound', 'graveFound'].reduce((n, f) => n + (g.S[f] ? 1 : 0), 0) + ((IE.horror2 && IE.horror2.foundCount) ? IE.horror2.foundCount() : 0);
      if (found >= 3) { g.S.watcherAwake = true; if (g.saveGame) g.saveGame(); if (g.banner) g.banner('👁️ Etwas ist erwacht', 'Du hast zu viel gesehen …', 'Von nun an verfolgt dich nachts eine Gestalt', 6); }
      else { watcher.group.visible = false; watcher.active = false; return; }
    }
    const can = night() > 0.6 && !p.interior && !IE.onMoon && !g.game.dead && gh(p.pos.x, p.pos.z) > 1.5;  // nachts, draußen an Land
    if (!can) { watcher.group.visible = false; watcher.active = false; return; }
    if (!watcher.active && watcher.cd <= 0) {
      // hinter dem Spieler auftauchen
      const a = Math.random() * 6.283, r = 60 + Math.random() * 30;
      watcher.x = p.pos.x + Math.cos(a) * r; watcher.z = p.pos.z + Math.sin(a) * r; watcher.active = true; watcher.group.visible = true;
    }
    if (!watcher.active) return;
    const dx = p.pos.x - watcher.x, dz = p.pos.z - watcher.z, dist = Math.hypot(dx, dz);
    // Klassisch: bewegt sich schneller, wenn du NICHT hinsiehst; friert fast ein, wenn du ihn ansiehst
    const look = faceCamAngle(watcher.x - p.pos.x, watcher.z - p.pos.z);   // kleiner Winkel = Spieler sieht ihn an
    const seen = look < 0.6;
    const spd = seen ? 0.6 : 8.5;
    if (dist > 2) { watcher.x += (dx / dist) * spd * dt; watcher.z += (dz / dist) * spd * dt; }
    const wy = gh(watcher.x, watcher.z);
    watcher.group.position.set(watcher.x, wy, watcher.z);
    watcher.group.rotation.y = Math.atan2(dx, dz);   // sieht dich immer an
    // leichtes "Atmen"
    watcher.group.scale.y = 1 + Math.sin(watcher.t * 2) * 0.01;
    if (dist < 11 && !g.S.watcherFound) reward('watcherFound', 'Der Beobachter', 'Eine bleiche Gestalt, die dich nachts verfolgt …', 3000000);
    if (dist < 500 && dist > 220) { watcher.active = false; watcher.group.visible = false; watcher.cd = 20; } // entkommen
    if (dist < 2.3 && watcher.caught < g.game.time - 1) {         // erwischt
      watcher.caught = g.game.time; if (g.hurtPlayer) g.hurtPlayer(18); if (g.sfx) g.sfx('fail');
      g.toast('👁️ Der Beobachter hat dich erwischt!', 2.5);
      watcher.active = false; watcher.group.visible = false; watcher.cd = 25 + Math.random() * 20;   // verschwindet, kommt später wieder
    }
  }

  // ---------- Einhängen ----------
  const _bw = IE.buildWorld;
  IE.buildWorld = function (scene) {
    if (_bw) _bw(scene);
    if (built) return; built = true;
    try { buildHouse(scene); } catch (e) { console.error('Geisterhaus', e); }
    try { buildShip(scene); } catch (e) { console.error('Geisterschiff', e); }
    try { buildGrave(scene); } catch (e) { console.error('Friedhof', e); }
    try { buildWatcher(scene); } catch (e) { console.error('Beobachter', e); }
  };
  const _eu = IE.extraUpdate;
  IE.extraUpdate = function (dt) {
    if (_eu) _eu.call(this, dt);
    const g = G(); if (!g || g.game.state !== 'play') return;
    try { updateHouse(dt); } catch (e) {}
    try { updateShip(dt); } catch (e) {}
    try { updateGrave(dt); } catch (e) {}
    try { updateWatcher(dt); } catch (e) {}
  };
  H.spots = () => ({ house: house && { x: house.x, z: house.z }, ship: ship && { x: ship.x, z: ship.z }, grave: grave && { x: grave.x, z: grave.z }, watcher: watcher && watcher.active && { x: watcher.x, z: watcher.z } });
  H.creepyCount = creepyCount;
})();
