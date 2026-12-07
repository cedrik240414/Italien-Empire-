// ===== ITALIEN EMPIRE – Waffenschrank: Waffen auswählen & zu Hause lagern =====
'use strict';
(function () {
  const IE = window.IE;
  const G = () => window.IEgame;
  const A = IE.armory = {};

  function S() { return G().S; }
  function toast(t, s) { const g = G(); if (g && g.toast) g.toast(t, s || 2.4); }
  function save() { const g = G(); if (g && g.saveGame) try { g.saveGame(); } catch (e) {} }
  function wName(id) { const w = IE.weaponById && IE.weaponById[id]; return w ? w.name : id; }
  function isInfinite(w) { const g = G(); return w && (w.id === 'faust' || w.melee || (g.game && g.game.ch && g.game.ch.ammo)); }

  // Faust (und andere Nahkampfwaffen) bleiben immer dabei und werden nicht gelagert
  function storable(id) { const w = IE.weaponById && IE.weaponById[id]; return !!w && id !== 'faust' && !w.melee; }

  function ensureFaust() { const s = S(); s.weapons = s.weapons || {}; if (s.weapons.faust === undefined) s.weapons.faust = 0; }

  function carried() { const s = S(); return IE.weapons.filter(w => s.weapons[w.id] !== undefined); }
  function stored() { const s = S(); s.weaponStash = s.weaponStash || {}; return IE.weapons.filter(w => s.weaponStash[w.id] !== undefined); }

  function equip(id) {
    const g = G(), s = S(); if (s.weapons[id] === undefined) return;
    s.cur = id; if (g.updateGunModel) g.updateGunModel(); if (g.sfx) g.sfx('beep', 0.5); save(); A.open();
  }
  function stow(id) {
    const g = G(), s = S(); if (!storable(id) || s.weapons[id] === undefined) return;
    s.weaponStash = s.weaponStash || {}; s.weaponStash[id] = s.weapons[id]; delete s.weapons[id];
    if (s.cur === id) { ensureFaust(); const rest = carried().filter(w => w.id !== 'faust'); s.cur = rest.length ? rest[0].id : 'faust'; if (g.updateGunModel) g.updateGunModel(); }
    if (g.sfx) g.sfx('beep', 0.4); toast('🔒 ' + wName(id) + ' zu Hause eingelagert'); save(); A.open();
  }
  function take(id) {
    const g = G(), s = S(); s.weaponStash = s.weaponStash || {}; if (s.weaponStash[id] === undefined) return;
    s.weapons[id] = s.weaponStash[id]; delete s.weaponStash[id];
    if (g.sfx) g.sfx('cash'); toast('🔫 ' + wName(id) + ' mitgenommen'); save(); A.open();
  }
  function stowAll() {
    const g = G(), s = S(); let n = 0; for (const w of carried()) if (storable(w.id)) { stowSilent(w.id); n++; }
    if (s.cur !== 'faust' && s.weapons[s.cur] === undefined) { ensureFaust(); s.cur = 'faust'; if (g.updateGunModel) g.updateGunModel(); }
    if (n) { if (g.sfx) g.sfx('beep', 0.4); toast('🔒 ' + n + ' Waffen zu Hause eingelagert'); save(); } A.open();
  }
  function stowSilent(id) { const s = S(); s.weaponStash = s.weaponStash || {}; s.weaponStash[id] = s.weapons[id]; delete s.weapons[id]; }
  function takeAll() {
    const g = G(), s = S(); let n = 0; for (const w of stored()) { s.weapons[w.id] = s.weaponStash[w.id]; delete s.weaponStash[w.id]; n++; }
    if (n) { if (g.sfx) g.sfx('cash'); toast('🔫 ' + n + ' Waffen mitgenommen'); save(); } A.open();
  }

  A.open = function () {
    const g = G(); if (!g || !IE.xModal) return; ensureFaust();
    const s = S(), cur = s.cur, rows = [];
    const carr = carried(), stor = stored();

    rows.push({ name: '— Dabei (' + carr.length + ') —', stat: 'Tippe eine Waffe an, um sie auszuwählen', btns: stor.length || carr.filter(w => storable(w.id)).length ? [{ label: 'Alle einlagern', fn: stowAll }] : [] });
    for (const w of carr) {
      const inf = isInfinite(w), ammo = inf ? '∞' : (s.weapons[w.id] | 0);
      const btns = [{ label: cur === w.id ? 'Ausgewählt ✓' : 'Auswählen', buy: cur === w.id, off: cur === w.id, fn: () => equip(w.id) }];
      if (storable(w.id)) btns.push({ label: 'Zu Hause lagern', fn: () => stow(w.id) });
      rows.push({ name: (cur === w.id ? '➤ ' : '') + w.name, stat: 'Munition ' + ammo + (storable(w.id) ? '' : ' · immer dabei'), btns });
    }

    rows.push({ name: '— Zu Hause gelagert (' + stor.length + ') —', stat: stor.length ? 'Sicher verwahrt – nicht im Waffenrad' : 'Noch keine Waffe eingelagert', btns: stor.length ? [{ label: 'Alle mitnehmen', fn: takeAll }] : [] });
    for (const w of stor) {
      const inf = isInfinite(w), ammo = inf ? '∞' : (s.weaponStash[w.id] | 0);
      rows.push({ name: '🔒 ' + w.name, stat: 'Munition ' + ammo, btns: [{ label: 'Mitnehmen', buy: true, fn: () => take(w.id) }] });
    }

    IE.xModal('armory', '🔫 Waffenschrank', rows, 'Wähle hier deine Waffe und lagere Waffen sicher zu Hause. Eingelagerte Waffen sind nicht im Waffenrad, bis du sie wieder mitnimmst. Die Munition bleibt erhalten.');
  };

  // ---------- Zugänge: Pause-Menü + im eigenen Zuhause (Villa) ----------
  function inOwnHome() { const P = G().P; return !!(P && P.interior && P.interior.it && P.interior.it.type && P.interior.it.type.indexOf('villa_') === 0); }
  function atHomeSpot() {
    if (!inOwnHome()) return false;
    const P = G().P, it = P.interior.it;
    return Math.hypot(P.pos.x - it.door.x, P.pos.z - it.door.z) > 2.2;   // nicht direkt an der Tür (die führt hinaus)
  }

  const _ep = IE.extraPrompt, _ea = IE.extraAct;
  IE.extraPrompt = function () {
    try { if (atHomeSpot()) return '<b>E</b> · 🔫 Waffenschrank (Waffen wählen & lagern)'; } catch (e) {}
    return _ep ? _ep.call(this) : '';
  };
  IE.extraAct = function () {
    try { if (atHomeSpot()) { A.open(); return true; } } catch (e) {}
    return _ea ? _ea.call(this) : false;
  };

  (function wire() {
    const b = document.getElementById('pArmory');
    if (b) b.addEventListener('click', () => { const g = G(); if (g && g.game.state === 'play') { g.closeModals(); A.open(); } });
  })();
})();
