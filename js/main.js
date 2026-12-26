/* ============================================
   LUCIA FASHION — Main JavaScript
   ============================================ */

(function () {
  'use strict';

  /* ── Cursorul: ac cu ață ─────────────────────
     Vârful acului e punctul exact de click. Ața atârnă de ureche și vine după el.
     Pe telefon, la contrast ridicat și în câmpurile de text rămâne cursorul obișnuit. */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(forced-colors: active)').matches) {
    const radacina = document.documentElement;
    const ac = document.createElement('div');
    ac.className = 'ac';
    ac.setAttribute('aria-hidden', 'true');
    // desenat drept, cu vârful în 0,0, apoi înclinat cu 40 de grade
    ac.innerHTML = '<svg viewBox="-2 -2 64 72"><defs><linearGradient id="acAur" gradientUnits="userSpaceOnUse" x1="-1.7" y1="0" x2="1.7" y2="0">'
      + '<stop offset="0" stop-color="#B08A45"/><stop offset="0.42" stop-color="#FFF6DC"/><stop offset="1" stop-color="#B8924E"/></linearGradient></defs>'
      + '<circle r="6.5" fill="none" stroke="#C9A86C" stroke-width="0.9"/>'
      + '<path transform="rotate(-40)" d="M0 0 C0.5 9 1.05 22 1.15 40 C1.2 55 1.3 62 1.65 68 C1.95 73 1.75 80 0 82 C-1.75 80 -1.95 73 -1.65 68 C-1.3 62 -1.2 55 -1.15 40 C-1.05 22 -0.5 9 0 0 Z'
      + ' M0 68.5 C-0.75 69.5 -0.8 76.5 0 78 C0.8 76.5 0.75 69.5 0 68.5 Z"'
      + ' fill="url(#acAur)" fill-rule="evenodd" stroke="#2A1240" stroke-opacity="0.6" stroke-width="0.9" stroke-linejoin="round" paint-order="stroke"/></svg>';
    const NS = 'http://www.w3.org/2000/svg';
    const ata = document.createElementNS(NS, 'svg');
    ata.setAttribute('class', 'ac-ata');
    ata.setAttribute('aria-hidden', 'true');
    const fir = document.createElementNS(NS, 'path');
    fir.setAttribute('fill', 'none');
    fir.setAttribute('stroke', '#A66AD0');
    fir.setAttribute('stroke-width', '1.15');
    fir.setAttribute('stroke-linecap', 'round');
    ata.appendChild(fir);
    document.body.appendChild(ac);
    document.body.appendChild(ata); // peste ac, ca ața să treacă prin ureche

    const linistit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const UX = 47.6, UY = 56.7, N = 17, PAS = 6.6; // urechea față de vârf, numărul de noduri, distanța dintre ele
    // ața are o undă a ei: în repaus atârnă ușor curbată, nu ca un băț
    const G = 0.42, unda = i => 0.62 * Math.sin(i * 0.46 + 0.5), trage = i => (i < N ? unda(i) * G * (N - i) : 0);
    const FX = Array.from({ length: N }, (_, i) => trage(i) - trage(i + 1));
    const p = [];
    let mx = 0, my = 0, merge = false, repaus = 0;

    const ureche = () => { const k = ac.classList.contains('peste') ? 1.06 : 1; return [mx + UX * k, my + UY * k]; };
    const aseaza = () => {
      const u = ureche();
      let x = u[0], y = u[1];
      p.length = 0;
      for (let i = 0; i < N; i++) {
        p.push({ x: x, y: y, ax: x, ay: y });
        const l = Math.sqrt(1 + unda(i + 1) * unda(i + 1));
        x += PAS * unda(i + 1) / l; y += PAS / l;
      }
    };
    const deseneaza = () => {
      let d = 'M' + p[0].x.toFixed(1) + ' ' + p[0].y.toFixed(1);
      for (let i = 1; i < N - 1; i++) {
        d += 'Q' + p[i].x.toFixed(1) + ' ' + p[i].y.toFixed(1) + ' ' + ((p[i].x + p[i + 1].x) / 2).toFixed(1) + ' ' + ((p[i].y + p[i + 1].y) / 2).toFixed(1);
      }
      fir.setAttribute('d', d + 'L' + p[N - 1].x.toFixed(1) + ' ' + p[N - 1].y.toFixed(1));
    };
    const cadru = () => {
      const u = ureche();
      let miscare = 0;
      for (let i = 1; i < N; i++) {
        const q = p[i], vx = (q.x - q.ax) * 0.9, vy = (q.y - q.ay) * 0.9;
        q.ax = q.x; q.ay = q.y;
        q.x += vx + FX[i];
        q.y += vy + G;
      }
      p[0].x = u[0]; p[0].y = u[1];
      for (let k = 0; k < 7; k++) {
        for (let i = 0; i < N - 1; i++) {
          const a = p[i], b = p[i + 1], dx = b.x - a.x, dy = b.y - a.y, l = Math.sqrt(dx * dx + dy * dy) || 0.001, c = (l - PAS) / l;
          if (i === 0) { b.x -= dx * c; b.y -= dy * c; }
          else { a.x += dx * c * 0.5; a.y += dy * c * 0.5; b.x -= dx * c * 0.5; b.y -= dy * c * 0.5; }
        }
      }
      for (let i = 1; i < N; i++) miscare = Math.max(miscare, Math.abs(p[i].x - p[i].ax) + Math.abs(p[i].y - p[i].ay));
      deseneaza();
      repaus = miscare < 0.06 ? repaus + 1 : 0;
      if (repaus < 12) requestAnimationFrame(cadru); else merge = false; // când ața s-a liniștit, nu mai consumă nimic
    };
    const porneste = () => {
      repaus = 0;
      if (linistit) { aseaza(); deseneaza(); return; }
      if (!merge) { merge = true; requestAnimationFrame(cadru); }
    };

    const APASABIL = 'a, button, label, summary, [role="button"], .btn, .product-card, .lb-img-wrap, .lightbox-img-wrap';
    const CAMP = 'input, textarea, select, iframe, video[controls]';
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') { radacina.classList.remove('ac-activ'); return; }
      mx = e.clientX; my = e.clientY;
      ac.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      if (!p.length || radacina.classList.contains('ac-ascuns') || !radacina.classList.contains('ac-activ')) aseaza();
      radacina.classList.add('ac-activ');
      const t = e.target.closest ? e.target : null;
      radacina.classList.toggle('ac-ascuns', !!(t && t.closest(CAMP)));
      ac.classList.toggle('peste', !!(t && t.closest(APASABIL)));
      porneste();
    }, { passive: true });
    document.addEventListener('pointerover', (e) => { if (e.target.tagName === 'IFRAME') radacina.classList.add('ac-ascuns'); });
    radacina.addEventListener('pointerleave', () => radacina.classList.add('ac-ascuns'));
    document.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') ac.classList.add('apasat'); });
    document.addEventListener('pointerup', () => ac.classList.remove('apasat'));
    document.addEventListener('pointercancel', () => ac.classList.remove('apasat'));
    document.addEventListener('dragend', () => ac.classList.remove('apasat'));
  }

  /* ── Navbar Scroll ─────────────────────────── */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── Active Nav Link ───────────────────────── */
  // Pe site adresele sunt fără .html, local sunt cu .html
  const pagina = (p) => p.split('/').pop().replace(/\.html$/, '') || 'index';
  const currentPage = pagina(window.location.pathname);
  document.querySelectorAll('.nav-links a, .nav-mobile-overlay a').forEach(link => {
    if (pagina(link.getAttribute('href')) === currentPage) link.classList.add('active');
  });

  /* ── Scroll Reveal ─────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    const show = (el) => el.classList.add('visible');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            show(e.target);
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });

      revealEls.forEach(el => io.observe(el));

      // Plasă de siguranță: dacă observerul nu declanșează din orice motiv,
      // afișează tot conținutul după 2.5s ca să nu rămână secțiuni goale.
      setTimeout(() => revealEls.forEach(show), 2500);
    } else {
      // Browser fără IntersectionObserver — afișează tot direct.
      revealEls.forEach(show);
    }
  }

  /* ── Filtrare Colecții: FLIP + „Încarcă mai multe" ──
     Cardurile alunecă în noile poziții la filtrare (FLIP);
     se afișează în loturi de 24, restul la buton. */
  const pGrid = document.getElementById('productsGrid');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');

  if (pGrid && productCards.length && filterBtns.length) {
    const BATCH = 24;
    const reduceM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cards = Array.from(productCards);
    let curFilter = 'all';
    let limit = BATCH;

    /* stiluri + buton injectate (fără modificări în HTML) */
    const lmStyle = document.createElement('style');
    lmStyle.textContent = [
      '.load-more-wrap { text-align:center; padding:2.5rem 0 1rem; }',
      '.load-more-btn { font-family:var(--font-sans); font-size:1rem; font-weight:600; min-height:52px; padding:.6rem 2rem; border-radius:3px; background:var(--plum); color:var(--cream); border:1px solid var(--plum); cursor:pointer; transition:background .3s,border-color .3s; }',
      '.load-more-btn:hover { background:var(--violet); border-color:var(--violet); }',
      '.pc-flip { transition:transform .45s cubic-bezier(.22,.61,.36,1); will-change:transform; }',
      '.pc-enter { animation:pcEnter .45s ease both; }',
      '@keyframes pcEnter { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:none; } }',
      '@media (prefers-reduced-motion: reduce) { .pc-flip { transition:none; } .pc-enter { animation:none; } }'
    ].join('\n');
    document.head.appendChild(lmStyle);

    const lmWrap = document.createElement('div');
    lmWrap.className = 'load-more-wrap';
    const lmBtn = document.createElement('button');
    lmBtn.type = 'button';
    lmBtn.className = 'load-more-btn';
    lmWrap.appendChild(lmBtn);
    pGrid.parentNode.insertBefore(lmWrap, pGrid.nextSibling);

    const matches = (c) => curFilter === 'all' || c.dataset.category === curFilter;

    function applyGrid(animate) {
      const match = cards.filter(matches);
      const toShow = new Set(match.slice(0, limit));
      const first = new Map();

      if (animate && !reduceM) {
        cards.forEach(c => {
          if (c.style.display !== 'none') first.set(c, c.getBoundingClientRect());
        });
      }

      cards.forEach(c => {
        const show = toShow.has(c);
        c.style.display = show ? '' : 'none';
        if (show) c.style.opacity = '1';
      });

      if (animate && !reduceM) {
        cards.forEach(c => {
          if (c.style.display === 'none') return;
          const f = first.get(c);
          if (!f) {
            /* card nou apărut — intrare fade-up */
            c.classList.add('pc-enter');
            c.addEventListener('animationend', () => c.classList.remove('pc-enter'), { once: true });
            return;
          }
          const l = c.getBoundingClientRect();
          const dx = f.left - l.left;
          const dy = f.top - l.top;
          if (dx || dy) {
            c.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
            requestAnimationFrame(() => {
              c.classList.add('pc-flip');
              c.style.transform = '';
              c.addEventListener('transitionend', function te() {
                c.classList.remove('pc-flip');
                c.removeEventListener('transitionend', te);
              });
            });
          }
        });
      }

      const rest = match.length - Math.min(limit, match.length);
      if (rest > 0) {
        lmBtn.textContent = 'Încarcă mai multe (încă ' + rest + ')';
        lmWrap.style.display = '';
      } else {
        lmWrap.style.display = 'none';
      }
    }

    filterBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        curFilter = this.dataset.filter;
        limit = BATCH;
        applyGrid(true);
      });
    });

    lmBtn.addEventListener('click', () => { limit += BATCH; applyGrid(true); });

    /* Deschidere din exterior (deep-link ?produs=rN): arată cardul în grilă */
    window.luciaRevealCard = function (card) {
      if (cards.indexOf(card) === -1) return;
      if (!matches(card)) {
        curFilter = 'all';
        filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
      }
      const idx = cards.filter(matches).indexOf(card);
      if (idx >= limit) limit = idx + 1;
      applyGrid(false);
    };

    /* modelele din filtrul curent, și cele încă neîncărcate în grilă */
    window.luciaModele = () => cards.filter(matches);

    applyGrid(false);
  }

  /* ── Counter Animation (Stats) ─────────────── */
  const counters = document.querySelectorAll('.stat-number[data-target]');
  if (counters.length) {
    const counterIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => counterIO.observe(c));
  }

  function animateCounter(el) {
    const target = parseInt(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const start = performance.now();
    const from = 0;

    const update = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(from + (target - from) * eased) + suffix;
      if (progress < 1) requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  }

  /* ── Gallery stagger reveal (colecții/tablouri) ──
     Aplică intrare fade-up decalată pe copiii unui container.
     Auto: orice element cu [data-stagger]. Manual: window.luciaStagger(el)
     (pentru grile construite din JS, ex. tablouri.html). */
  const reduceMotionGallery = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.luciaStagger = function (container) {
    if (!container) return;
    const items = Array.from(container.children);
    if (!items.length) return;

    // Curățare completă — elementul revine la stilurile lui normale
    const finish = (el) => {
      el.classList.remove('g-reveal', 'g-in');
      el.style.transitionDelay = '';
    };

    if (reduceMotionGallery || !('IntersectionObserver' in window)) return;

    const gio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('g-in');
        setTimeout(() => finish(en.target), 900);
        gio.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    items.forEach((el, i) => {
      el.classList.add('g-reveal');
      el.style.transitionDelay = (i % 6) * 70 + 'ms';
      gio.observe(el);
    });

    // Plasă de siguranță: nimic nu rămâne ascuns după 3s
    setTimeout(() => items.forEach((el) => {
      if (el.classList.contains('g-reveal')) {
        el.classList.add('g-in');
        setTimeout(() => finish(el), 900);
      }
    }), 3000);
  };

  document.querySelectorAll('[data-stagger]').forEach(window.luciaStagger);

  /* ── Contact Form ──────────────────────────── */
  // Handlerul complet pentru contact form este în contact.html
  // main.js nu intervine pentru a evita conflicte

  /* ── Copyright year dinamic ────────────────── */
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── Gold shimmer pe titluri ───────────────────
     La mouseenter pornim animația printr-o clasă (.shimmering),
     iar la animationend o scoatem. Așa banda aurie își termină
     mereu cursa complet — fără salt vizual când mouse-ul pleacă
     de pe titlu în mijlocul animației. */
  const shimmerHover = window.matchMedia('(hover: hover)').matches;
  document.querySelectorAll('h1, .section-title, .featured-gallery-header h2, .lenjerii-preview-text h2')
    .forEach(el => {
      el.classList.add('shimmer-title');
      if (!shimmerHover) return;
      el.addEventListener('mouseenter', () => el.classList.add('shimmering'));
      el.addEventListener('animationend', (ev) => {
        if (ev.animationName === 'gold-shimmer') el.classList.remove('shimmering');
      });
    });

  /* ── Smooth page transitions ───────────────── */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduceMotion) {
    document.querySelectorAll('a[href]').forEach(link => {
      const href = link.getAttribute('href');
      // Excludem mailto, tel, _blank si ancore
      if (
        !href.startsWith('#') &&
        !href.startsWith('mailto') &&
        !href.startsWith('tel') &&
        link.getAttribute('target') !== '_blank'
      ) {
        link.addEventListener('click', function (e) {
          // IMPORTANT: href-ul se citește LA CLICK, nu din closure-ul de la
          // încărcare — unele linkuri își schimbă href-ul dinamic (ex. butonul
          // „Comandă acest tablou" din lightbox-ul tablouri.html, care adaugă
          // ?subiect=Tablou&tablou=<nume>). Cu valoarea veche se pierdeau parametrii.
          const dest = link.getAttribute('href');
          if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // filă nouă
          e.preventDefault();
          document.body.style.opacity = '0';
          document.body.style.transition = 'opacity 0.22s ease';
          setTimeout(() => window.location = dest, 200);
        });
      }
    });

    // Fade-in la încărcare ELIMINAT (2026-07-10): scriptul rula după prima
    // randare, deci pagina apărea → era ascunsă → reapărea = flicker vizibil,
    // mai ales pe pagini cu multe imagini (window.load întârzia re-afișarea).
    // Păstrăm doar fade-out-ul la click, care nu produce flicker.
    // PAGESHOW: dacă utilizatorul dă Back, browserul poate restaura pagina din
    // bfcache exact cum era la plecare — adică cu opacity 0 de la fade-out →
    // pagină goală. 'pageshow' se declanșează și la restaurare, și la încărcare
    // normală, deci resetăm mereu opacitatea aici.
    window.addEventListener('pageshow', function () {
      document.body.style.opacity = '1';
    });
  }

})();

