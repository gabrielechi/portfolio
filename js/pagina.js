/* Tema, lingua, testata e copia dell'indirizzo. */
(() => {
  const html = document.documentElement, tema = document.querySelector('.tema'), colore = document.querySelector('meta[name=theme-color]');
  const mostraTema = () => { const s = html.dataset.tema === 'dark'; tema.setAttribute('aria-pressed', String(s)); colore.content = s ? '#111214' : '#e4e6e8'; };
  mostraTema();
  tema.addEventListener('click', () => {
    const cambia = () => { html.dataset.tema = html.dataset.tema === 'dark' ? 'light' : 'dark'; mostraTema(); };
    try { localStorage.setItem('nox-theme', html.dataset.tema === 'dark' ? 'light' : 'dark'); } catch { /* scelta valida solo per questa pagina */ }
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(cambia); else cambia();
  });

  // Lingua: i testi sono già nella pagina in entrambe le versioni (span lang), qui si aggiornano attributi e selettore.
  const bottoni = [...document.querySelectorAll('.lingua button')], tradotti = [...document.querySelectorAll('[data-en]')].map(el => {
    const attr = el.dataset.attr; return { el, attr, it: attr ? el.getAttribute(attr) : el.textContent, en: el.dataset.en };
  });
  const mostraLingua = l => {
    html.lang = l;
    for (const t of tradotti) if (t.attr) t.el.setAttribute(t.attr, t[l]); else t.el.textContent = t[l];
    for (const b of bottoni) b.setAttribute('aria-pressed', String(b.dataset.lingua === l));
  };
  mostraLingua(html.lang === 'en' ? 'en' : 'it');
  for (const b of bottoni) b.addEventListener('click', () => {
    const l = b.dataset.lingua; if (l === html.lang) return;
    try { localStorage.setItem('nox-lang', l); } catch { /* scelta valida solo per questa pagina */ }
    mostraLingua(l);
  });

  // Tornando indietro da NOX la pagina può arrivare dalla memoria del browser: si riallinea alle scelte fatte lì.
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    try {
      const t = localStorage.getItem('nox-theme'), l = localStorage.getItem('nox-lang');
      if (t === 'dark' || t === 'light') { html.dataset.tema = t; mostraTema(); }
      if (l === 'it' || l === 'en') mostraLingua(l);
    } catch { /* memoria locale bloccata */ }
  });

  // Dal web gli indirizzi restano puliti (nox/); aprendo i file dal disco serve il nome della pagina.
  if (location.protocol !== 'file:') document.querySelectorAll('a[href*="index.html"]').forEach(a => a.setAttribute('href', a.getAttribute('href').replace('index.html', '')));

  const nome = document.querySelector('h1');
  new IntersectionObserver(([v]) => html.classList.toggle('oltre', !v.isIntersecting), { rootMargin: '-64px 0px 0px' }).observe(nome);

  const copia = document.querySelector('.copia'), esito = document.querySelector('.contatti__esito');
  copia?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(copia.dataset.copia); esito.textContent = html.lang === 'en' ? 'Address copied' : 'Indirizzo copiato'; }
    catch { esito.textContent = html.lang === 'en' ? 'Copy failed: select the address above' : 'Copia non riuscita: seleziona l’indirizzo qui sopra'; }
    setTimeout(() => { esito.textContent = ''; }, 3000);
  });
})();
