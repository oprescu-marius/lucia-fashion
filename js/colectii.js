/* ============================================
   LUCIA FASHION: fereastra unei rochii
   Folosit de pages/colectii.html și de paginile pe ocazii.
   Filtrarea și „Încarcă mai multe” sunt în js/main.js.
   ============================================ */
(function () {
  'use strict';
  const cards = document.querySelectorAll('.product-card');
  const lb = document.getElementById('lightbox');
  const lbImgA = document.getElementById('lbImgA');
  const lbImgB = document.getElementById('lbImgB');
  const lbThumbs = document.getElementById('lbThumbs');
  const lbCat = document.getElementById('lbCat');
  const lbName = document.getElementById('lbName');
  const lbDesc = document.getElementById('lbDesc');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  const lbCounter = document.getElementById('lbCounter');
  const lbAi = document.getElementById('lbAi');
  const BASE = '../assets/rochii/';

  // ── CONTACT DIN ROCHIE ── numărul de WhatsApp se schimbă doar aici
  const WHATSAPP = '40728304151';
  const lbWa = document.getElementById('lbWa');
  const lbForm = document.getElementById('lbForm');
  // Categoria rochiei → opțiunea din câmpul „Subiect" (contact.html)
  const SUBIECT = { mireasa: 'Rochie de Mireasă', seara: 'Rochie de Seară', bluze: 'Bluze & Fuste', fuste: 'Bluze & Fuste' };

  // ── POZE CREATE CU AI ── numele cu _0, _01…_09 sunt pe model generat; restul sunt în lista de mai jos
  const AI = /_0\d?c?\.webp$/;
  const AI_LISTA = /^(r36_[1-4]c|r4_[12]|r23_1|r29_[1-3]|r56_1[01]|r67_[1-3]|r92_[1-3]|r116_[1-3])\.webp$/;

  const eAi = p => AI.test(p) || AI_LISTA.test(p);
  const poze = card => JSON.parse(card.dataset.photos);
  const codul = card => poze(card)[0].replace(/\.webp$/, '').split('_')[0]; // r118_1.webp → r118

  function setContact(card) {
    const cod = codul(card);
    const text = 'Bună ziua! Îmi place modelul „' + card.dataset.name + '” (' + cod + ') și aș vrea unul asemănător, pe măsura mea.\n'
      + 'https://luciafashion.ro/model/' + cod; // pagina aceasta dă poza modelului în WhatsApp
    lbWa.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text);
    lbForm.href = 'contact.html?subiect=' + encodeURIComponent(SUBIECT[card.dataset.category] || 'Altă solicitare')
      + '&rochie=' + encodeURIComponent(card.dataset.name) + '&cod=' + cod + '#contactForm';
  }

  let currentPhotos = [];
  let currentIndex = 0;
  let activeImg = lbImgA; // care din cele 2 e vizibilă acum

  function updateNav() {
    const p = currentPhotos[currentIndex];
    lbPrev.classList.toggle('lb-hidden', currentPhotos.length <= 1);
    lbNext.classList.toggle('lb-hidden', currentPhotos.length <= 1);
    lbCounter.textContent = currentPhotos.length > 1 ? (currentIndex + 1) + ' / ' + currentPhotos.length : '';
    lbAi.textContent = eAi(p) ? (/^Rochie/.test(lbCat.textContent) ? 'Rochia' : 'Piesa') + ' e reală, poza e prelucrată cu AI' : '';
    lbThumbs.querySelectorAll('.lb-thumb').forEach((t, i) => {
      t.classList.toggle('active', i === currentIndex);
      if (i === currentIndex) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
  }

  const luciaPoza = window.luciaPoza;

  // altă fotografie a aceleiași rochii: cea de acum rămâne, estompată, până e gata următoarea
  function goTo(index) {
    if (currentPhotos.length <= 1) return;
    currentIndex = (index + currentPhotos.length) % currentPhotos.length;
    const nextImg = activeImg === lbImgA ? lbImgB : lbImgA;
    nextImg.alt = lbName.textContent + ', fotografia ' + (currentIndex + 1);
    updateNav();
    luciaPoza(nextImg, {
      mare: BASE + currentPhotos[currentIndex],
      gata: () => {
        nextImg.classList.replace('lb-inactive', 'lb-active');
        activeImg.classList.replace('lb-active', 'lb-inactive');
        activeImg = nextImg;
        luciaPoza.apoi([BASE + currentPhotos[(currentIndex + 1) % currentPhotos.length]]);
      }
    });
  }

  function umple(card) {
    currentPhotos = poze(card);
    currentIndex = 0;
    lbCat.textContent = card.dataset.cat;
    lbName.textContent = '„' + card.dataset.name + '”';
    lbDesc.textContent = card.dataset.desc;
    setContact(card);

    // miniaturile rochiei dinainte nu se mai descarcă
    lbThumbs.querySelectorAll('img').forEach(i => i.removeAttribute('src'));
    lbThumbs.textContent = '';
    if (currentPhotos.length > 1) currentPhotos.forEach((p, i) => {
      const b = document.createElement('button');
      const img = document.createElement('img');
      b.type = 'button';
      b.className = 'lb-thumb';
      b.setAttribute('aria-label', 'Fotografia ' + (i + 1));
      img.alt = '';
      b.appendChild(img);
      b.addEventListener('click', () => goTo(i));
      lbThumbs.appendChild(b);
    });

    lbAi.hidden = !currentPhotos.some(eAi); // loc rezervat doar când piesa are și poze cu AI
    updateNav();
    lb.setAttribute('aria-label', card.dataset.name);
    const urmatoarele = vecini(card);

    // poza cealaltă, dacă era pe drum, nu mai contează
    const alta = activeImg === lbImgA ? lbImgB : lbImgA;
    luciaPoza.opreste(alta);
    alta.removeAttribute('src');
    alta.alt = '';
    activeImg.alt = card.dataset.name;
    const c = luciaPoza.dinCard(card.querySelector('.product-img img'));
    const aMea = currentPhotos;
    const prima = lbThumbs.querySelector('img');
    if (prima) prima.src = c.mica; // e deja descărcată
    luciaPoza(activeImg, {
      mare: BASE + aMea[0],
      mica: c.mica,
      latime: c.latime,
      // restul pozelor vin abia după cea la care te uiți
      gata: () => {
        const seVad = lbThumbs.offsetParent !== null;
        if (seVad) lbThumbs.querySelectorAll('img').forEach((img, i) => { if (i) { img.fetchPriority = 'low'; img.src = BASE + aMea[i]; } });
        luciaPoza.apoi([!seVad && aMea[1] && BASE + aMea[1]].concat(urmatoarele));
      }
    });
  }
  const adresa = card => location.pathname + '?produs=' + codul(card);

  let ultimul = null; // modelul la care ai ajuns din fereastră

  function openLightbox(card) {
    lb.classList.add('open');
    umple(card);
    window.luciaFereastra.deschide(lb, () => {
      lb.classList.remove('open', 'zoomed');
      // catalogul ajunge și el la ultimul model văzut, ca să continui de acolo
      if (ultimul && window.luciaRevealCard) window.luciaRevealCard(ultimul);
      ultimul = null;
    }, adresa(card), card.querySelector('.product-name button'));
  }

  // ── ALT MODEL ── butoanele de lângă nume, în ordinea și în filtrul din catalog
  const arataVecini = window.luciaVecini(lb.querySelector('.lb-info'), ['Modelul dinainte', 'Modelul următor'], altModel);
  function vecini(card) {
    const lista = window.luciaModele ? window.luciaModele() : Array.from(cards);
    const i = lista.indexOf(card);
    const date = c => {
      if (!c) return null;
      const img = c.querySelector('.product-img img');
      return { nume: c.dataset.name, poza: img.currentSrc || img.src, incadrare: img.style.objectPosition || '50% 0', tinta: c };
    };
    arataVecini(date(i > 0 ? lista[i - 1] : null), date(i > -1 ? lista[i + 1] : null));
    // de pregătit pentru pasul următor: poza mică a celui de peste unul, apoi poza mare a următorului
    if (i < 0) return [];
    const peste = date(lista[i + 2]);
    return [peste && peste.poza, lista[i + 1] && BASE + poze(lista[i + 1])[0]];
  }
  function altModel(card) {
    lb.classList.remove('zoomed');
    umple(card);
    ultimul = card;
    window.luciaFereastra.schimba(card.querySelector('.product-name button'), adresa(card));
  }
  const closeLb = () => window.luciaFereastra.inchide();

  cards.forEach(card => {
    card.addEventListener('click', () => openLightbox(card));
    // Numele devine buton, ca rochia să se deschidă și din tastatură
    const nume = card.querySelector('.product-name');
    if (nume && !nume.querySelector('button')) {
      const b = document.createElement('button');
      b.type = 'button';
      while (nume.firstChild) b.appendChild(nume.firstChild);
      nume.appendChild(b);
    }
  });

  lbPrev.addEventListener('click', () => goTo(currentIndex - 1));
  lbNext.addEventListener('click', () => goTo(currentIndex + 1));
  document.getElementById('lbClose').addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });

  // Zoom: click pe imagine o mărește, click din nou o readuce
  document.getElementById('lbImgWrap').addEventListener('click', () => lb.classList.toggle('zoomed'));

  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') {
      // Primul Esc iese din zoom, al doilea închide fereastra
      if (lb.classList.contains('zoomed')) lb.classList.remove('zoomed');
      else closeLb();
    }
    if (e.key === 'ArrowRight') goTo(currentIndex + 1);
    if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
  });

  let touchStartX = 0;
  lb.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goTo(diff > 0 ? currentIndex + 1 : currentIndex - 1);
  });

  // ── LINK DIRECT: colectii.html?produs=r118 → deschide rochia ──
  function dinAdresa() {
    const want = new URLSearchParams(location.search).get('produs');
    return want ? Array.from(cards).find(card => codul(card) === want) : null;
  }
  const target = dinAdresa();
  if (target) {
    // întâi catalogul în istoric, apoi rochia: Înapoi închide rochia și rămâi în catalog
    if (!(history.state && history.state.lf)) history.replaceState(null, '', location.pathname);
    if (typeof window.luciaRevealCard === 'function') window.luciaRevealCard(target);
    target.scrollIntoView({ block: 'center', behavior: 'instant' });
    setTimeout(() => openLightbox(target), 350);
  }
  // butonul Înainte redeschide rochia
  window.addEventListener('popstate', () => {
    if (lb.classList.contains('open') || !(history.state && history.state.lf)) return;
    const card = dinAdresa();
    if (card) openLightbox(card);
  });
})();