/* ── Mobile Hamburger Menu ─────────────────── */
(function() {
  const hamburger = document.querySelector('.nav-hamburger');
  const overlay = document.querySelector('.nav-mobile-overlay');
  const closeBtn = document.querySelector('.nav-mobile-close');

  if (!hamburger || !overlay) return;

  function openMenu() {
    hamburger.classList.add('open');
    overlay.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  }

  function closeMenu() {
    if (!overlay.classList.contains('open')) return;
    hamburger.classList.remove('open');
    overlay.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.focus({ preventScroll: true });
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);

  // Închide meniul când se apasă pe un link
  overlay.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', closeMenu);
  });

  // Închide la tasta Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });
})();

/* ── Buton „Înapoi sus" ───────────────────────
   Injectat din JS (stil + element), ca să funcționeze pe toate
   paginile fără modificări de HTML — inclusiv poveste.html. */
(function () {
  var style = document.createElement('style');
  style.textContent =
    '.back-to-top{position:fixed;right:1.4rem;bottom:1.4rem;width:46px;height:46px;border-radius:50%;' +
      'background:rgba(61,26,92,0.92);border:1px solid rgba(201,168,112,0.5);color:#C9A86C;' +
      'display:flex;align-items:center;justify-content:center;padding:0;z-index:950;' +
      'opacity:0;visibility:hidden;transform:translateY(12px);' +
      'transition:opacity .35s ease,transform .35s ease,visibility .35s,background .25s,border-color .25s;' +
      'box-shadow:0 6px 24px rgba(13,13,13,0.35);}' +
    '.back-to-top.show{opacity:1;visibility:visible;transform:translateY(0);}' +
    '.back-to-top:hover{background:rgba(61,26,92,1);border-color:#C9A86C;transform:translateY(-2px);}' +
    '.back-to-top:active{transform:translateY(0) scale(0.94);}' +
    '@media (max-width:600px){.back-to-top{right:1rem;bottom:1rem;width:42px;height:42px;}}' +
    '@media (prefers-reduced-motion: reduce){.back-to-top{transition:opacity .01ms,visibility .01ms;transform:none;}}';
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.className = 'back-to-top';
  btn.setAttribute('aria-label', 'Înapoi sus');
  btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
    '<path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" stroke="currentColor" stroke-width="1.4" ' +
    'stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(btn);

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  var toggle = function () {
    btn.classList.toggle('show', window.scrollY > 600);
  };
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
})();
/* ── Ferestrele cu poze: butonul Înapoi, tastatura ─────────────
   luciaFereastra.deschide(element, functiaDeInchidere, adresa, cardul)
   luciaFereastra.schimba(cardul, adresa) → alt model în aceeași fereastră
   La închidere, pagina rămâne la cardul văzut ultimul și îl încercuiește o clipă.
   luciaFereastra.inchide()  → la fel ca butonul Înapoi al telefonului
   luciaTasta(element, eticheta) → elementul se deschide și cu Enter / Spațiu */
