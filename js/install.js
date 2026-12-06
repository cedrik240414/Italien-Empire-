// ===== ITALIEN EMPIRE – "Als App" zum Home-Bildschirm hinzufügen (PWA) =====
'use strict';
(function () {
  const IE = window.IE || (window.IE = {});
  let deferred = null;                       // Android/Chrome Install-Aufforderung
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });

  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent));

  function instructions() {
    const G = window.IEgame;
    if (IE.xModal) {
      const ios = isIOS();
      IE.xModal('app', '📲 Italien Empire als App', ios ? [
        { name: '1 · Teilen-Symbol antippen', stat: 'Das Quadrat mit dem Pfeil nach oben in der Safari-Leiste.' },
        { name: '2 · „Zum Home-Bildschirm"', stat: 'In der Liste nach unten scrollen und antippen.' },
        { name: '3 · „Hinzufügen"', stat: 'Oben rechts tippen – fertig! Das Logo erscheint als App „Italien Empire".' }
      ] : [
        { name: '1 · Browser-Menü öffnen', stat: 'Die drei Punkte (⋮) oben im Browser.' },
        { name: '2 · „App installieren" / „Zum Startbildschirm"', stat: 'Antippen und bestätigen.' },
        { name: '3 · Fertig', stat: 'Das Logo erscheint als App „Italien Empire".' }
      ], 'Ein Tipp auf das App-Symbol öffnet danach direkt das Spiel – wie eine echte App.');
    } else if (G && G.toast) {
      G.toast(isIOS() ? 'Teilen-Symbol → „Zum Home-Bildschirm" → Italien Empire' : 'Browser-Menü → „App installieren" → Italien Empire', 6);
    } else {
      alert('So fügst du Italien Empire als App hinzu:\n\niPad/iPhone: Teilen-Symbol antippen und „Zum Home-Bildschirm".\nAndroid: Browser-Menü (drei Punkte) → „App installieren".');
    }
  }

  async function install() {
    const G = window.IEgame;
    if (standalone()) { if (G && G.toast) G.toast('Italien Empire läuft schon als App 🎉', 3); else alert('Italien Empire läuft bereits als App.'); return; }
    if (deferred) {
      try { deferred.prompt(); const r = await deferred.userChoice; deferred = null; if (G && G.toast) G.toast(r && r.outcome === 'accepted' ? 'Italien Empire wird als App hinzugefügt 🎉' : 'Du kannst die App jederzeit über diesen Knopf hinzufügen', 3); }
      catch (e) { instructions(); }
      return;
    }
    instructions();
  }

  function wire() { const b = document.getElementById('pApp'); if (b) b.addEventListener('click', install); }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', wire); else wire();
})();
