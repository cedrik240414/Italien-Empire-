// ===== ITALIEN EMPIRE – Schutz: Chrome-DevTools / Inspizieren abblocken =====
// Hinweis: Das verhindert die Entwicklertools nicht zu 100 % (das kann im Browser niemand),
// aber es blockt die üblichen Wege (F12, Rechtsklick → Untersuchen, Strg+U, Strg+Shift+I/J/C).
'use strict';
(function () {
  // Rechtsklick-/Kontextmenü (verhindert "Untersuchen") – im Spiel sowieso nicht gebraucht
  window.addEventListener('contextmenu', function (e) { e.preventDefault(); }, { capture: true });

  // Tastenkürzel für DevTools / Quelltext abfangen
  window.addEventListener('keydown', function (e) {
    const k = (e.key || '').toLowerCase(), code = e.code || '';
    const ctrl = e.ctrlKey, shift = e.shiftKey, meta = e.metaKey; // meta = ⌘ auf Mac
    const inField = e.target && e.target.closest && e.target.closest('input, textarea, select');
    const block =
      code === 'F12' || k === 'f12' ||
      ((ctrl || meta) && shift && (k === 'i' || k === 'j' || k === 'c' || code === 'KeyI' || code === 'KeyJ' || code === 'KeyC')) ||
      ((ctrl || meta) && (k === 'u' || code === 'KeyU')) ||              // Quelltext anzeigen
      ((ctrl || meta) && (k === 's' || code === 'KeyS')) ||             // Seite speichern
      ((ctrl || meta) && (k === 'p' || code === 'KeyP')) ||             // Drucken (PDF)
      (!inField && (ctrl || meta) && (k === 'a' || k === 'c' || code === 'KeyA' || code === 'KeyC')) || // Alles markieren / kopieren
      (meta && e.altKey && (k === 'i' || k === 'j' || k === 'c' || k === 'u')); // Safari/Chrome Mac
    if (block) { e.preventDefault(); e.stopPropagation(); return false; }
  }, { capture: true });

  // Kopieren / Ausschneiden / Markieren außerhalb von Eingabefeldern unterbinden
  ['copy', 'cut', 'selectstart', 'dragstart'].forEach(function (n) {
    window.addEventListener(n, function (e) {
      if (e.target && e.target.closest && e.target.closest('input, textarea, select')) return;
      e.preventDefault();
    }, { capture: true });
  });

  // Sanfter Hinweis, wenn die DevTools (angedockt) offen erkannt werden.
  // Nur auf Nicht-Touch-Geräten und mit großzügiger Schwelle, um Fehlalarme zu vermeiden.
  const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  if (!isTouch) {
    let overlay = null;
    function show() {
      if (overlay) return;
      overlay = document.createElement('div');
      overlay.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(6,9,14,0.97);color:#f3ead8;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:Arial,sans-serif;padding:24px';
      overlay.innerHTML = '<div style="font-size:52px;margin-bottom:10px">🔒</div>' +
        '<div style="font-size:26px;font-weight:800;color:#d9b45a;margin-bottom:8px">Entwicklertools sind hier gesperrt</div>' +
        '<div style="font-size:16px;max-width:460px;line-height:1.5;opacity:0.9">In Italien Empire kannst du die Chrome-Entwicklertools nicht benutzen. Schließe sie (F12), dann geht es sofort weiter.</div>';
      document.body.appendChild(overlay);
    }
    function hide() { if (overlay) { overlay.remove(); overlay = null; } }
    setInterval(function () {
      const wGap = window.outerWidth - window.innerWidth, hGap = window.outerHeight - window.innerHeight;
      const open = wGap > 180 || hGap > 180;   // angedockte DevTools (seitlich/unten)
      if (open) show(); else hide();
    }, 1000);
  }
})();
