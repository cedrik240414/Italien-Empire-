// ===== ITALIEN EMPIRE – Kanada-Gebiet: nebliger Nadelwald mit Straße, verlassener Siedlung & neuer Villen-Gegend (Schneeplateau östlich des Skibergs) =====
'use strict';
(function () {
  const T = THREE, IE = window.IE;
  const G = () => window.IEgame;
  const lam = c => new T.MeshLambertMaterial({ color: c });
  const CA = IE.canada = {};
  let built = false, roadPts = [], blockers = [], fogAmt = 0;

  function P() { return G().P; }
  function gh(x, z) { try { return IE.groundH(x, z); } catch (e) { return 24; } }
  function cyl(p, rt, rb, h, c, x, y, z, s) { const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, s || 8), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function box(p, w, h, d, c, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); p.add(m); return m; }
  function cone(p, r, h, c, x, y, z, s) { const m = new T.Mesh(new T.ConeGeometry(r, h, s || 9), lam(c)); m.position.set(x, y, z); p.add(m); return m; }

  // Zone (Fog-Radius) & Straßenverlauf – Schneehang östlich der Küstenstraße (nahe Stadt)
  const REG = { x: 1500, z: -2300 };
  const RADIUS = 2100;
  const SKI = { x: -500, z: -5200, r: 260 };                      // Skipiste freihalten (weit weg)
  // Waldfläche (Schneehang, nördlich/östlich der Küste)
  const AREA = { x0: 350, x1: 3000, z0: -3600, z1: -1300 };
  const WAY = [[850, -3250], [1150, -2900], [1550, -2550], [2050, -2250], [2650, -2050]];
  const VILLAS = [[700, -3250], [950, -3300], [800, -3050], [1050, -3100]];
  const RUINS = [[2650, -2050], [2800, -1900], [2550, -2250], [2750, -2250], [2600, -1800]];

  // ---------- Große Tanne (mit hohem Stamm – man passt drunter) ----------
  function waterAt(x, z) { try { return IE.terrainH(x, z) < 3; } catch (e) { return false; } }
  function pine(scene, x, z, s) {
    if (waterAt(x, z)) return false;                               // keine Tanne im Meer
    const y = gh(x, z); if (y < 2 || y > 90) return false;
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = Math.random() * 6.283;
    const trunkH = 2.2 * s;                                   // freier Stamm – Spieler passt drunter
    cyl(g, 0.28 * s, 0.5 * s, trunkH, 0x4a3420, 0, trunkH / 2, 0, 7);
    const greens = [0x2f6b43, 0x356f49, 0x285f3c];
    let base = trunkH - 0.4 * s;
    for (let i = 0; i < 5; i++) {
      const r = (3.6 - i * 0.6) * s, hh = (3.0 - i * 0.28) * s;
      cone(g, r, hh, greens[i % 3], 0, base + hh * 0.45, 0, 9);
      if (i >= 3) cone(g, r * 0.5, hh * 0.4, 0xf2f7ff, 0, base + hh * 0.8, 0, 9);  // Schnee nur oben
      base += hh * 0.5;
    }
    scene.add(g); return true;
  }

  // ---------- Straße (die rote Linie) ----------
  function buildRoad(scene) {
    const curve = new T.CatmullRomCurve3(WAY.map(p => new T.Vector3(p[0], 0, p[1])));
    const N = Math.max(40, Math.round(curve.getLength() / 6));
    const pts = curve.getSpacedPoints(N);
    const roadMat = lam(0x2b2d31), lineMat = lam(0xcfc7a0);
    for (let i = 0; i < pts.length; i++) roadPts.push({ x: pts[i].x, z: pts[i].z });
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1]; const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
      const len = Math.hypot(b.x - a.x, b.z - a.z) + 0.6, ang = Math.atan2(b.x - a.x, b.z - a.z);
      const y = gh(mx, mz) + 0.12;
      const seg = new T.Mesh(new T.BoxGeometry(9, 0.3, len), roadMat); seg.position.set(mx, y, mz); seg.rotation.y = ang; scene.add(seg);
      if (i % 2 === 0) { const ln = new T.Mesh(new T.BoxGeometry(0.4, 0.32, len * 0.5), lineMat); ln.position.set(mx, y + 0.02, mz); ln.rotation.y = ang; scene.add(ln); }
    }
  }
  function distToRoad(x, z) { let m = 1e9; for (const p of roadPts) { const d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z); if (d < m) m = d; } return Math.sqrt(m); }

  function inSki(x, z) { return Math.hypot(x - SKI.x, z - SKI.z) < SKI.r; }
  // Rennstrecke, Flachzonen & Spielstraßen aussparen
  function blockedSpot(x, z, m) {
    m = m || 0;
    try { if (IE.nearRoad && IE.nearRoad(x, z)) return true; } catch (e) {}
    const fz = IE.flatZones || [];
    for (const f of fz) { if (Math.abs(x - f.x) < f.hw + 90 + m && Math.abs(z - f.z) < f.hd + 90 + m) return true; }
    const tr = IE.track;
    if (tr && Math.abs(x - tr.x) < tr.hw + 100 + m && Math.abs(z - tr.z) < tr.hd + 100 + m) return true;
    return false;
  }

  // ---------- Wald (dichte Haine über das ganze Plateau; keine auf Straße/Gebäuden/Piste) ----------
  function buildForest(scene) {
    const A = AREA, W = A.x1 - A.x0, D = A.z1 - A.z0;
    // viele Cluster-Zentren über die ganze Fläche verteilen
    const clusters = [];
    let ct = 0, ctries = 0;
    while (ct < 120 && ctries < 2000) {
      ctries++;
      const cx = A.x0 + Math.random() * W, cz = A.z0 + Math.random() * D;
      if (distToRoad(cx, cz) < 22 || inSki(cx, cz) || waterAt(cx, cz) || blockedSpot(cx, cz)) continue;
      let near = false; for (const b of blockers) { if (Math.hypot(b.x - cx, b.z - cz) < b.r + 18) { near = true; break; } }
      if (near) continue;
      clusters.push({ x: cx, z: cz, spread: 15 + Math.random() * 18 }); ct++;
    }
    let n = 0, tries = 0;
    while (n < 1400 && tries < 14000) {
      tries++;
      const c = clusters[(Math.random() * clusters.length) | 0];
      const dx = (Math.random() + Math.random() - 1) * c.spread;      // eng ums Zentrum (dichte Haine)
      const dz = (Math.random() + Math.random() - 1) * c.spread;
      const x = c.x + dx, z = c.z + dz;
      if (x < A.x0 || x > A.x1 || z < A.z0 || z > A.z1) continue;
      if (distToRoad(x, z) < 11 || inSki(x, z) || blockedSpot(x, z)) continue;  // Straße, Piste & Rennstrecke frei
      let near = false; for (const b of blockers) { if (Math.hypot(b.x - x, b.z - z) < b.r) { near = true; break; } }
      if (near) continue;
      if (pine(scene, x, z, 2.3 + Math.random() * 1.5)) n++;
    }
    CA.trees = n;
  }

  // ---------- Neue Villen-Gegend (oben) ----------
  function buildVillas(scene) {
    for (const [x, z] of VILLAS) {
      const y = gh(x, z); const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = Math.random() * 6.283;
      box(g, 11, 5, 8, 0x6b4a2a, 0, 2.5, 0);                       // Holz-Chalet
      const rL = box(g, 6.6, 0.6, 9.4, 0xeef4fb, -2.7, 6.2, 0); rL.rotation.z = 0.6;
      const rR = box(g, 6.6, 0.6, 9.4, 0xeef4fb, 2.7, 6.2, 0); rR.rotation.z = -0.6;
      box(g, 1.4, 2.6, 0.3, 0x3a2a1a, 0, 1.3, 4.05);               // Tür
      box(g, 1.7, 1.5, 0.3, 0xffe9a8, -3.2, 3.1, 4.06);            // leuchtende Fenster
      box(g, 1.7, 1.5, 0.3, 0xffe9a8, 3.2, 3.1, 4.06);
      box(g, 1.7, 1.5, 0.3, 0xffe9a8, 0, 3.1, -4.06);
      box(g, 1, 3.2, 1, 0x4a3a2a, 3.6, 7.2, -2);                   // Schornstein
      scene.add(g); blockers.push({ x, z, r: 20 });
    }
  }

  // ---------- Verlassene Siedlung (unten) ----------
  function buildSettlement(scene) {
    for (const [x, z] of RUINS) {
      const y = gh(x, z); const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = Math.random() * 6.283;
      box(g, 7, 3.6, 6, 0x3a2e22, 0, 1.8, 0);                      // morsche Hütte
      const roof = box(g, 8, 0.5, 7, 0x241c14, 0, 3.7, 0); roof.rotation.z = (Math.random() - 0.5) * 0.5;  // eingestürzt
      box(g, 1.6, 2.6, 0.3, 0x0d0a06, 0, 1.3, 3.06);               // dunkle Türöffnung
      box(g, 1.4, 1.4, 0.3, 0x14100c, -2, 2.2, 3.07); box(g, 1.4, 1.4, 0.3, 0x14100c, 2, 2.2, 3.07);
      box(g, 0.2, 1.6, 0.35, 0x4a3a28, -2, 2.2, 3.12); box(g, 1.4, 0.2, 0.35, 0x4a3a28, -2, 2.2, 3.12); // Bretter
      const sr = box(g, 0.3, 2.6, 0.3, 0x3a2e22, -3, 1.3, -3); sr.rotation.z = 0.3;  // schiefer Pfosten
      scene.add(g); blockers.push({ x, z, r: 16 });
    }
    // rostiges Autowrack + schiefer Zaun in der Mitte
    const c = RUINS[0], y = gh(c[0] + 14, c[1] + 6); const w = new T.Group(); w.position.set(c[0] + 14, y, c[1] + 6);
    box(w, 2.2, 1, 4.4, 0x6a4a3a, 0, 0.8, 0); box(w, 2, 0.8, 2.2, 0x5a3a2c, 0, 1.6, -0.2);
    const wh = new T.Mesh(new T.TorusGeometry(0.5, 0.18, 6, 10), lam(0x1a1a1a)); wh.position.set(1, 0.4, 1.4); wh.rotation.y = Math.PI / 2; w.add(wh);
    scene.add(w);
    for (let i = 0; i < 6; i++) { const px = c[0] - 10 + i * 3, pz = c[1] + 12, yy = gh(px, pz); const pst = cyl(scene, 0.12, 0.12, 1.6, 0x3a2e22, px, yy + 0.8, pz, 5); pst.rotation.z = (Math.random() - 0.5) * 0.5; }
    blockers.push({ x: c[0] + 14, z: c[1] + 6, r: 10 });
  }

  // ---------- Nebel in der Zone (clamp beim Rendern) ----------
  function patchFog(scene) {
    const f = scene.fog; if (!f || f.__caPatched) return; f.__caPatched = true;
    let ff = f.far, nf = f.near; const FOGFAR = 330, FOGNEAR = 35;
    Object.defineProperty(f, 'far', { configurable: true, get() { return fogAmt > 0.01 ? ff * (1 - fogAmt) + Math.min(ff, FOGFAR) * fogAmt : ff; }, set(v) { ff = v; } });
    Object.defineProperty(f, 'near', { configurable: true, get() { return fogAmt > 0.01 ? nf * (1 - fogAmt) + Math.min(nf, FOGNEAR) * fogAmt : nf; }, set(v) { nf = v; } });
  }

  // ---------- Kleine Grundkarten-Bäume im Gebiet ausblenden ----------
  function isBaseTree(o) {
    const mat = o.material;
    if (mat && (mat.map || mat.transparent)) return false;         // Häuser-Fassaden & Wolken nie
    if (o.instanceColor) return true;                              // Laub (cyp/pine/round), auch winterlich getönt
    const c = mat && mat.color;                                    // Stämme: braun 0x5a4330
    return !!(c && Math.abs(c.r - 0x5a / 255) < 0.04 && Math.abs(c.g - 0x43 / 255) < 0.04 && Math.abs(c.b - 0x30 / 255) < 0.04);
  }
  function clearBaseTrees(scene) {
    const A = AREA, m4 = new T.Matrix4(), ps = new T.Vector3(), q = new T.Quaternion(), sc = new T.Vector3();
    const hide = new T.Matrix4().makeScale(0, 0, 0);
    scene.traverse(o => {
      if (!o.isInstancedMesh || !o.instanceMatrix || typeof o.getMatrixAt !== 'function') return;
      if (!isBaseTree(o)) return;                                  // nur echte Bäume, keine Reifenstapel/Deko
      let changed = false;
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m4); m4.decompose(ps, q, sc);
        if (ps.y > 250) continue;                                  // nichts hoch oben
        if (ps.x > A.x0 - 50 && ps.x < A.x1 + 50 && ps.z > A.z0 - 50 && ps.z < A.z1 + 50) {
          o.setMatrixAt(i, hide); changed = true;
        }
      }
      if (changed) o.instanceMatrix.needsUpdate = true;
    });
  }

  // ---------- Einhängen ----------
  const _bw = IE.buildWorld;
  IE.buildWorld = function (scene) {
    if (_bw) _bw(scene);
    if (built) return; built = true;
    try { clearBaseTrees(scene); } catch (e) { console.error('canada clear', e); }
    try { patchFog(scene); } catch (e) { console.error('canada fog', e); }
    try { buildVillas(scene); } catch (e) { console.error('canada villas', e); }
    try { buildSettlement(scene); } catch (e) { console.error('canada settlement', e); }
    try { buildRoad(scene); } catch (e) { console.error('canada road', e); }
    try { buildForest(scene); } catch (e) { console.error('canada forest', e); }
  };
  const _eu = IE.extraUpdate;
  IE.extraUpdate = function (dt) {
    if (_eu) _eu.call(this, dt);
    const g = G(); if (!g || g.game.state !== 'play') return;
    const p = P(); const d = Math.hypot(p.pos.x - REG.x, p.pos.z - REG.z);
    const target = (d < RADIUS && !IE.onMoon) ? 1 : 0;
    fogAmt += (target - fogAmt) * Math.min(1, dt * 1.2);
  };
  CA.region = () => ({ x: REG.x, z: REG.z, r: RADIUS, road: roadPts.length, fogAmt });
})();
