// ===== ITALIEN EMPIRE – Geheimnisse & Easter Eggs (im Stil von GTA) =====
// Yeti im Schneegebiet, nächtliches UFO über den Alpen, ein Berggeist und ein versteckter Goldschatz.
'use strict';
(function () {
  const T = THREE, IE = window.IE;
  const G = () => window.IEgame;
  const lam = c => new T.MeshLambertMaterial({ color: c });
  const basic = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: o !== undefined, opacity: o === undefined ? 1 : o });
  const SEC = IE.secrets = {};
  let yeti = null, ufo = null, ghost = null, treasure = null, seaMonster = null, alien = null, mural = null, built = false;

  const SKI = { x: -500, z: -5200 };          // Skigebiet-Mitte
  const PYR = { x: 5400, z: 4300 };            // Pyramiden-Land
  function gh(x, z) { try { return IE.groundH(x, z); } catch (e) { return 8; } }
  function night() { return IE.nightFactor || 0; }
  function g_() { return G(); }
  function P() { return G().P; }
  function box(p, w, h, d, c, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function depth(x, z) { try { return -IE.terrainH(x, z); } catch (e) { return -10; } }
  function findDeep(cx, cz, minD, maxR) { for (let r = 200; r < (maxR || 2000); r += 80) for (let a = 0; a < 6.283; a += 0.3) { const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (depth(x, z) > minD) return { x, z }; } return null; }
  const SECRET_FLAGS = ['yetiFound', 'ufoFound', 'ghostFound', 'treasureFound', 'seaMonsterFound', 'alienFound'];
  function foundCount() { const S = G().S; return SECRET_FLAGS.reduce((n, f) => n + (S[f] ? 1 : 0), 0); }
  function reward(flag, title, sub, amount) {
    const g = G(), S = g.S; if (S[flag]) return false; S[flag] = true;
    g.addMoney(amount); if (g.sfx) g.sfx('cash'); if (g.saveGame) g.saveGame();
    g.banner('🔎 Geheimnis gefunden (' + foundCount() + '/' + SECRET_FLAGS.length + ')', title, sub + ' · + ' + g.fmt(amount), 5);
    checkJetpack();
    return true;
  }
  function checkJetpack() {
    const g = G(), S = g.S;
    if (!S.jetpackUnlocked && foundCount() >= SECRET_FLAGS.length) {
      S.jetpackUnlocked = true; if (g.saveGame) g.saveGame(); if (g.sfx) g.sfx('pass');
      g.banner('🚀 JETPACK FREIGESCHALTET', 'Du hast alle Geheimnisse gelöst!', 'Im Pause-Menü: „🚀 Jetpack" ein-/ausschalten', 7);
    }
    showJetBtn();
  }
  function showJetBtn() { const b = document.getElementById('pJetpack'); if (b) b.hidden = !(G().S && G().S.jetpackUnlocked); }

  // ---------- YETI (Schneewald am Fuße des Skibergs) ----------
  function buildYeti(scene) {
    const hx = SKI.x - 320, hz = SKI.z - 340, y = gh(hx, hz);
    const g = new T.Group(); g.position.set(hx, y, hz); scene.add(g);
    const fur = 0xf2f6fb, fur2 = 0xdfe8f2, skin = 0xcfd8e2;
    box(g, 3.0, 4.2, 2.0, fur, 0, 3.4, 0);                         // Rumpf (groß, zottelig)
    box(g, 3.3, 1.1, 2.3, fur2, 0, 1.6, 0);                        // Hüfte
    for (const s of [-1, 1]) box(g, 1.0, 3.2, 1.0, fur, s * 1.0, 1.6, 0);   // Beine
    for (const s of [-1, 1]) { const arm = box(g, 0.95, 3.4, 0.95, fur2, s * 2.0, 3.6, 0.1); arm.rotation.z = s * 0.2; }
    const head = new T.Mesh(new T.SphereGeometry(1.25, 12, 10), lam(fur)); head.position.set(0, 6.2, 0); g.add(head);
    box(g, 1.7, 0.9, 0.6, skin, 0, 5.9, 0.9);                      // Gesicht
    for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), basic(0x2a66ff)); e.position.set(s * 0.4, 6.3, 1.2); g.add(e); }
    for (const s of [-1, 1]) box(g, 0.28, 0.5, 0.28, 0xffffff, s * 0.45, 5.4, 1.15); // Hauer
    yeti = { x: hx, z: hz, y, group: g, home: { x: hx, z: hz }, t: Math.random() * 10, vx: 0, vz: 0, flee: 0, roarCd: 0 };
  }
  function updateYeti(dt) {
    if (!yeti) return; const g = G(), p = P(); yeti.t += dt;
    const dx = p.pos.x - yeti.x, dz = p.pos.z - yeti.z, dist = Math.hypot(dx, dz);
    // leichtes Wiegen
    yeti.group.rotation.z = Math.sin(yeti.t * 1.4) * 0.04;
    yeti.group.position.y = yeti.y + Math.abs(Math.sin(yeti.t * 2)) * 0.15;
    if (dist < 70) {
      // Yeti flieht vom Spieler weg (lumbernd) und brüllt
      yeti.roarCd -= dt;
      if (yeti.roarCd <= 0) { if (g.sfx) g.sfx('boom', 0.5); yeti.roarCd = 3.5; }
      const away = Math.atan2(-dx, -dz); const sp = dist < 10 ? 10 : 6;
      let nx = yeti.x + Math.sin(away) * sp * dt, nz = yeti.z + Math.cos(away) * sp * dt;
      // nicht zu weit vom Zuhause weg
      if (Math.hypot(nx - yeti.home.x, nz - yeti.home.z) < 260) { yeti.x = nx; yeti.z = nz; yeti.y = gh(nx, nz); yeti.group.position.set(nx, yeti.y, nz); }
      yeti.group.rotation.y = away + Math.PI;
      if (dist < 6) reward('yetiFound', 'Der Yeti der Alpen', 'Du hast das sagenumwobene Schneewesen aufgespürt', 1000000);
    } else {
      // gemächliches Streifen rund ums Zuhause
      yeti.group.rotation.y += Math.sin(yeti.t * 0.3) * dt;
    }
  }

  // ---------- UFO (nur nachts, hoch über dem Skiberg) ----------
  function buildUFO(scene) {
    const cx = SKI.x, cz = SKI.z - 200, base = gh(cx, cz);
    const g = new T.Group(); g.position.set(cx, base + 190, cz); g.visible = false; scene.add(g);
    const disc = new T.Mesh(new T.CylinderGeometry(9, 9, 1.1, 24), new T.MeshStandardMaterial({ color: 0x8890a0, metalness: 0.8, roughness: 0.25 })); disc.scale.y = 1; g.add(disc);
    const rim = new T.Mesh(new T.TorusGeometry(9, 0.6, 10, 28), basic(0x18e0e0)); rim.rotation.x = Math.PI / 2; g.add(rim);
    const dome = new T.Mesh(new T.SphereGeometry(4, 16, 12, 0, 6.3, 0, 1.57), new T.MeshStandardMaterial({ color: 0x9fe8ff, metalness: 0.3, roughness: 0.1, transparent: true, opacity: 0.65 })); dome.position.y = 0.6; g.add(dome);
    const lights = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; const b = new T.Mesh(new T.SphereGeometry(0.5, 8, 6), basic(0xff5fd2)); b.position.set(Math.cos(a) * 8, -0.2, Math.sin(a) * 8); g.add(b); lights.push(b); }
    const beam = new T.Mesh(new T.CylinderGeometry(0.6, 7, 180, 20, 1, true), new T.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.12, depthWrite: false, side: T.DoubleSide })); beam.position.y = -90; g.add(beam);
    ufo = { x: cx, z: cz, baseY: base + 190, group: g, lights, beam, t: Math.random() * 10, driftA: 0 };
  }
  function updateUFO(dt) {
    if (!ufo) return; const g = G(), p = P(); ufo.t += dt;
    const on = night() > 0.62 && !IE.onMoon;
    ufo.group.visible = on; if (!on) return;
    // langsames Driften + Wippen + Rotation
    ufo.driftA += dt * 0.12;
    const cx = ufo.x + Math.cos(ufo.driftA) * 60, cz = ufo.z + Math.sin(ufo.driftA * 0.8) * 60;
    ufo.group.position.set(cx, ufo.baseY + Math.sin(ufo.t * 0.8) * 6, cz);
    ufo.group.rotation.y += dt * 0.5;
    const f = 0.6 + Math.sin(ufo.t * 6) * 0.4; for (const b of ufo.lights) b.material.color.setRGB(f, 0.3, 0.8);
    const d = Math.hypot(p.pos.x - cx, p.pos.z - cz), dy = Math.abs(p.pos.y - ufo.group.position.y);
    if (d < 45 && dy < 70) reward('ufoFound', 'Nicht von dieser Welt', 'Du bist dem UFO über den Alpen ganz nah gekommen', 3000000);
  }

  // ---------- BERGGEIST (nur nachts, auf dem Gipfel-Plateau) ----------
  function buildGhost(scene) {
    const gx = SKI.x + 40, gz = SKI.z - 230, y = gh(gx, gz);
    const g = new T.Group(); g.position.set(gx, y, gz); g.visible = false; scene.add(g);
    const robe = new T.MeshBasicMaterial({ color: 0xdce8ff, transparent: true, opacity: 0.6, depthWrite: false });
    const body = new T.Mesh(new T.ConeGeometry(1.3, 4.4, 14), robe); body.position.y = 2.2; g.add(body);
    const head = new T.Mesh(new T.SphereGeometry(0.8, 14, 12), robe); head.position.y = 4.4; g.add(head);
    for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), basic(0x101018)); e.position.set(s * 0.3, 4.5, 0.65); g.add(e); }
    ghost = { x: gx, z: gz, y, group: g, body: [body, head], t: Math.random() * 10 };
  }
  function updateGhost(dt) {
    if (!ghost) return; const g = G(), p = P(); ghost.t += dt;
    const on = night() > 0.6 && !IE.onMoon;
    const d = Math.hypot(p.pos.x - ghost.x, p.pos.z - ghost.z);
    // Geist wird nur sichtbar, wenn man sich nähert – verblasst aber, je näher man kommt (klassisch)
    let op = 0;
    if (on && d < 70) op = Math.max(0, Math.min(0.72, (d - 5) / 45));
    ghost.group.visible = op > 0.02;
    for (const m of ghost.body) m.material.opacity = op * (m.geometry.type === 'SphereGeometry' ? 0.9 : 1);
    ghost.group.position.y = ghost.y + 0.6 + Math.sin(ghost.t * 1.3) * 0.3;
    ghost.group.rotation.y = Math.atan2(p.pos.x - ghost.x, p.pos.z - ghost.z);
    if (on && d < 6) { // man ist "durch" den Geist gelaufen
      if (g.sfx) g.sfx('fail'); ghost.group.visible = false;
      if (!g.S.ghostFound) { g.S.ghostFound = true; if (g.saveGame) g.saveGame(); g.banner('👻 ???', 'Der Geist vom Gipfel', 'Eiskalte Luft … und dann war er weg. (+ ' + g.fmt(500000) + ')', 5); g.addMoney(500000); }
      // kurzer "Teleport" des Geistes an eine zufällige nahe Stelle
      const a = Math.random() * 6.283; ghost.x = SKI.x + 40 + Math.cos(a) * 30; ghost.z = SKI.z - 230 + Math.sin(a) * 30; ghost.y = gh(ghost.x, ghost.z); ghost.group.position.set(ghost.x, ghost.y, ghost.z);
    }
  }

  // ---------- VERSTECKTER GOLDSCHATZ (hinter der Sphinx im Pyramiden-Land) ----------
  function buildTreasure(scene) {
    const tx = PYR.x - 150, tz = PYR.z + 70, y = gh(tx, tz);
    const g = new T.Group(); g.position.set(tx, y, tz); scene.add(g);
    const gold = new T.MeshStandardMaterial({ color: 0xf2c230, metalness: 0.9, roughness: 0.25 });
    const base = new T.Mesh(new T.BoxGeometry(2.2, 1.0, 1.4), gold); base.position.y = 0.5; g.add(base);
    const lid = new T.Mesh(new T.BoxGeometry(2.3, 0.7, 1.5), gold); lid.position.y = 1.2; g.add(lid);
    for (let i = 0; i < 8; i++) { const c = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.06, 10), gold); c.position.set((Math.random() - 0.5) * 2, 1.65 + Math.random() * 0.3, (Math.random() - 0.5) * 1.2); c.rotation.x = Math.random(); g.add(c); }
    const glow = new T.Mesh(new T.SphereGeometry(2.4, 12, 10), new T.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.16, depthWrite: false })); glow.position.y = 1.2; g.add(glow);
    treasure = { x: tx, z: tz, y, group: g, glow, t: 0, taken: false };
  }
  function updateTreasure(dt) {
    if (!treasure) return; const g = G(), p = P(); treasure.t += dt;
    if (g.S.treasureFound) { treasure.group.visible = false; return; }
    treasure.group.rotation.y += dt * 0.8;
    treasure.glow.material.opacity = 0.12 + Math.sin(treasure.t * 3) * 0.08;
    treasure.group.position.y = treasure.y + Math.sin(treasure.t * 1.5) * 0.2;
    if (Math.hypot(p.pos.x - treasure.x, p.pos.z - treasure.z) < 3.5 && !p.veh) {
      reward('treasureFound', 'Der Schatz des Pharaos', 'Hinter der Sphinx verborgen', 5000000);
      treasure.group.visible = false;
    }
  }

  // ---------- SEEUNGEHEUER (Nessie) im tiefen Meer ----------
  function buildSeaMonster(scene) {
    const anc = (IE.cityById && IE.cityById.cagliari && typeof IE.cityById.cagliari.x === 'number') ? IE.cityById.cagliari : { x: -1200, z: 900 };
    const d = findDeep(anc.x, anc.z, 14, 2200) || { x: anc.x - 900, z: anc.z };
    const g = new T.Group(); g.position.set(d.x, 0, d.z); scene.add(g);
    const dk = 0x1f5a4a;
    const humps = [];
    for (let i = 0; i < 5; i++) { const h = new T.Mesh(new T.SphereGeometry(1.6 - i * 0.12, 12, 8), lam(dk)); h.scale.set(1, 0.7, 1.2); h.position.set(0, 0, -i * 3.2); g.add(h); humps.push(h); }
    const neck = new T.Mesh(new T.CylinderGeometry(0.7, 1.1, 5, 10), lam(dk)); neck.position.set(0, 2, 6); neck.rotation.x = -0.9; g.add(neck);
    const head = new T.Mesh(new T.SphereGeometry(1.1, 12, 10), lam(0x2a6b58)); head.scale.set(1, 0.9, 1.4); head.position.set(0, 3.8, 8); g.add(head);
    for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.18, 8, 6), basic(0xf2d21a)); e.position.set(s * 0.4, 4.1, 8.9); g.add(e); }
    seaMonster = { x: d.x, z: d.z, group: g, home: { x: d.x, z: d.z }, dir: Math.random() * 6.283, t: Math.random() * 10, up: 0 };
  }
  function updateSeaMonster(dt) {
    if (!seaMonster) return; const g = G(), p = P(); const m = seaMonster; m.t += dt;
    m.dir += (Math.random() - 0.5) * dt * 0.8;
    let nx = m.x + Math.sin(m.dir) * 5 * dt, nz = m.z + Math.cos(m.dir) * 5 * dt;
    if (depth(nx, nz) > 10 && Math.hypot(nx - m.home.x, nz - m.home.z) < 400) { m.x = nx; m.z = nz; } else m.dir += 2.4;
    // taucht alle paar Sekunden kurz auf
    const cyc = (m.t % 12); m.up = cyc < 4 ? Math.sin(cyc / 4 * Math.PI) : 0;
    m.group.position.set(m.x, -3 + m.up * 3.2, m.z); m.group.rotation.y = m.dir;
    if (m.up > 0.4 && Math.hypot(p.pos.x - m.x, p.pos.z - m.z) < 40) reward('seaMonsterFound', 'Das Seeungeheuer', 'Tief im Meer lebt es wirklich', 4000000);
  }

  // ---------- EINGEFRORENER ALIEN im Eis (Skigebiet) ----------
  function buildAlien(scene) {
    const ax = SKI.x - 140, az = SKI.z + 190, y = gh(ax, az);
    const g = new T.Group(); g.position.set(ax, y, az); scene.add(g);
    const ice = new T.Mesh(new T.BoxGeometry(2.4, 4.2, 2.0), new T.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.55, metalness: 0.1, roughness: 0.2 })); ice.position.y = 2.1; g.add(ice);
    const al = new T.Group(); al.position.y = 1.3; g.add(al);
    const body = new T.Mesh(new T.CylinderGeometry(0.4, 0.3, 1.7, 10), lam(0x6fd98a)); body.position.y = 0.9; al.add(body);
    const head = new T.Mesh(new T.SphereGeometry(0.55, 12, 10), lam(0x7fe89a)); head.scale.set(1, 1.3, 1); head.position.y = 2.0; al.add(head);
    for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.17, 8, 6), basic(0x101018)); e.scale.set(1, 1.5, 0.6); e.position.set(s * 0.22, 2.1, 0.42); al.add(e); }
    for (const s of [-1, 1]) { const arm = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 1.0, 6), lam(0x6fd98a)); arm.position.set(s * 0.5, 0.9, 0); arm.rotation.z = s * 0.4; al.add(arm); }
    alien = { x: ax, z: az, group: g, inner: al, t: 0 };
  }
  function updateAlien(dt) {
    if (!alien) return; const g = G(), p = P(); alien.t += dt;
    alien.inner.rotation.y = Math.sin(alien.t * 0.4) * 0.2;
    if (Math.hypot(p.pos.x - alien.x, p.pos.z - alien.z) < 5 && !p.veh) {
      if (reward('alienFound', 'Der eingefrorene Außerirdische', 'Seit Urzeiten im Gletschereis', 3500000) && g.sfx) g.sfx('boom', 0.4);
    }
  }

  // ---------- MYSTERIEN-MURAL (zeigt Fortschritt; schaltet bei 100% das Jetpack frei) ----------
  function buildMural(scene) {
    const mx = SKI.x + 150, mz = SKI.z - 210, y = gh(mx, mz);
    const g = new T.Group(); g.position.set(mx, y, mz); g.rotation.y = -0.6; scene.add(g);
    const slab = new T.Mesh(new T.BoxGeometry(8, 6, 0.6), lam(0x2a2e36)); slab.position.y = 3.2; g.add(slab);
    const glyphs = [];
    const syms = [[-2.6, 4.2], [0, 4.6], [2.6, 4.2], [-2.6, 2.6], [0, 2.2], [2.6, 2.6]]; // 6 Symbole = 6 Geheimnisse
    for (let i = 0; i < 6; i++) { const s = new T.Mesh(new T.CircleGeometry(0.7, 5), new T.MeshBasicMaterial({ color: 0x444a55, side: T.DoubleSide })); s.position.set(syms[i][0], syms[i][1], 0.33); g.add(s); glyphs.push(s); }
    const beam = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 40, 8), basic(0xffe066, 0.0)); beam.position.set(0, 20, 0); g.add(beam);
    mural = { x: mx, z: mz, group: g, glyphs, beam, t: 0, told: 0 };
  }
  function updateMural(dt) {
    if (!mural) return; const g = G(), p = P(), S = g.S; mural.t += dt;
    const n = foundCount();
    for (let i = 0; i < mural.glyphs.length; i++) {
      const lit = i < n; const pulse = 0.5 + Math.sin(mural.t * 2 + i) * 0.3;
      mural.glyphs[i].material.color.setHex(lit ? 0xf2c230 : 0x444a55);
      if (lit) mural.glyphs[i].material.color.multiplyScalar(0.7 + pulse * 0.5);
    }
    const all = n >= mural.glyphs.length;
    mural.beam.material.opacity = all ? 0.25 + Math.sin(mural.t * 3) * 0.1 : 0;
    const d = Math.hypot(p.pos.x - mural.x, p.pos.z - mural.z);
    if (d < 7 && g.game.time - mural.told > 4) {
      mural.told = g.game.time;
      if (all) g.toast('🔮 Das Mural leuchtet vollständig – das Jetpack ist dein! (Pause-Menü)', 4);
      else g.toast('🔮 Mysterien-Mural: ' + n + '/' + mural.glyphs.length + ' Geheimnissen gefunden …', 3.5);
    }
  }

  // ---------- Einhängen ----------
  const _bw = IE.buildWorld;
  IE.buildWorld = function (scene) {
    if (_bw) _bw(scene);
    if (built) return; built = true;
    try { buildYeti(scene); } catch (e) { console.error('Yeti', e); }
    try { buildUFO(scene); } catch (e) { console.error('UFO', e); }
    try { buildGhost(scene); } catch (e) { console.error('Geist', e); }
    try { buildTreasure(scene); } catch (e) { console.error('Schatz', e); }
    try { buildSeaMonster(scene); } catch (e) { console.error('Seeungeheuer', e); }
    try { buildAlien(scene); } catch (e) { console.error('Alien', e); }
    try { buildMural(scene); } catch (e) { console.error('Mural', e); }
    setTimeout(showJetBtn, 0);
  };
  const _eu = IE.extraUpdate;
  IE.extraUpdate = function (dt) {
    if (_eu) _eu.call(this, dt);
    const g = G(); if (!g || g.game.state !== 'play') return;
    try { updateYeti(dt); } catch (e) {}
    try { updateUFO(dt); } catch (e) {}
    try { updateGhost(dt); } catch (e) {}
    try { updateTreasure(dt); } catch (e) {}
    try { updateSeaMonster(dt); } catch (e) {}
    try { updateAlien(dt); } catch (e) {}
    try { updateMural(dt); } catch (e) {}
  };

  // ---------- Jetpack-Belohnung (nutzt den vorhandenen Flugmodus) ----------
  (function wireJet() {
    const b = document.getElementById('pJetpack');
    if (b) b.addEventListener('click', () => { const g = G(); if (!g || g.game.state !== 'play') return; if (!g.S.jetpackUnlocked) return; g.closeModals(); if (g.setFly) g.setFly(!g.P.fly, 95); });
  })();

  // Kleiner Hinweis in der Welt – wo man suchen könnte (ohne zu verraten)
  SEC.hint = 'Gerüchte: ein Schneewesen in den Alpen, nachts Lichter am Himmel, ein Geist auf dem Gipfel und ein Schatz in der Wüste.';
  SEC.spots = () => ({ yeti: yeti && yeti.group.position.clone(), ufo: ufo && ufo.group.visible && ufo.group.position.clone(), ghost: ghost && ghost.group.position.clone(), treasure: treasure && treasure.group.position.clone(), seaMonster: seaMonster && seaMonster.group.position.clone(), alien: alien && { x: alien.x, z: alien.z }, mural: mural && { x: mural.x, z: mural.z } });
  SEC.found = foundCount;
})();
