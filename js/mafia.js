// ===== ITALIEN EMPIRE – Mafia: gründen, einladen, kicken, eigener Chat, HQ-Häuser, Geld schenken =====
'use strict';
(function () {
  const T = THREE, IE = window.IE;
  const G = () => window.IEgame;
  const ONL = () => window.IEonline && window.IEonline.active;
  const O = () => window.IEonline;
  const AC = () => window.IEaccount;
  const lam = c => new T.MeshLambertMaterial({ color: c });
  const emis = c => new T.MeshBasicMaterial({ color: c });
  const HQ_PRICE = 25000000;              // 25 Mio. für ein Mafia-Hauptquartier
  const bannedNames = new Set();          // in dieser Sitzung von Admins gebannte Mafias

  const M = IE.mafia = {};
  IE.mafiaChatMode = false;               // true: Chat geht an die Mafia statt an alle

  // ---------- Hilfen ----------
  M.get = () => { const S = G() && G().S; return (S && S.mafia) || null; };
  M.name = () => { const m = M.get(); return m ? m.name : ''; };
  M.mySlug = () => (AC() && AC().slug) || '';
  M.isLeader = () => { const m = M.get(); return !!(m && AC() && m.leader === AC().slug); };
  function save() { const g = G(); if (g && g.saveGame) { try { g.saveGame(true); } catch (e) {} } if (ONL() && O().noteMafia) { try { O().noteMafia(); } catch (e) {} } }
  function toast(t, s) { const g = G(); if (g && g.toast) g.toast(t, s || 2.6); }
  function fmt(v) { const g = G(); return g && g.fmt ? g.fmt(v) : '€ ' + Math.round(v); }

  // ---------- Namensfilter: Beleidigungen / nicht jugendfreie Namen ----------
  const BAD = ['fuck', 'fuk', 'fck', 'fock', 'focker', 'fick', 'ficker', 'shit', 'scheisse', 'scheiss', 'bitch', 'cunt', 'fotze', 'pussy',
    'penis', 'schwanz', 'vagina', 'titten', 'cock', 'whore', 'hure', 'hurensohn', 'nutte', 'slut', 'schlampe',
    'arschloch', 'arsch', 'asshole', 'wichser', 'wichs', 'wixer', 'wix', 'bastard', 'nazi', 'hitler', 'rape',
    'porno', 'porn', 'sex', 'nudes', 'nigger', 'nigga', 'neger', 'faggot', 'schwuchtel', 'retard', 'spasti',
    'mongo', 'behindert', 'kanake', 'kacke', 'pisse', 'judensau', 'cum', 'blowjob'];
  function normName(s) {
    return String(s || '').toLowerCase()
      .replace(/@/g, 'a').replace(/\$/g, 's').replace(/!/g, 'i')
      .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/8/g, 'b')
      .replace(/[^a-z]/g, '');
  }
  function isBadName(name) { const n = normName(name); if (!n) return false; for (const w of BAD) if (n.indexOf(w) !== -1) return true; return false; }
  IE.mafia_isBadName = isBadName;      // damit online.js es ggf. nutzen kann
  // Chat-Nachrichten säubern: Schimpf-/nicht jugendfreie Wörter werden mit *** ersetzt
  function cleanChat(text) { return String(text == null ? '' : text).split(/(\s+)/).map(t => (t && t.trim() && isBadName(t)) ? '***' : t).join(''); }
  IE.cleanChat = cleanChat;

  function onlinePeers() {
    if (!ONL() || !O().peers) return [];
    const out = [];
    for (const r of O().peers.values()) { if (!r || !r.pr || r.pr.dead) continue; out.push({ peer: r.peer, name: (r.name || 'Spieler').replace(/\s*«.*»$/, ''), mf: r.pr.mf || '', mfl: r.pr.mfl || '' }); }
    return out;
  }

  // ---------- Gründen / Verlassen ----------
  M.create = function (name) {
    const g = G(), S = g.S; name = String(name || '').trim().slice(0, 18);
    if (!name) return;
    if (isBadName(name)) { toast('Dieser Name kann nicht verwendet werden', 3.5); return; }
    if (bannedNames.has(name.toLowerCase())) { toast('🚫 Diese Mafia wurde von einem Admin gebannt', 3.5); return; }
    if (!M.mySlug()) { toast('Melde dich zuerst an, um eine Mafia zu gründen', 3.5); return; }
    S.mafia = { name: name, leader: M.mySlug(), leaderName: (AC() && AC().nick) || 'Boss' };
    save(); toast('🕴️ Mafia „' + name + '" gegründet! Lade jetzt Leute ein.', 4); M.openMenu();
  };
  M.leave = function () {
    const g = G(), S = g.S; if (!S.mafia) return;
    S.mafia = null; IE.mafiaChatMode = false; save(); toast('Mafia verlassen', 2.6); M.openMenu();
  };

  // ---------- Von online.js aufgerufen ----------
  let pendingInvite = null;
  M.onInvite = function (d) {
    const S = G().S; if (S.mafia) return;                  // schon in einer Mafia
    if (bannedNames.has(String(d.name || '').toLowerCase()) || isBadName(d.name)) return;
    pendingInvite = d; showInvite(d);
  };
  M.onKick = function (d) {
    const S = G().S; if (!S.mafia) return;
    if (d.leader && S.mafia.leader === d.leader) { const nm = S.mafia.name; S.mafia = null; IE.mafiaChatMode = false; save(); toast('Du wurdest aus der Mafia „' + nm + '" geworfen', 4); }
  };
  M.onBan = function (name) {
    const key = String(name || '').toLowerCase(); if (!key) return; bannedNames.add(key);
    const S = G().S; if (S.mafia && S.mafia.name.toLowerCase() === key) { S.mafia = null; IE.mafiaChatMode = false; save(); toast('🚫 Deine Mafia wurde von einem Admin gebannt', 5); }
  };
  M.onGift = function (amount, fromName) {
    const g = G(); amount = Math.max(0, Math.round(amount || 0)); if (!amount) return;
    g.addMoney(amount, true); toast('💸 ' + (fromName || 'Jemand') + ' hat dir ' + fmt(amount) + ' geschickt!', 4.5);
  };
  M.onChat = function (name, text, mf) {
    const S = G().S; if (!S.mafia || !mf || mf !== S.mafia.name) return;   // nur die eigene Mafia hört mit
    pushChat(String(name || 'Mafia').slice(0, 16), String(text).slice(0, 120), false);
  };

  // ---------- Eigener Mafia-Chat (Verlauf im Menü) ----------
  const chatBuf = [];                       // { name, text, self }
  function pushChat(name, text, self) {
    text = cleanChat(text);
    chatBuf.push({ name: name, text: text, self: !!self }); while (chatBuf.length > 40) chatBuf.shift();
    if (IE.addChat) IE.addChat('🕴️ ' + name, text, self);     // auch im HUD-Chat zeigen
    const log = document.getElementById('mfChatLog'); if (log) { renderChatInto(log); log.scrollTop = log.scrollHeight; }
  }
  function renderChatInto(log) {
    log.innerHTML = '';
    if (!chatBuf.length) { const e = document.createElement('div'); e.style.cssText = 'color:var(--muted)'; e.textContent = 'Noch keine Nachrichten. Schreib die erste!'; log.appendChild(e); return; }
    for (const c of chatBuf) { const d = document.createElement('div'); const b = document.createElement('b'); b.style.color = c.self ? '#f2c230' : '#7fd0ff'; b.textContent = c.name + ': '; d.appendChild(b); d.appendChild(document.createTextNode(c.text)); log.appendChild(d); }
  }
  function myName() { const g = G(); return (AC() && AC().nick) || (g && g.S && g.S.char && IE.chars && IE.chars[g.S.char] && IE.chars[g.S.char].name) || 'Du'; }
  function openChat() {
    const m = M.get(); if (!m) { M.openMenu(); return; }
    IE.xModal('mafia', '💬 ' + m.name + ' · Chat', [{ name: '‹ Zurück zum Mafia-Menü', btns: [{ label: 'Zurück', fn: M.openMenu }] }],
      ONL() ? 'Nur Mitglieder deiner Mafia lesen diesen Chat mit.' : 'Spiel online, damit deine Mafia mitliest.');
    const box = document.getElementById('xRows'); if (!box) return;
    const wrap = document.createElement('div'); wrap.style.cssText = 'padding:12px 22px 4px';
    const log = document.createElement('div'); log.id = 'mfChatLog'; log.style.cssText = 'height:230px;overflow-y:auto;background:rgba(0,0,0,0.3);border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:5px;font-size:15px;font-family:var(--f-hud)';
    renderChatInto(log);
    const inRow = document.createElement('div'); inRow.style.cssText = 'display:flex;gap:8px;margin-top:10px';
    const inp = document.createElement('input'); inp.id = 'mfChatIn'; inp.maxLength = 120; inp.placeholder = 'Nachricht an die Mafia …';
    inp.style.cssText = 'flex:1;font-family:var(--f-hud);font-size:15px;padding:9px 12px;border-radius:8px;border:2px solid #c8372d;background:rgba(10,14,20,0.92);color:#fff;outline:none;-webkit-user-select:text;user-select:text';
    const btn = document.createElement('button'); btn.className = 'buy'; btn.textContent = 'Senden'; btn.style.cssText = 'border:1px solid var(--gold);background:var(--gold);color:var(--ink);font-size:17px;font-weight:600;padding:7px 16px';
    const send = () => { const t = inp.value.trim(); if (!t) return; pushChat(myName(), t.slice(0, 120), true); if (ONL() && O().sendMafiaChat) O().sendMafiaChat(t); inp.value = ''; inp.focus(); };
    btn.onclick = send; inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.code === 'Enter') { e.preventDefault(); send(); } });
    inRow.appendChild(inp); inRow.appendChild(btn); wrap.appendChild(log); wrap.appendChild(inRow); box.appendChild(wrap);
    log.scrollTop = log.scrollHeight; setTimeout(() => inp.focus(), 0);
  }

  function showInvite(d) {
    if (!IE.xModal) { if (confirm('Einladung zur Mafia „' + d.name + '" annehmen?')) acceptInvite(); else pendingInvite = null; return; }
    IE.xModal('mafia', '🕴️ Mafia-Einladung', [
      { name: (d.leaderName || 'Ein Boss') + ' lädt dich ein', stat: 'In die Mafia „' + d.name + '" eintreten?', btns: [
        { label: 'Beitreten', buy: true, fn: acceptInvite },
        { label: 'Ablehnen', fn: () => { pendingInvite = null; G().closeModals(); } }] }
    ], 'Mitglieder sehen sich nicht auf der Karte und haben einen eigenen Chat.');
  }
  function acceptInvite() {
    const d = pendingInvite; if (!d) return; pendingInvite = null;
    const S = G().S; S.mafia = { name: d.name, leader: d.leader, leaderName: d.leaderName }; save();
    toast('🕴️ Du bist der Mafia „' + d.name + '" beigetreten!', 4); G().closeModals();
  }

  // ---------- Menü ----------
  M.openMenu = function () {
    const g = G(), S = g.S; if (!g || !IE.xModal) return;
    if (!AC() || !AC().slug) { IE.xModal('mafia', '🕴️ Mafia', [{ name: 'Anmeldung nötig', stat: 'Melde dich an (im Titelbildschirm), um eine Mafia zu gründen oder beizutreten.' }], ''); return; }
    const m = M.get(), rows = [];
    if (!m) {
      rows.push({ name: 'Du hast noch keine Mafia', stat: 'Gründe deine eigene Mafia, gib ihr einen Namen und lade Leute ein.', btns: [
        { label: '🕴️ Mafia gründen', buy: true, fn: () => { const nm = prompt('Wie soll deine Mafia heißen?'); if (nm) M.create(nm); } }] });
    } else {
      const leader = M.isLeader();
      rows.push({ name: '🕴️ ' + m.name, stat: 'Boss: ' + (m.leaderName || '—') + (leader ? ' (du)' : '') });
      rows.push({ name: '💬 Mafia-Chat', stat: 'Eigener Chat nur für deine Mafia · Schnell-Chat mit Taste T: ' + (IE.mafiaChatMode ? 'AN' : 'Aus'), btns: [
        { label: 'Chat öffnen', buy: true, fn: openChat },
        { label: IE.mafiaChatMode ? 'Taste T: AN' : 'Taste T: Aus', fn: () => { IE.mafiaChatMode = !IE.mafiaChatMode; M.openMenu(); } }] });
      if (leader) {
        const peers = onlinePeers();
        const others = peers.filter(p => !(p.mf === m.name && p.mfl === m.leader));
        const mem = peers.filter(p => p.mf === m.name && p.mfl === m.leader);
        if (others.length) for (const p of others) rows.push({ name: '➕ ' + p.name, stat: p.mf ? 'In anderer Mafia („' + p.mf + '")' : 'In deine Mafia einladen', btns: [
          { label: 'Einladen', buy: true, fn: () => { O().sendMafia(p.peer, { type: 'invite', name: m.name, leader: m.leader, leaderName: m.leaderName }); toast('Einladung an ' + p.name + ' gesendet', 2.6); } }] });
        else rows.push({ name: 'Keine anderen Spieler online', stat: 'Zum Einladen müssen andere im selben Online-Raum sein.' });
        for (const p of mem) rows.push({ name: '👤 ' + p.name, stat: 'Mitglied deiner Mafia', btns: [
          { label: 'Kicken', fn: () => { O().sendMafia(p.peer, { type: 'kick', leader: m.leader }); toast(p.name + ' gekickt', 2.6); } }] });
      } else {
        rows.push({ name: 'Mitglied', stat: 'Nur der Boss kann Leute einladen oder kicken.' });
      }
      if (S.mafiaHQ) rows.push({ name: '🏠 Hauptquartier', stat: 'Du besitzt ein Mafia-HQ auf der Karte (grüne Fahne).' });
      rows.push({ name: 'Mafia verlassen', stat: leader ? 'Du gibst deine Mitgliedschaft auf' : 'Du verlässt die Mafia', btns: [{ label: 'Verlassen', fn: M.leave }] });
    }
    if (AC() && AC().admin) rows.push({ name: '🚫 Admin: Mafias verwalten', stat: 'Alle Mafias ansehen und einzeln bannen', btns: [
      { label: 'Mafias anzeigen', fn: openAdminMafias }] });
    rows.push({ name: '💸 Geld schicken', stat: 'Schick einem Online-Spieler Geld', btns: [{ label: 'Spieler wählen', fn: openGift }] });
    IE.xModal('mafia', '🕴️ Mafia', rows, 'Mitglieder sehen sich nicht auf der Karte und haben einen eigenen Chat. Dein Mafia-Name steht neben deinem Namen. Überall auf der Karte gibt es Mafia-Häuser zum Kaufen (nur eins als HQ).');
  };

  function openGift() {
    const g = G(), rows = [{ name: '‹ Zurück zum Mafia-Menü', btns: [{ label: 'Zurück', fn: M.openMenu }] }];
    const peers = onlinePeers();
    if (!peers.length) rows.push({ name: 'Keine Spieler online', stat: 'Du musst mit anderen im selben Online-Raum sein, um Geld zu schicken.' });
    for (const p of peers) rows.push({ name: '💸 ' + p.name, stat: p.mf ? 'Mafia: ' + p.mf : 'Spieler', btns: [
      { label: 'Betrag …', buy: true, fn: () => {
        const a = Math.round(+prompt('Wie viel Geld an ' + p.name + ' schicken?', '100000'));
        if (!(a > 0)) return;
        if ((g.S.money || 0) < a) { toast('Du hast nicht genug Geld', 2.6); return; }
        g.S.money -= a; save(); O().sendGift(p.peer, a); toast('💸 ' + fmt(a) + ' an ' + p.name + ' geschickt', 3.5); openGift();
      } }] });
    IE.xModal('mafia', '💸 Geld schicken', rows, 'Das Geld wird dir sofort abgezogen und dem Spieler gutgeschrieben.');
  }

  // ---------- Admin: ALLE Mafias ansehen & einzeln bannen ----------
  async function openAdminMafias() {
    IE.xModal('mafia', '🚫 Mafias verwalten', [{ name: 'Lade alle Mafias …' }], '');
    const map = new Map();                                   // name -> { name, leader, count }
    const mine = M.get(); if (mine) map.set(mine.name, { name: mine.name, leader: mine.leader, count: 1 });
    for (const p of onlinePeers()) if (p.mf) { const e = map.get(p.mf); if (e) { e.count = Math.max(e.count, 1); if (p.mfl && !e.leader) e.leader = p.mfl; } else map.set(p.mf, { name: p.mf, leader: p.mfl || '', count: 1 }); }
    // persistente Liste aus der Datenbank (auch Offline-Mafias)
    if (ONL() && O().listMafias) { try { const arr = await O().listMafias(); for (const e of arr) { const cur = map.get(e.name); if (cur) { cur.count = Math.max(cur.count, e.count); if (e.leader && !cur.leader) cur.leader = e.leader; } else map.set(e.name, { name: e.name, leader: e.leader || '', count: e.count }); } } catch (e) {} }
    const list = [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    const rows = [{ name: '‹ Zurück zum Mafia-Menü', btns: [{ label: 'Zurück', fn: M.openMenu }] }];
    if (!list.length) rows.push({ name: 'Keine Mafias gefunden', stat: 'Es wurde noch keine Mafia gegründet.' });
    for (const e of list) { const banned = bannedNames.has(e.name.toLowerCase());
      rows.push({ name: '🕴️ ' + e.name, stat: e.count + ' Mitglied(er)' + (banned ? ' · 🚫 GEBANNT' : ''), btns: [
        { label: banned ? 'Gebannt' : 'Bannen', off: banned, fn: () => { if (ONL() && O().adminBanMafia) O().adminBanMafia(e.name); M.onBan(e.name); toast('🚫 Mafia „' + e.name + '" gebannt – sie existiert nicht mehr', 3.5); openAdminMafias(); } }] });
    }
    IE.xModal('mafia', '🚫 Mafias verwalten', rows, 'Alle Mafias, die es gibt (auch von Offline-Spielern). Beim Bannen löst sich die Mafia bei allen Mitgliedern auf.');
  }

  // ---------- Mafia-Häuser über die ganze Karte ----------
  const HQS = [];   // { id, x, z, y, group, sign, flag }
  function box(parent, w, h, d, c, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); parent.add(m); return m; }

  function buildHouse(id, x, z, y) {
    const grp = new T.Group(); grp.position.set(x, y, z);
    box(grp, 11, 7, 10, 0x23262e, 0, 3.5, 0);                    // Erdgeschoss (dunkel)
    box(grp, 9.4, 4.4, 8.4, 0x2d313b, 0, 9.2, 0);                // 1. Stock, leicht eingerückt
    box(grp, 11.6, 0.6, 10.6, 0x15171c, 0, 7.3, 0);              // Gesims
    box(grp, 10, 0.7, 9, 0x15171c, 0, 11.6, 0);                  // Dach
    // rote Zierstreifen
    box(grp, 11.2, 0.4, 10.2, 0x8c1f1f, 0, 1.2, 0);
    // Tür
    box(grp, 2, 3.4, 0.4, 0x0e0f12, 0, 1.7, 5.05);
    box(grp, 2.3, 0.3, 0.5, 0xb01818, 0, 3.5, 5.05);             // Türrahmen rot
    // Fenster (warmes Licht)
    for (const sx of [-3.4, 3.4]) { box(grp, 1.6, 1.8, 0.3, 0x4a3a16, sx, 4.3, 5.02); }
    for (const sx of [-2.6, 2.6]) { box(grp, 1.4, 1.5, 0.3, 0x4a3a16, sx, 9.3, 4.22); }
    // leuchtendes Schild
    const sign = new T.Mesh(new T.BoxGeometry(5.2, 1.3, 0.3), emis(0xd21f2a)); sign.position.set(0, 6.0, 5.15); grp.add(sign);
    // Fahnenmast + Fahne
    const pole = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 6, 6), lam(0x888d96)); pole.position.set(5, 14.5, -4); grp.add(pole);
    const flag = new T.Mesh(new T.BoxGeometry(2.6, 1.5, 0.12), emis(0xb01818)); flag.position.set(6.3, 16.2, -4); grp.add(flag);
    G().scene.add(grp);
    const h = { id, x, z, y, group: grp, sign, flag };
    HQS.push(h); return h;
  }

  function markOwned(h, owned) {
    if (!h) return;
    h.sign.material.color.setHex(owned ? 0x2f9a5c : 0xd21f2a);
    h.flag.material.color.setHex(owned ? 0x2f9a5c : 0xb01818);
  }

  function buildHouses(scene) {
    if (HQS.length || !IE.cities) return;
    const S = G().S;
    for (const c of IE.cities) {
      // auf der dem Kartenmittelpunkt zugewandten (meist landseitigen) Seite der Stadt platzieren
      const L = Math.hypot(c.x, c.z) || 1, dx = -c.x / L, dz = -c.z / L, dist = (c.r || 150) * 0.82;
      const hx = c.x + dx * dist, hz = c.z + dz * dist;
      let gy = c.base || 4; try { if (IE.supportH) gy = IE.supportH(hx, hz, c.base || 4); } catch (e) {}
      if (gy < 1.2) continue;                                     // nicht ins Wasser bauen
      const h = buildHouse('mh_' + c.id, hx, hz, gy);
      markOwned(h, S.mafiaHQ === h.id);
    }
  }

  function nearHouse() {
    const P = G().P; if (!P || P.veh || P.interior) return null;
    for (const h of HQS) if (Math.hypot(P.pos.x - h.x, P.pos.z - h.z) < 5.5) return h;
    return null;
  }

  function buyHouse(h) {
    const g = G(), S = g.S;
    if (!S.mafia) { toast('Gründe zuerst eine Mafia (Pause-Menü → 🕴️ Mafia)', 3.5); return; }
    if (S.mafiaHQ) { toast('Du besitzt bereits ein Mafia-HQ – nur eins ist erlaubt', 3.5); return; }
    if ((S.money || 0) < HQ_PRICE) { toast('Zu wenig Geld · ' + fmt(HQ_PRICE), 3); return; }
    S.money -= HQ_PRICE; S.mafiaHQ = h.id; markOwned(h, true); save(); if (g.sfx) g.sfx('cash');
    g.banner('🏠 Mafia-Hauptquartier', m_name(), 'Dein HQ gehört jetzt der Mafia „' + m_name() + '"', 4);
  }
  function m_name() { const m = M.get(); return m ? m.name : 'Mafia'; }

  // ---------- Welt & Interaktion einhängen ----------
  const _bw = IE.buildWorld;
  IE.buildWorld = function (scene) { if (_bw) _bw(scene); try { buildHouses(scene); } catch (e) { console.error('Mafia-Häuser', e); } };

  // HQ auf der Karte zeigen (wie ein eigenes Geschäft)
  const _poi = IE.mapPOIs;
  IE.mapPOIs = function () {
    const out = _poi ? _poi.call(this) : [];
    try { const S = G() && G().S; if (S && S.mafiaHQ) { const h = HQS.find(q => q.id === S.mafiaHQ); if (h) out.push({ x: h.x, z: h.z, kind: 'mafiaHQ', label: 'Mafia-HQ' }); } } catch (e) {}
    return out;
  };

  const _ep = IE.extraPrompt, _ea = IE.extraAct;
  IE.extraPrompt = function () {
    try {
      const h = nearHouse(), S = G().S;
      if (h) {
        if (S.mafiaHQ === h.id) return '<b>E</b> · 🏠 Dein Mafia-Hauptquartier (auffüllen)';
        if (S.mafiaHQ) return '🏠 Mafia-Haus · du besitzt schon ein HQ';
        if (!S.mafia) return '🏠 Mafia-Haus · gründe zuerst eine Mafia';
        return '<b>E</b> · 🏠 Mafia-Haus kaufen (HQ) · ' + fmt(HQ_PRICE);
      }
    } catch (e) {}
    return _ep ? _ep.call(this) : '';
  };
  IE.extraAct = function () {
    try {
      const h = nearHouse(), g = G(), S = g.S;
      if (h) {
        if (S.mafiaHQ === h.id) { g.P.health = g.maxHP(); S.armor = 100; if (S.cur && S.weapons && S.weapons[S.cur] !== undefined) { const w = (IE.weaponById && IE.weaponById[S.cur]); if (w && w.clip) S.weapons[S.cur] = Math.max(S.weapons[S.cur], w.clip); } toast('🏠 Im HQ aufgefüllt: Gesundheit, Panzerung & Munition', 3); return true; }
        if (!S.mafiaHQ && S.mafia) { buyHouse(h); return true; }
        if (!S.mafia) { toast('Gründe zuerst eine Mafia (Pause-Menü → 🕴️ Mafia)', 3.5); return true; }
        toast('Du besitzt bereits ein Mafia-HQ – nur eins ist erlaubt', 3.5); return true;
      }
    } catch (e) {}
    return _ea ? _ea.call(this) : false;
  };

  // ---------- Menü-Knopf im Pause-Menü ----------
  (function wire() {
    const b = document.getElementById('pMafia');
    if (b) b.addEventListener('click', () => { if (G() && G().game.state === 'play') M.openMenu(); });
    const bd = document.getElementById('pBoard');
    if (bd) bd.addEventListener('click', () => { const g = G(); if (g && window.IEonline && IEonline.openBoard) { g.closeModals(); IEonline.openBoard(); } });
  })();
})();
