/* ============================================
   LUCIA FASHION: acordul pentru Google Analytics
   Nimic de la Google Analytics nu se încarcă înainte de „Accept”.
   Alegerea se ține minte 12 luni în browserul vizitatorului și se poate
   schimba oricând din subsol, la „Setări cookie-uri”.
   ============================================ */
(function () {
  'use strict';
  var GA = 'G-372D4N3V0E', CHEIE = 'lf-acord', VERSIUNE = 1, AN = 365 * 24 * 3600 * 1000;
  var pagini = (document.currentScript && document.currentScript.getAttribute('data-pagini')) || '';

  function citeste() {
    try {
      var a = JSON.parse(localStorage.getItem(CHEIE) || 'null');
      return a && a.v === VERSIUNE && Date.now() - Date.parse(a.la) < AN ? a : null;
    } catch (e) { return null; }
  }
  function scrie(alegere) {
    var a = { v: VERSIUNE, alegere: alegere, la: new Date().toISOString() };
    try { localStorage.setItem(CHEIE, JSON.stringify(a)); } catch (e) { /* fără stocare: întrebăm din nou data viitoare */ }
    return a;
  }

  function porneste(acord) {
    window['ga-disable-' + GA] = false;
    if (!window.gtag) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', GA);
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
      document.head.appendChild(s);
    }
    // urma acordului: momentul și versiunea textului, fără date personale
    if (acord.nou) window.gtag('event', 'acord_cookie', { acord_la: acord.la, acord_versiune: acord.v });
    document.dispatchEvent(new CustomEvent('lf-acord', { detail: 'da' }));
  }
  function opreste() {
    window['ga-disable-' + GA] = true;
    document.cookie.split(';').forEach(function (c) {
      var nume = c.split('=')[0].trim();
      if (nume.indexOf('_ga') !== 0) return;
      ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
        document.cookie = nume + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  // cât timp banda e pe ecran, subsolul primește loc sub ultimul rând
  function loc() {
    var b = document.querySelector('.lf-acord'), s = document.querySelector('.lf-subsol');
    if (s) s.style.paddingBottom = b ? b.offsetHeight + 'px' : '';
  }
  window.addEventListener('resize', loc);

  function banda() {
    if (document.querySelector('.lf-acord')) return;
    var b = document.createElement('section');
    b.className = 'lf-acord';
    b.setAttribute('aria-label', 'Acord pentru cookie-uri');
    b.innerHTML = '<div class="lf-acord-in"><p>Ne lași să numărăm vizitele cu Google Analytics? Folosește cookie-uri. ' +
      '<a href="' + pagini + 'confidentialitate.html">Detalii</a></p>' +
      '<button type="button" data-a="nu">Refuz</button><button type="button" data-a="da">Accept</button></div>';
    b.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a');
      if (!a) return;
      var acord = scrie(a);
      acord.nou = true;
      b.remove();
      loc();
      if (a === 'da') porneste(acord); else opreste();
    });
    document.body.appendChild(b);
    loc();
  }

  window.luciaAcord = function () { var a = citeste(); return a ? a.alegere : null; };

  function start() {
    var a = citeste();
    if (!a) banda();
    else if (a.alegere === 'da') porneste(a);
    document.querySelectorAll('[data-setari-cookie]').forEach(function (el) { el.addEventListener('click', banda); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
