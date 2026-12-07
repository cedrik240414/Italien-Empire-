// ===== ITALIEN EMPIRE – Lagerhalle (Panzer kaufen) + Badminton-Hallen (gegen NPC/Berthold/online) =====
'use strict';
(function () {
  const T = THREE, IE = window.IE;
  const G = () => window.IEgame;
  const ONL = () => window.IEonline && window.IEonline.active;
  const O = () => window.IEonline;
  const lam = c => new T.MeshLambertMaterial({ color: c });
  const emis = c => new T.MeshBasicMaterial({ color: c });

  const A = IE.arena = {};
  const PANZER_PRICE = 8000000;
  let warehouses = [], halls = [], berthold = null, built = false, busy = false;

  function toast(t, s) { const g = G(); if (g && g.toast) g.toast(t, s || 2.6); }
  function fmt(v) { const g = G(); return g && g.fmt ? g.fmt(v) : '€ ' + Math.round(v); }
  function myName() { const g = G(); return (window.IEaccount && IEaccount.nick) || (g && g.S && g.S.char && IE.chars && IE.chars[g.S.char] && IE.chars[g.S.char].name) || 'Du'; }
  function box(parent, w, h, d, c, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); parent.add(m); return m; }

  function label(text, color) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = 'rgba(13,15,19,0.72)'; g.fillRect(0, 8, 256, 46);
    g.fillStyle = color || '#d9b45a'; g.fillRect(0, 8, 6, 46);
    g.fillStyle = '#fff'; g.font = 'bold 30px Barlow Condensed, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(text).slice(0, 18), 131, 32);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false, transparent: true }));
    sp.scale.set(2.6, 0.65, 1); sp.renderOrder = 11; return sp;
  }

  // ---------- Bauwerke ----------
  function buildWarehouse(x, z, y) {
    const g = new T.Group(); g.position.set(x, y, z);
    box(g, 20.4, 1.2, 14.4, 0x3b4046, 0, 0.6, 0);                 // Sockel
    box(g, 20, 8, 14, 0x717782, 0, 4.2, 0);                       // Halle
    box(g, 21, 1.2, 15, 0x4a4f56, 0, 8.6, 0);                     // Flachdach
    box(g, 20.2, 0.5, 14.2, 0x8a1f1f, 0, 1.3, 0);                 // roter Streifen
    box(g, 6, 5.4, 0.4, 0x24262c, 0, 2.9, 7.05);                  // Rolltor
    for (let i = 0; i < 5; i++) box(g, 5.7, 0.12, 0.44, 0x14161b, 0, 1.0 + i * 1.0, 7.12);
    for (const sx of [-6.5, 6.5]) box(g, 1.6, 1.4, 0.3, 0x3a4a16, sx, 5.6, 7.04); // Fenster
    const sign = new T.Mesh(new T.BoxGeometry(8.4, 1.7, 0.3), emis(0x2f6f3a)); sign.position.set(0, 6.6, 7.12); g.add(sign);
    const tag = label('LAGERHALLE · PANZER', '#6ad08a'); tag.position.set(0, 11.2, 0); g.add(tag);
    G().scene.add(g);
    const w = { x, z, y, group: g }; warehouses.push(w); return w;
  }

  function buildHall(x, z, y, main) {
    const g = new T.Group(); g.position.set(x, y, z);
    box(g, 22.4, 2.2, 16.4, 0x2f3a6b, 0, 1.1, 0);                 // blauer Sockel
    box(g, 22, 9, 16, 0xece8dc, 0, 5.4, 0);                       // Hallenwände hell
    box(g, 23, 0.9, 17, 0x2f3a6b, 0, 9.9, 0);                     // blaues Dach
    box(g, 4, 4.2, 0.4, 0x24324f, 0, 2.3, 8.05);                  // Eingang
    for (const sx of [-7.5, -3.8, 0, 3.8, 7.5]) box(g, 2.4, 1.8, 0.3, 0xa7d8ff, sx, 6.6, 8.02); // Fensterband
    const sign = new T.Mesh(new T.BoxGeometry(9.4, 1.8, 0.3), emis(0x3a67c8)); sign.position.set(0, 7.6, 8.1); g.add(sign);
    // Badminton-Netz vor der Halle (Deko)
    for (const px of [-3, 3]) { const p = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 2.4, 6), lam(0xdddddd)); p.position.set(px, 1.2, 11); g.add(p); }
    box(g, 6, 1.1, 0.1, 0xf4f4f4, 0, 1.7, 11);
    const tag = label(main ? 'BADMINTON · BERTHOLD' : 'BADMINTON-HALLE', '#8ec6ff'); tag.position.set(0, 12.2, 0); g.add(tag);
    G().scene.add(g);
    const h = { x, z, y, main: !!main, door: { x, z: z + 9 } }; halls.push(h);
    if (main) buildBerthold(x + 5, z + 11, y);
    return h;
  }

  function buildBerthold(x, z, y) {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = Math.PI;
    box(g, 1.1, 1.4, 0.6, 0xd24a2a, 0, 1.95, 0);                  // Oberkörper (rotes Trikot)
    box(g, 1.15, 0.5, 0.65, 0xf2f2f2, 0, 1.35, 0);                // weißer Rand
    for (const lx of [-0.3, 0.3]) box(g, 0.42, 1.0, 0.5, 0x1a2a4a, lx, 0.6, 0); // Beine (Shorts)
    const head = new T.Mesh(new T.SphereGeometry(0.42, 14, 10), lam(0xe8b890)); head.position.set(0, 3.0, 0); g.add(head);
    box(g, 0.56, 0.42, 0.56, 0x3a2a18, 0, 3.32, -0.02);          // Haare
    const arm = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 1.1, 8), lam(0xe8b890)); arm.position.set(0.75, 2.4, 0.2); arm.rotation.z = -0.7; g.add(arm);
    const grip = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.1, 6), lam(0x222222)); grip.position.set(1.25, 2.9, 0.2); grip.rotation.z = -0.5; g.add(grip);
    const rh = new T.Mesh(new T.TorusGeometry(0.34, 0.05, 8, 18), lam(0xd21f2a)); rh.position.set(1.65, 3.45, 0.2); rh.rotation.y = Math.PI / 2; g.add(rh);
    const tag = label('Berthold', '#ffcf4a'); tag.position.set(0, 4.0, 0); tag.scale.set(2.0, 0.5, 1); g.add(tag);
    G().scene.add(g);
    berthold = { x, z, group: g, t: 0, hi: head.position.y };
  }

  function buildAll(scene) {
    if (built || !IE.cities) return; built = true;
    let madeMain = false, nW = 0, nH = 0;
    for (const c of IE.cities) {
      const L = Math.hypot(c.x, c.z) || 1, dx = -c.x / L, dz = -c.z / L; // Richtung Kartenmitte
      const px = -dz, pz = dx;                                           // senkrecht dazu
      const dist = (c.r || 150) * 0.72;
      if (nW < 3) {
        const wx = c.x + px * dist, wz = c.z + pz * dist;
        let gy = c.base || 4; try { if (IE.supportH) gy = IE.supportH(wx, wz, c.base || 4); } catch (e) {}
        if (gy >= 1.2) { buildWarehouse(wx, wz, gy); nW++; }
      }
      if (nH < 3) {
        const hx = c.x - px * dist, hz = c.z - pz * dist;
        let gy = c.base || 4; try { if (IE.supportH) gy = IE.supportH(hx, hz, c.base || 4); } catch (e) {}
        if (gy >= 1.2) { buildHall(hx, hz, gy, !madeMain); madeMain = true; nH++; }
      }
    }
  }

  function nearWarehouse() { const P = G().P; if (!P || P.veh || P.interior) return null; for (const w of warehouses) if (Math.hypot(P.pos.x - w.x, P.pos.z - (w.z + 7)) < 6) return w; return null; }
  function nearHall() { const P = G().P; if (!P || P.veh || P.interior) return null; for (const h of halls) if (Math.hypot(P.pos.x - h.door.x, P.pos.z - h.door.z) < 6.5) return h; return null; }
  function nearBerthold() { const P = G().P; if (!P || P.veh || P.interior || !berthold) return null; return Math.hypot(P.pos.x - berthold.x, P.pos.z - berthold.z) < 5 ? berthold : null; }

  // ---------- Panzer kaufen ----------
  function buyPanzer() {
    const g = G(), S = g.S, w = nearWarehouse(); if (!w) return;
    const own = !!S.panzerGarage;
    if (!own) {
      if ((S.money || 0) < PANZER_PRICE) { toast('Zu wenig Geld für den Panzer · ' + fmt(PANZER_PRICE), 3.2); g.sfx && g.sfx('fail'); return; }
      S.money -= PANZER_PRICE; S.panzerGarage = true; if (g.saveGame) g.saveGame(); if (g.sfx) g.sfx('cash');
      g.banner('🛡️ Panzer gekauft', 'Lagerhalle', 'Der Panzer steht ab jetzt immer hier bereit', 4);
    }
    spawnPanzer(w);
  }
  function spawnPanzer(w) {
    const g = G(), scene = g.scene;
    for (const v of IE.vehicles) if (v.panzerGarage && !v.driver) v.removeMe = true;
    const yaw = Math.atan2(g.P.pos.x - w.x, g.P.pos.z - w.z);
    const v = IE.spawnCar(scene, 'panzer', w.x, w.z + 10, yaw); v.health = v.maxHealth = 6000; v.panzerGarage = true; v.owned = true;
    if (g.putInVehicle) g.putInVehicle(v);
    toast('🛡️ Steig ein – der Panzer gehört dir', 2.8);
  }

  // ---------- Badminton-Minispiel ----------
  function closeOverlay() { const o = document.getElementById('bmOverlay'); if (o) o.remove(); busy = false; }

  function startMatch(opts) {
    // opts: { name, diff:'npc'|'berthold', target, online, onFinish(myPoints, won) }
    if (busy) return; busy = true;
    const g = G(); if (g.closeModals) g.closeModals();
    const target = opts.target || 6;
    let me = 0, them = 0, phase = 'swing', marker = 0, dir = 1, raf = 0, locked = false, last = performance.now();
    const lo = opts.diff === 'berthold' ? 0.5 : 0.15, hi = opts.diff === 'berthold' ? 0.97 : 0.78;

    const ov = document.createElement('div'); ov.id = 'bmOverlay';
    ov.style.cssText = 'position:fixed;inset:0;z-index:4000;display:flex;align-items:center;justify-content:center;background:rgba(6,9,14,0.86);font-family:var(--f-hud,Arial);-webkit-user-select:none;user-select:none;touch-action:manipulation';
    ov.innerHTML =
      '<div style="width:min(94vw,460px);background:#121722;border:2px solid #2f3a6b;border-radius:16px;padding:20px 20px 18px;color:#fff;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,0.5)">' +
      '<div style="font-size:22px;font-weight:700;margin-bottom:2px">🏸 Badminton</div>' +
      '<div id="bmSub" style="color:#9fb0c8;font-size:14px;margin-bottom:12px"></div>' +
      '<div id="bmScore" style="font-size:40px;font-weight:800;letter-spacing:1px;margin-bottom:4px">0 : 0</div>' +
      '<div id="bmInfo" style="height:24px;font-size:17px;font-weight:600;margin-bottom:10px"></div>' +
      '<div id="bmBarWrap" style="position:relative;height:40px;background:#0b0f16;border-radius:10px;overflow:hidden;margin-bottom:14px">' +
        '<div id="bmZone" style="position:absolute;top:0;bottom:0;background:rgba(79,208,130,0.35);border-left:2px solid #4fd082;border-right:2px solid #4fd082"></div>' +
        '<div id="bmSweet" style="position:absolute;top:0;bottom:0;width:4px;background:#f2c230;left:50%;transform:translateX(-50%)"></div>' +
        '<div id="bmMark" style="position:absolute;top:0;bottom:0;width:6px;background:#ff4f6d;left:0"></div>' +
      '</div>' +
      '<button id="bmHit" style="width:100%;font-family:inherit;font-size:22px;font-weight:700;padding:14px;border:none;border-radius:12px;background:#4fb0ff;color:#06121f;cursor:pointer">SCHLAG!</button>' +
      '<button id="bmQuit" style="margin-top:9px;width:100%;font-family:inherit;font-size:14px;padding:8px;border:1px solid #3a4152;border-radius:9px;background:transparent;color:#9fb0c8;cursor:pointer">Abbrechen</button>' +
      '</div>';
    document.body.appendChild(ov);
    const $ = id => ov.querySelector('#' + id);
    const zoneW = 26; // % Sweet-Zone
    $('bmZone').style.left = (50 - zoneW / 2) + '%'; $('bmZone').style.width = zoneW + '%';
    $('bmSub').textContent = opts.online ? 'Online-Duell gegen ' + opts.name : 'Gegen ' + opts.name + ' · erster bei ' + target + ' Punkten gewinnt';
    function setScore() { $('bmScore').textContent = (opts.online ? me.toFixed(1) : me) + ' : ' + (opts.online ? '?' : them); }
    setScore();

    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!locked) { marker += dir * dt * 1.35; if (marker >= 1) { marker = 1; dir = -1; } else if (marker <= 0) { marker = 0; dir = 1; } $('bmMark').style.left = (marker * 100) + '%'; }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    function quality() { return Math.max(0, 1 - Math.abs(marker - 0.5) / 0.5); } // 0..1, 1 = Mitte

    function swing() {
      if (locked || phase !== 'swing') return; locked = true;
      const q = quality();
      if (opts.online) {
        me += q;                                   // Online: Punkte = Summe der Trefferqualität
        $('bmInfo').style.color = q > 0.6 ? '#6ad08a' : '#ffcf4a';
        $('bmInfo').textContent = q > 0.85 ? 'Perfekt! +' + q.toFixed(2) : q > 0.5 ? 'Gut! +' + q.toFixed(2) : 'Daneben +' + q.toFixed(2);
        const shots = (me._n = (me._n || 0) + 1);
        setScore();
        if (shots >= target) { finishOnline(me); return; }
        next();
      } else {
        const oq = lo + Math.random() * (hi - lo);
        const win = q >= oq;
        if (win) { me++; $('bmInfo').style.color = '#6ad08a'; $('bmInfo').textContent = 'Punkt für dich! (' + q.toFixed(2) + ' vs ' + oq.toFixed(2) + ')'; }
        else { them++; $('bmInfo').style.color = '#ff6d6d'; $('bmInfo').textContent = opts.name + ' punktet (' + q.toFixed(2) + ' vs ' + oq.toFixed(2) + ')'; }
        setScore();
        if (me >= target || them >= target) { finishLocal(me > them); return; }
        next();
      }
    }
    function next() { setTimeout(() => { if (!document.getElementById('bmOverlay')) return; locked = false; phase = 'swing'; $('bmInfo').textContent = ''; }, 750); }

    function finishLocal(won) {
      cancelAnimationFrame(raf);
      $('bmInfo').style.color = won ? '#6ad08a' : '#ff6d6d';
      $('bmInfo').textContent = won ? 'Du gewinnst ' + me + ':' + them + '!' : 'Verloren ' + me + ':' + them;
      $('bmHit').textContent = 'Weiter'; $('bmHit').onclick = () => { closeOverlay(); if (opts.onFinish) opts.onFinish(me, won); };
    }
    function finishOnline(score) {
      cancelAnimationFrame(raf);
      $('bmInfo').style.color = '#8ec6ff'; $('bmInfo').textContent = 'Dein Ergebnis: ' + score.toFixed(2) + ' Punkte';
      $('bmHit').textContent = 'Senden'; $('bmHit').onclick = () => { closeOverlay(); if (opts.onFinish) opts.onFinish(score, null); };
    }

    $('bmHit').onclick = swing;
    $('bmQuit').onclick = () => { cancelAnimationFrame(raf); closeOverlay(); };
    const keyh = e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!locked && phase === 'swing') swing(); } };
    ov.addEventListener('keydown', keyh);
    document.addEventListener('keydown', keyh, true);
    const cleanup = () => document.removeEventListener('keydown', keyh, true);
    ov._cleanup = cleanup;
    const mo = new MutationObserver(() => { if (!document.getElementById('bmOverlay')) { cleanup(); mo.disconnect(); } });
    mo.observe(document.body, { childList: true });
  }

  // ---------- Liegestütze-Strafe (gegen Berthold verloren) ----------
  function pushupForfeit() {
    busy = true; const need = 10; let done = 0, downState = false;
    const ov = document.createElement('div'); ov.id = 'bmOverlay';
    ov.style.cssText = 'position:fixed;inset:0;z-index:4000;display:flex;align-items:center;justify-content:center;background:rgba(6,9,14,0.9);font-family:var(--f-hud,Arial);-webkit-user-select:none;user-select:none;touch-action:manipulation';
    ov.innerHTML =
      '<div style="width:min(94vw,440px);background:#1a1016;border:2px solid #8a1f1f;border-radius:16px;padding:22px 20px;color:#fff;text-align:center">' +
      '<div style="font-size:24px;font-weight:800;margin-bottom:4px">😤 Verloren gegen Berthold!</div>' +
      '<div style="color:#f0b4b4;font-size:15px;margin-bottom:14px">Strafe: mach <b>' + need + ' Liegestütze</b>! Tippe immer wieder auf den Knopf.</div>' +
      '<div style="font-size:60px;margin:6px 0 2px" id="puFig">🧍</div>' +
      '<div id="puCount" style="font-size:34px;font-weight:800;margin-bottom:12px">0 / ' + need + '</div>' +
      '<button id="puBtn" style="width:100%;font-family:inherit;font-size:22px;font-weight:700;padding:16px;border:none;border-radius:12px;background:#d24a2a;color:#fff;cursor:pointer">LIEGESTÜTZ 💪</button>' +
      '</div>';
    document.body.appendChild(ov);
    const $ = id => ov.querySelector('#' + id);
    function rep() {
      downState = !downState; $('puFig').textContent = downState ? '🤸' : '🧍';
      if (!downState) return;                       // zählt beim Runtergehen
      done++; $('puCount').textContent = done + ' / ' + need;
      const g = G(); if (g && g.sfx) g.sfx('pass');
      if (done >= need) {
        $('puBtn').textContent = 'Fertig!'; $('puFig').textContent = '💪';
        $('puBtn').onclick = () => { closeOverlay(); toast('💪 ' + need + ' Liegestütze geschafft – Respekt!', 3); };
      }
    }
    $('puBtn').onclick = rep;
    const keyh = e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); if (done < need) rep(); } };
    document.addEventListener('keydown', keyh, true);
    const mo = new MutationObserver(() => { if (!document.getElementById('bmOverlay')) { document.removeEventListener('keydown', keyh, true); mo.disconnect(); } });
    mo.observe(document.body, { childList: true });
  }

  // ---------- Hallen-Menü ----------
  function openHallMenu(againstBerthold) {
    const g = G(); if (!IE.xModal) return;
    const rows = [];
    if (againstBerthold) {
      rows.push({ name: 'Berthold herausfordern', stat: 'Er ist richtig gut! Siegprämie ' + fmt(250000) + '. Verlierst du, musst du 10 Liegestütze machen 😅', btns: [{ label: 'Spielen', buy: true, fn: () => playBerthold() }] });
    }
    rows.push({ name: 'Gegen einen NPC spielen', stat: 'Lockeres Match · Siegprämie ' + fmt(50000), btns: [{ label: 'Spielen', buy: true, fn: () => playNPC() }] });
    if (ONL()) {
      const peers = [...O().peers.values()].filter(r => r.pr && !r.pr.dead && typeof r.pos.x === 'number');
      if (peers.length) for (const r of peers) rows.push({ name: r.name || 'Spieler', stat: 'Online-Duell · höchste Punktzahl gewinnt', btns: [{ label: 'Herausfordern', fn: () => challengeOnline(r) }] });
      else rows.push({ name: 'Online-Duell', stat: 'Gerade ist kein anderer Spieler in der Nähe', btns: [{ label: 'Spielen', off: true, fn: () => {} }] });
    } else {
      rows.push({ name: 'Online-Duell', stat: 'Spiel im Online-Modus, um gegen echte Spieler anzutreten', btns: [{ label: 'Offline', off: true, fn: () => {} }] });
    }
    IE.xModal('arena', '🏸 Badminton-Halle', rows, 'Triff mit SCHLAG! möglichst mittig in die goldene Zone. Wer zuerst 6 Punkte hat, gewinnt.');
  }

  function playNPC() {
    startMatch({ name: 'Marco (NPC)', diff: 'npc', target: 6, onFinish: (p, won) => {
      const g = G();
      if (won) { g.addMoney(50000); g.banner('🏸 Match gewonnen', 'Badminton', '+ ' + fmt(50000), 3); }
      else toast('Knapp verloren – versuch es nochmal!', 2.8);
    } });
  }
  function playBerthold() {
    startMatch({ name: 'Berthold', diff: 'berthold', target: 6, onFinish: (p, won) => {
      const g = G();
      if (won) { g.addMoney(250000); g.banner('🏆 Berthold besiegt!', 'Das schaffen nur wenige', '+ ' + fmt(250000), 4); }
      else pushupForfeit();
    } });
  }

  // ---------- Online-Duell ----------
  function challengeOnline(r) {
    if (!ONL() || !O().sendBadminton) { toast('Online nicht verfügbar', 2.5); return; }
    startMatch({ name: r.name || 'Spieler', online: true, target: 6, onFinish: (score) => {
      A._pending = { peer: r.peer, myScore: score, name: r.name || 'Spieler' };
      O().sendBadminton(r.peer, { bad: 'chal', from: O().mePeer, nm: myName(), score: Math.round(score * 100) / 100 });
      toast('Herausforderung an ' + (r.name || 'Spieler') + ' gesendet · warte auf Ergebnis …', 3.5);
    } });
  }
  // wird von online.js aufgerufen
  A.onOnline = function (d) {
    const g = G(); if (!g) return;
    if (d.bad === 'chal') {
      const oppScore = +d.score || 0, from = d.from, nm = (d.nm || 'Spieler').slice(0, 16);
      if (busy) { if (O().sendBadminton) O().sendBadminton(from, { bad: 'busy', from: O().mePeer, nm: myName() }); return; }
      const go = () => startMatch({ name: nm, online: true, target: 6, onFinish: (score) => {
        if (O().sendBadminton) O().sendBadminton(from, { bad: 'res', from: O().mePeer, nm: myName(), score: Math.round(score * 100) / 100 });
        resolveOnline(score, oppScore, nm);
      } });
      if (IE.xModal) IE.xModal('arena', '🏸 Badminton-Duell', [
        { name: nm + ' fordert dich heraus!', stat: nm + ' hat ' + oppScore.toFixed(2) + ' Punkte vorgelegt. Schlag zurück!', btns: [{ label: 'Annehmen', buy: true, fn: () => { g.closeModals(); go(); } }, { label: 'Ablehnen', fn: () => g.closeModals() }] }
      ], 'Triff möglichst mittig – die höchste Punktzahl gewinnt.');
      else go();
    } else if (d.bad === 'res') {
      const p = A._pending; if (!p) return; A._pending = null;
      resolveOnline(p.myScore, +d.score || 0, (d.nm || p.name || 'Gegner').slice(0, 16));
    } else if (d.bad === 'busy') {
      toast((d.nm || 'Der Spieler') + ' spielt gerade – versuch es später nochmal', 3); A._pending = null;
    }
  };
  function resolveOnline(mine, theirs, who) {
    const g = G();
    if (mine > theirs + 0.001) { g.addMoney(100000); g.banner('🏸 Online-Duell gewonnen', 'gegen ' + who, 'Du ' + mine.toFixed(2) + ' : ' + theirs.toFixed(2) + ' · + ' + fmt(100000), 4); }
    else if (theirs > mine + 0.001) g.banner('🏸 Online-Duell verloren', 'gegen ' + who, 'Du ' + mine.toFixed(2) + ' : ' + theirs.toFixed(2), 4);
    else g.banner('🏸 Unentschieden', 'gegen ' + who, mine.toFixed(2) + ' : ' + theirs.toFixed(2), 4);
  }

  // ---------- Welt & Interaktion einhängen ----------
  const _bw = IE.buildWorld;
  IE.buildWorld = function (scene) { if (_bw) _bw(scene); try { buildAll(scene); } catch (e) { console.error('Arena', e); } };

  const _poi = IE.mapPOIs;
  IE.mapPOIs = function () {
    const out = _poi ? _poi.call(this) : [];
    try { for (const w of warehouses) out.push({ x: w.x, z: w.z + 7, kind: 'warehouse' }); for (const h of halls) out.push({ x: h.door.x, z: h.door.z, kind: 'badminton', label: h.main ? 'Berthold' : '' }); } catch (e) {}
    return out;
  };

  const _ep = IE.extraPrompt, _ea = IE.extraAct;
  IE.extraPrompt = function () {
    try {
      if (busy) return '';
      if (nearWarehouse()) { const S = G().S; return S.panzerGarage ? '<b>E</b> · 🛡️ Panzer holen' : '<b>E</b> · 🛡️ Panzer kaufen · ' + fmt(PANZER_PRICE); }
      if (nearBerthold()) return '<b>E</b> · 🏸 Berthold zum Badminton herausfordern';
      if (nearHall()) return '<b>E</b> · 🏸 Badminton spielen';
    } catch (e) {}
    return _ep ? _ep.call(this) : '';
  };
  IE.extraAct = function () {
    try {
      if (!busy) {
        if (nearWarehouse()) { buyPanzer(); return true; }
        if (nearBerthold()) { openHallMenu(true); return true; }
        if (nearHall()) { openHallMenu(false); return true; }
      }
    } catch (e) {}
    return _ea ? _ea.call(this) : false;
  };

  // Berthold leicht animieren
  const _eu = IE.extraUpdate;
  IE.extraUpdate = function (dt) {
    if (_eu) _eu.call(this, dt);
    if (berthold && berthold.group) { berthold.t += dt; berthold.group.rotation.y = Math.PI + Math.sin(berthold.t * 0.6) * 0.25; }
  };
})();
