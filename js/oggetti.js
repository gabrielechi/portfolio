/* Gli oggetti della hero si girano verso il mouse. Ogni oggetto riceve --x e --y, da -1 a 1; il resto lo fa il CSS. */
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)'), RAGGIO = 320, RAPIDITA = 8;
  const oggetti = [...document.querySelectorAll('.oggetto')].map(el => ({ el, x: 0, y: 0, versoX: 0, versoY: 0, cx: 0, cy: 0 }));
  let mouse = null, giro = 0, prima = 0;

  const misura = () => { for (const o of oggetti) { const r = o.el.getBoundingClientRect(); o.cx = r.left + r.width / 2; o.cy = r.top + r.height / 2; } };
  const mira = () => {
    for (const o of oggetti) {
      if (calmo.matches) { o.versoX = o.versoY = 0; continue; }
      if (mouse) { // si gira subito se il mouse è vicino, sempre meno man mano che si allontana
        const dx = mouse.x - o.cx, dy = mouse.y - o.cy, d = Math.hypot(dx, dy, RAGGIO);
        o.versoX = dx / d; o.versoY = dy / d;
      } else { o.versoX = 0; o.versoY = matchMedia('(hover: none)').matches ? Math.max(-1, Math.min(1, (innerHeight * .45 - o.cy) / innerHeight * 1.8)) : 0; }
    }
    if (!giro) { prima = performance.now(); giro = requestAnimationFrame(muovi); }
  };
  const muovi = ora => {
    const k = 1 - Math.exp(-RAPIDITA * Math.min(.05, (ora - prima) / 1000)); prima = ora; let fermo = true;
    for (const o of oggetti) {
      o.x += (o.versoX - o.x) * k; o.y += (o.versoY - o.y) * k;
      if (Math.abs(o.versoX - o.x) + Math.abs(o.versoY - o.y) > .002) fermo = false; else { o.x = o.versoX; o.y = o.versoY; }
      o.el.style.setProperty('--x', o.x.toFixed(4)); o.el.style.setProperty('--y', o.y.toFixed(4));
    }
    giro = fermo ? 0 : requestAnimationFrame(muovi);
  };

  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse = { x: e.clientX, y: e.clientY }; misura(); mira(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse = null; mira(); });
  addEventListener('scroll', () => { misura(); mira(); }, { passive: true });
  addEventListener('resize', () => { misura(); mira(); });
  misura(); mira();

  const gesto = el => { if (el.classList.contains('gioca')) return; el.classList.add('gioca'); setTimeout(() => el.classList.remove('gioca'), 1200); };
  for (const { el } of oggetti) {
    const riquadro = el.closest('.interesse');
    riquadro.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') gesto(el); });
    riquadro.addEventListener('click', () => gesto(el));
  }
})();
