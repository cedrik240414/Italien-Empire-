// ===== ITALIEN EMPIRE – Realistische Waffen-Effekte =====
// Rückstoß (Kamera klettert & erholt sich), wuchtiges Mündungsfeuer + Licht,
// Patronenhülsen-Auswurf, Mündungsrauch und waffenspezifischer, geschichteter Schuss-Sound.
// main.js ist gekapselt; der Zugriff auf Spielzustand läuft über window.IEgame.
'use strict';
(function () {
  const T = THREE, IE = window.IE;
  const G = () => window.IEgame;                 // scene, effects, AU, opts, inp, cam, camera, S, P

  function keyFor(w) {
    const id = w.id;
    if (id === 'faust' || w.melee) return 'melee';
    if (w.magic) return w.explode ? 'rocket' : 'laser'; // Zauber-/Anime-Kräfte: Energie-Effekt, keine Hülsen
    if (id === 'pistola') return 'pistol';
    if (id === 'revolver' || id === 'deagle') return 'pistolBig';
    if (id === 'mitra' || id === 'uzi') return 'smg';
    if (id === 'pompa' || id === 'kampf') return 'shotgun';
    if (id === 'cecchino' || id === 'heavysniper') return 'sniper';
    if (id === 'minigun') return 'minigun';
    if (id === 'lmg' || id === 'heligun') return 'mg';
    if (id === 'rpg' || id === 'granat' || w.explode) return 'rocket';
    if (w.laser) return 'laser';
    if (id === 'assalto' || id === 'ak') return 'rifle';
    return w.auto ? 'smg' : 'rifle';
  }

  // Rückstoß bewusst dezent (nur „ein bisschen realistischer", gut steuerbar)
  const RECOIL = { pistol: 0.0040, pistolBig: 0.0060, smg: 0.0022, rifle: 0.0034, shotgun: 0.0110, sniper: 0.0160, mg: 0.0032, minigun: 0.0011, rocket: 0.0120, laser: 0.0015 };
  const SHAKE = { pistol: 0.011, pistolBig: 0.030, smg: 0.010, rifle: 0.020, shotgun: 0.048, sniper: 0.070, mg: 0.027, minigun: 0.008, rocket: 0.130, laser: 0.011 };
  const VOL = { pistol: 0.7, pistolBig: 0.95, smg: 0.6, rifle: 0.85, shotgun: 1.05, sniper: 1.25, mg: 0.9, minigun: 0.5, rocket: 1.3, laser: 0.75 };
  const SND = {
    pistol: { hp: 650, crk: 0.75, bodyF: 1500, bodyG: 0.5, bLen: 0.1, thF: 170, tail: 0.1 },
    pistolBig: { hp: 500, crk: 0.95, bodyF: 1200, bodyG: 0.65, bLen: 0.14, thF: 130, tail: 0.16 },
    smg: { hp: 750, crk: 0.65, bodyF: 1700, bodyG: 0.4, bLen: 0.07, thF: 200, tail: 0.07 },
    rifle: { hp: 520, crk: 0.95, bodyF: 1300, bodyG: 0.6, bLen: 0.12, thF: 150, tail: 0.18 },
    shotgun: { hp: 340, crk: 1.05, bodyF: 900, bodyG: 0.9, bLen: 0.2, thF: 95, tail: 0.3 },
    sniper: { hp: 420, crk: 1.25, bodyF: 1100, bodyG: 0.8, bLen: 0.22, thF: 110, tail: 0.45, echo: true },
    mg: { hp: 480, crk: 0.95, bodyF: 1250, bodyG: 0.62, bLen: 0.13, thF: 140, tail: 0.2 },
    minigun: { hp: 820, crk: 0.55, bodyF: 1800, bodyG: 0.35, bLen: 0.05, thF: 210, tail: 0.05 }
  };

  const FLASH_G = new T.SphereGeometry(0.17, 8, 6);
  const FLASH_M = new T.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false });
  const FLASH_L = new T.MeshBasicMaterial({ color: 0x8ff6ff, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false });
  const CAS_G = new T.CylinderGeometry(0.028, 0.028, 0.12, 6);
  const CAS_BRASS = new T.MeshLambertMaterial({ color: 0xd4af37 });
  const CAS_RED = new T.MeshLambertMaterial({ color: 0xa42a22 });
  const SMOKE_G = new T.SphereGeometry(0.22, 6, 5);
  const SMOKE_M = new T.MeshLambertMaterial({ color: 0x9a9a9a, transparent: true, opacity: 0.4, depthWrite: false });
  const _v = new T.Vector3();
  // ---- Zauber-/Anime-Kräfte: Animationen ----
  const ORB_G = new T.SphereGeometry(0.12, 10, 8);     // fliegende Energiekugel
  const IMPACT_G = new T.SphereGeometry(0.2, 10, 8);   // Einschlag-Blitz
  const RING_G = new T.RingGeometry(0.05, 0.12, 20);   // Cast-Ring an der Hand
  const SPARK_G = new T.SphereGeometry(0.05, 6, 5);    // Funken
  const _up = new T.Vector3(0, 1, 0);
  const magMat = (col, op) => new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false });
  const WCOL = w => (w && w.col !== undefined) ? w.col : 0x8ff6ff;

  const GF = IE.gunFX = {
    rPitch: 0, rYaw: 0, shake: 0, light: null, casings: 0,

    _light(scene) {
      if (this.light || !scene) return this.light;
      try { this.light = new T.PointLight(0xffd27a, 0, 15); scene.add(this.light); } catch (e) { this.light = null; }
      return this.light;
    },

    audio(key, vol) {
      const g = G(); if (!g || !g.AU || !g.AU.ctx || !g.AU.master || !g.AU.noise) return;
      const C = g.AU.ctx, t = C.currentTime, m = g.AU.master, v = (vol === undefined ? 1 : vol), noise = g.AU.noise;
      if (key === 'laser') {
        const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(260, t + 0.13);
        const gn = C.createGain(); gn.gain.setValueAtTime(0.4 * v, t); gn.gain.exponentialRampToValueAtTime(0.0007, t + 0.15);
        o.connect(gn); gn.connect(m); o.start(t); o.stop(t + 0.16);
        const n = C.createBufferSource(); n.buffer = noise; const bp = C.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2200; bp.Q.value = 2;
        const g2 = C.createGain(); g2.gain.setValueAtTime(0.18 * v, t); g2.gain.exponentialRampToValueAtTime(0.0007, t + 0.1);
        n.connect(bp); bp.connect(g2); g2.connect(m); n.start(t); n.stop(t + 0.12); return;
      }
      if (key === 'rocket') {
        const n = C.createBufferSource(); n.buffer = noise; const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 480;
        const gn = C.createGain(); gn.gain.setValueAtTime(1.2 * v, t); gn.gain.exponentialRampToValueAtTime(0.0008, t + 1.3);
        n.connect(lp); lp.connect(gn); gn.connect(m); n.start(t); n.stop(t + 1.35);
        const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.5);
        const g2 = C.createGain(); g2.gain.setValueAtTime(0.9 * v, t); g2.gain.exponentialRampToValueAtTime(0.0008, t + 0.7);
        o.connect(g2); g2.connect(m); o.start(t); o.stop(t + 0.75); return;
      }
      const p = SND[key] || SND.rifle;
      const n1 = C.createBufferSource(); n1.buffer = noise; const hp = C.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = p.hp;
      const g1 = C.createGain(); g1.gain.setValueAtTime(p.crk * v, t); g1.gain.exponentialRampToValueAtTime(0.0008, t + 0.03);
      n1.connect(hp); hp.connect(g1); g1.connect(m); n1.start(t); n1.stop(t + 0.05);
      const n2 = C.createBufferSource(); n2.buffer = noise; const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = p.bodyF;
      const g2 = C.createGain(); const l2 = p.bLen + p.tail; g2.gain.setValueAtTime(p.bodyG * v, t); g2.gain.exponentialRampToValueAtTime(0.0008, t + l2);
      n2.connect(lp); lp.connect(g2); g2.connect(m); n2.start(t); n2.stop(t + l2 + 0.05);
      const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(p.thF, t); o.frequency.exponentialRampToValueAtTime(p.thF * 0.55, t + 0.08);
      const g3 = C.createGain(); g3.gain.setValueAtTime(0.55 * v, t); g3.gain.exponentialRampToValueAtTime(0.0008, t + 0.1);
      o.connect(g3); g3.connect(m); o.start(t); o.stop(t + 0.12);
      if (p.echo) {
        const n3 = C.createBufferSource(); n3.buffer = noise; const lp2 = C.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 700;
        const g4 = C.createGain(); g4.gain.setValueAtTime(0.0001, t + 0.09); g4.gain.exponentialRampToValueAtTime(0.3 * v, t + 0.12); g4.gain.exponentialRampToValueAtTime(0.0008, t + 0.6);
        n3.connect(lp2); lp2.connect(g4); g4.connect(m); n3.start(t + 0.09); n3.stop(t + 0.65);
      }
    },

    flashBig(muzzle, w, key) {
      const g = G(); if (!g || !g.scene || !g.effects) return; const scene = g.scene, effects = g.effects;
      const s = (key === 'shotgun' ? 1.6 : key === 'sniper' ? 1.5 : key === 'rocket' ? 2.2 : key === 'smg' || key === 'minigun' ? 0.7 : 1.0) * (0.8 + Math.random() * 0.5);
      let fm = key === 'laser' ? FLASH_L : FLASH_M, disposeFm = false;
      if (w.magic && w.col !== undefined) { fm = new T.MeshBasicMaterial({ color: w.col, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false }); disposeFm = true; }
      const mesh = new T.Mesh(FLASH_G, fm);
      mesh.position.copy(muzzle); mesh.scale.set(s * 1.5, s, s); mesh.rotation.z = Math.random() * 6.283;
      scene.add(mesh); effects.push({ o: mesh, t: 0, life: 0.05, kill() { scene.remove(mesh); if (disposeFm) fm.dispose(); } });
      const L = this._light(scene); if (L) { L.color.set(w.magic && w.col !== undefined ? w.col : key === 'laser' ? 0x66f0ff : 0xffd27a); L.position.copy(muzzle); L.intensity = w.explode ? 6 : 2.6; }
    },

    smoke(muzzle) {
      const g = G(); if (!g || !g.scene || !g.effects || (g.opts && g.opts.gfx === 'niedrig')) return; const scene = g.scene, effects = g.effects;
      const mesh = new T.Mesh(SMOKE_G, SMOKE_M.clone()); mesh.position.copy(muzzle); scene.add(mesh); const vy = 0.6 + Math.random() * 0.6;
      effects.push({ o: mesh, t: 0, life: 0.8, upd(e, dt) { mesh.position.y += vy * dt; mesh.scale.setScalar(1 + e.t * 3); mesh.material.opacity = 0.4 * (1 - e.t / e.life); }, kill() { scene.remove(mesh); mesh.material.dispose(); } });
    },

    ejectCasing(muzzle, red) {
      const g = G(); if (!g || !g.scene || !g.effects || this.casings > 44 || (g.opts && g.opts.gfx === 'niedrig')) return;
      const scene = g.scene, effects = g.effects, cam = g.cam;
      const mesh = new T.Mesh(CAS_G, red ? CAS_RED : CAS_BRASS); mesh.position.copy(muzzle); mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      scene.add(mesh); this.casings++;
      const f = IE.fwd(cam.yaw), rx = -f.z, rz = f.x;
      const vel = new T.Vector3(rx * (1.8 + Math.random()) - f.x * 0.6, 2.2 + Math.random() * 1.4, rz * (1.8 + Math.random()) - f.z * 0.6);
      const sp = { x: (Math.random() - 0.5) * 30, z: (Math.random() - 0.5) * 30 }; let rest = false; const self = this;
      effects.push({
        o: mesh, t: 0, life: 3.0,
        upd(e, dt) {
          if (!rest) {
            vel.y -= 13 * dt; mesh.position.addScaledVector(vel, dt); mesh.rotation.x += sp.x * dt; mesh.rotation.z += sp.z * dt;
            let gy = 0.03; try { gy = IE.groundH(mesh.position.x, mesh.position.z) + 0.03; } catch (er) {}
            if (mesh.position.y <= gy) { mesh.position.y = gy; rest = true; vel.set(0, 0, 0); }
          }
        },
        kill() { scene.remove(mesh); self.casings--; }
      });
    },

    shot(w, muzzle) {
      if (!w || !muzzle) return;
      const key = keyFor(w); if (key === 'melee') return;
      const g = G(); const ads = (g && g.inp && g.inp.aim) ? 0.5 : 1;
      this.audio(key, VOL[key] || 0.8);
      this.flashBig(muzzle, w, key);
      const kp = (RECOIL[key] || 0.01) * ads;
      this.rPitch = Math.min(0.06, this.rPitch + kp);
      this.rYaw += (Math.random() - 0.5) * kp * 0.8;
      this.shake = Math.max(this.shake, (SHAKE[key] || 0.03) * (ads < 1 ? 0.6 : 1));
      if (key !== 'rocket' && key !== 'laser') this.ejectCasing(muzzle, key === 'shotgun');
      if ((key === 'rifle' || key === 'shotgun' || key === 'sniper' || key === 'mg') && Math.random() < 0.5) this.smoke(muzzle);
      if (w.magic) this.castRing(muzzle, w);
    },

    // Energiering, der beim Auslösen an der Hand aufblitzt und sich ausdehnt
    castRing(muzzle, w) {
      const g = G(); if (!g || !g.scene || !g.effects) return; const scene = g.scene, effects = g.effects;
      const m = magMat(WCOL(w), 0.9); m.side = T.DoubleSide;
      const mesh = new T.Mesh(RING_G, m); mesh.position.copy(muzzle); if (g.camera) mesh.lookAt(g.camera.position);
      scene.add(mesh);
      effects.push({ o: mesh, t: 0, life: 0.22, upd(e) { const k = e.t / e.life; mesh.scale.setScalar(1 + k * 5); m.opacity = 0.9 * (1 - k); }, kill() { scene.remove(mesh); m.dispose(); } });
    },

    // fliegende Energiekugel (bzw. dicker Strahl) von der Hand zum Ziel + Einschlag
    magicBolt(muzzle, end, w) {
      const g = G(); if (!g || !g.scene || !g.effects) return; const scene = g.scene, effects = g.effects;
      const col = WCOL(w), self = this;
      if (w.laser) { // Energiestrahl: dicker leuchtender Balken, der schnell verblasst
        const dir = _v.copy(end).sub(muzzle); const len = dir.length() || 0.1; dir.normalize();
        const geo = new T.CylinderGeometry(0.07, 0.07, len, 8); const m = magMat(col, 0.85);
        const beam = new T.Mesh(geo, m); beam.position.copy(muzzle).addScaledVector(dir, len / 2);
        beam.quaternion.setFromUnitVectors(_up, dir); scene.add(beam);
        effects.push({ o: beam, t: 0, life: 0.14, upd(e) { const k = e.t / e.life; m.opacity = 0.85 * (1 - k); beam.scale.x = beam.scale.z = 1 - k * 0.5; }, kill() { scene.remove(beam); geo.dispose(); m.dispose(); } });
        this.impact(end, w); return;
      }
      const m = magMat(col, 0.95); const orb = new T.Mesh(ORB_G, m); orb.position.copy(muzzle); scene.add(orb);
      const dir = end.clone().sub(muzzle); const dist = dir.length() || 0.1; dir.normalize();
      const speed = 150, life = Math.min(0.5, Math.max(0.04, dist / speed));
      const tr = magMat(col, 0.5); // leuchtender Schweif
      effects.push({ o: orb, t: 0, life, upd(e, dt) {
          orb.position.addScaledVector(dir, speed * dt); orb.rotation.y += dt * 12;
          if ((g.opts && g.opts.gfx !== 'niedrig') && Math.random() < 0.6) {
            const s = new T.Mesh(SPARK_G, tr); s.position.copy(orb.position); scene.add(s);
            effects.push({ o: s, t: 0, life: 0.18, upd(e2) { s.scale.setScalar(1 - e2.t / e2.life); }, kill() { scene.remove(s); } });
          }
        }, kill() { scene.remove(orb); m.dispose(); self.impact(end, w); } });
    },

    // Einschlag: heller Energieblitz, der aufblüht und vergeht
    impact(pos, w) {
      const g = G(); if (!g || !g.scene || !g.effects) return; const scene = g.scene, effects = g.effects;
      const m = magMat(WCOL(w), 0.9); const b = new T.Mesh(IMPACT_G, m); b.position.copy(pos); scene.add(b);
      effects.push({ o: b, t: 0, life: 0.2, upd(e) { const k = e.t / e.life; b.scale.setScalar(1 + k * 4); m.opacity = 0.9 * (1 - k); }, kill() { scene.remove(b); m.dispose(); } });
    },

    tick(dt) {
      const r = Math.min(1, dt * 7);
      this.rPitch += (0 - this.rPitch) * r; this.rYaw += (0 - this.rYaw) * r;
      this.shake += (0 - this.shake) * Math.min(1, dt * 14); if (this.shake < 0.002) this.shake = 0;
      if (Math.abs(this.rPitch) < 1e-5) this.rPitch = 0;
      if (this.light && this.light.intensity > 0) this.light.intensity = Math.max(0, this.light.intensity - dt * 70);
      // Energiekugel in der Hand pulsiert und dreht sich
      const g = G();
      if (g && g.P && g.P.h && g.P.h.gunClass === 'magic' && g.P.h.gunMesh) {
        this._pulse = (this._pulse || 0) + dt * 6;
        const s = 1 + Math.sin(this._pulse) * 0.14; g.P.h.gunMesh.scale.setScalar(s);
      }
    },

    aim(camera) {
      if ((this.rPitch === 0 && this.rYaw === 0 && this.shake === 0) || !camera) return;
      const g = G(); if (!g || !g.cam) return; const cam = g.cam;
      const len = _v.copy(cam.target).sub(camera.position).length() || 1;
      if (this.rPitch || this.rYaw) {
        cam.target.y += this.rPitch * len;
        const f = IE.fwd(cam.yaw);
        cam.target.x += (-f.z) * this.rYaw * len; cam.target.z += (f.x) * this.rYaw * len;
      }
      if (this.shake > 0) {
        camera.position.x += (Math.random() - 0.5) * this.shake;
        camera.position.y += (Math.random() - 0.5) * this.shake;
        camera.position.z += (Math.random() - 0.5) * this.shake;
      }
    }
  };
})();