(function () {
  var cur = null;

  function focusabile(el) {
    return Array.prototype.filter.call(el.querySelectorAll('a[href], button'), function (b) {
      return b.offsetParent !== null && getComputedStyle(b).visibility !== 'hidden' && !b.classList.contains('lb-hidden');
    });
  }

  window.addEventListener('popstate', function () {
    if (!cur) return;
    var c = cur;
    cur = null;
    c.fn();
    document.body.style.overflow = '';
    if (c.inapoi && c.inapoi.isConnected) {
      c.inapoi.focus({ preventScroll: true });
      if (c.inapoi !== document.body) arata(c.inapoi.closest('.product-card') || c.inapoi, c.schimbat);
    }
    // de aici încolo browserul își ține iar singur minte locul din pagină
    setTimeout(function () { if (!cur) history.scrollRestoration = 'auto'; }, 400);
  });

  function arata(card, schimbat) {
    var r = card.getBoundingClientRect();
    var afara = r.bottom < 90 || r.top > innerHeight - 40, taiat = r.top < 70 || r.bottom > innerHeight;
    if (afara || (schimbat && taiat)) card.scrollIntoView({ block: 'center', behavior: 'instant' });
    card.classList.remove('aici');
    void card.offsetWidth;
    card.classList.add('aici');
    setTimeout(function () { card.classList.remove('aici'); }, 1800);
  }

  document.addEventListener('keydown', function (e) {
    if (!cur || e.key !== 'Tab') return;
    var f = focusabile(cur.el);
    if (!f.length) return;
    var prim = f[0], ultim = f[f.length - 1], aici = document.activeElement;
    if (!cur.el.contains(aici)) { e.preventDefault(); prim.focus(); }
    else if (e.shiftKey && aici === prim) { e.preventDefault(); ultim.focus(); }
    else if (!e.shiftKey && aici === ultim) { e.preventDefault(); prim.focus(); }
  });

  window.luciaFereastra = {
    deschide: function (el, fn, adresa, card) {
      if (cur) return;
      cur = { el: el, fn: fn, inapoi: card || document.activeElement, schimbat: false };
      // altfel, la închidere, browserul ar sări la locul din care a fost deschis primul model
      history.scrollRestoration = 'manual';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      if (!(history.state && history.state.lf)) history.pushState({ lf: 1 }, '', adresa || location.href);
      document.body.style.overflow = 'hidden';
      var x = el.querySelector('.lb-close, .lightbox-close');
      if (x) x.focus({ preventScroll: true });
    },
    // alt model în aceeași fereastră: Înapoi tot o închide, dintr-o singură apăsare
    schimba: function (inapoi, adresa) {
      if (!cur) return;
      cur.inapoi = inapoi;
      cur.schimbat = true;
      if (adresa) history.replaceState({ lf: 1 }, '', adresa);
    },
    inchide: function () { if (cur) history.back(); }
  };

  window.luciaTasta = function (el, eticheta) {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    if (eticheta) el.setAttribute('aria-label', eticheta);
    el.addEventListener('keydown', function (e) {
      if (e.target !== el || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      el.click();
    });
  };

  /* Poza din fereastră. Browserul ține pe ecran poza veche până sosește cea nouă, așa că pe telefon
     numele era deja al altei rochii, iar poza, tot a celei dinainte. Aici poza veche dispare imediat,
     apare varianta mică din catalog (de obicei deja descărcată), apoi cea mare, când e gata.
     luciaPoza(img, { mare, mica, latime, loc, gata })   latime = lățimea reală a pozei mari
     luciaPoza.opreste(img)      → renunță la ce se descarcă pentru img
     luciaPoza.apoi([adrese])    → le pregătește pe rând, până la următoarea schimbare */
  window.luciaPoza = (function () {
    var rand = null;

    function lasa(p) {
      if (!p) return;
      p.onload = p.onerror = null;
      if (!p.complete) p.src = '';
    }
    function opreste(img) {
      var c = img.luciaCerere;
      img.luciaCerere = null;
      if (c) { lasa(c.mare); lasa(c.mica); }
    }
    function oprestePregatirea() {
      if (rand) lasa(rand.p);
      rand = null;
    }

    function poza(img, o) {
      var rama = img.parentElement, c = { mare: new Image() };
      c.mare.fetchPriority = 'high';
      c.mare.src = o.mare; // întâi cererea nouă: dacă poza era deja pe drum, nu o ia de la capăt
      opreste(img);
      oprestePregatirea();
      img.luciaCerere = c;

      function arata(adresa, lat, inalt) {
        img.style.width = lat ? lat + 'px' : '';
        img.style.height = inalt ? inalt + 'px' : '';
        img.src = adresa;
        img.style.visibility = '';
        rama.classList.remove('se-incarca');
      }
      function gata() {
        if (img.luciaCerere !== c) return;
        lasa(c.mica);
        img.luciaCerere = null;
        arata(o.mare);
        if (o.gata) o.gata();
      }
      if (c.mare.complete && c.mare.naturalWidth) { gata(); return; }

      img.style.visibility = 'hidden';
      img.removeAttribute('src');
      rama.classList.add('se-incarca');

      if (o.mica) {
        c.mica = new Image();
        var mica = function () {
          if (img.luciaCerere !== c || !c.mica.naturalWidth) return;
          // la aceeași mărime la care va fi și poza mare, ca să nu sară
          var w = c.mica.naturalWidth, h = c.mica.naturalHeight, loc = o.loc || [rama.clientWidth, rama.clientHeight];
          var f = Math.min(Math.max(o.latime || w, w) / w, loc[0] / w, loc[1] / h);
          arata(o.mica, Math.round(w * f), Math.round(h * f));
        };
        c.mica.onload = mica;
        c.mica.src = o.mica;
        if (c.mica.complete) mica();
      }
      c.mare.onload = function () {
        if (c.mare.decode) c.mare.decode().then(gata, gata); else gata();
      };
      c.mare.onerror = function () { if (img.luciaCerere === c) rama.classList.remove('se-incarca'); };
    }

    poza.opreste = opreste;
    poza.apoi = function (adrese) {
      oprestePregatirea();
      if (navigator.connection && navigator.connection.saveData) return;
      var r = rand = {}, lista = adrese.filter(Boolean);
      (function urmatoarea() {
        if (r !== rand || !lista.length) return;
        r.p = new Image();
        r.p.fetchPriority = 'low';
        r.p.onload = r.p.onerror = urmatoarea;
        r.p.src = lista.shift();
      })();
    };
    // din poza unui card: adresa variantei mici și lățimea celei mari
    poza.dinCard = function (img) {
      var w = /(\d+)w\s*$/.exec(img.getAttribute('srcset') || '');
      return { mica: (img.complete && img.currentSrc) || img.src, latime: w ? +w[1] : 0 };
    };
    return poza;
  })();

  // luciaVecini(caseta, ['Modelul dinainte', 'Modelul următor'], mergi) → arata(dinainte, urmator)
  // fiecare vecin: { nume, poza, incadrare, tinta }; mergi(tinta) îl deschide în aceeași fereastră
  window.luciaVecini = function (caseta, etichete, mergi) {
    var b = ['dinainte', 'urmator'].map(function (fel, i) {
      var x = document.createElement('button');
      x.type = 'button';
      x.className = 'lb-alt lb-alt-' + fel;
      x.innerHTML = '<img alt=""><span><span class="lb-alt-fel"></span><span class="lb-alt-nume"></span></span>';
      x.querySelector('.lb-alt-fel').textContent = etichete[i];
      x.addEventListener('click', function () {
        if (!x.tinta) return;
        mergi(x.tinta);
        if (x.disabled) document.querySelector('.lb-close').focus({ preventScroll: true });
      });
      caseta.appendChild(x);
      return x;
    });
    return function () {
      Array.prototype.forEach.call(arguments, function (v, i) {
        var x = b[i], img = x.querySelector('img');
        x.tinta = v ? v.tinta : null;
        x.disabled = !v;
        x.classList.toggle('lb-hidden', !v);
        if (!v) return;
        x.querySelector('.lb-alt-nume').textContent = '„' + v.nume + '”';
        x.setAttribute('aria-label', etichete[i] + ': ' + v.nume);
        if (img.getAttribute('src') !== v.poza) {
          img.style.visibility = 'hidden'; // la fel: nu poza vecinului de dinainte
          img.onload = function () { img.style.visibility = ''; };
          img.src = v.poza;
        }
        img.style.objectPosition = v.incadrare || '50% 50%';
      });
    };
  };
})();
/* sfârșit main.js */
