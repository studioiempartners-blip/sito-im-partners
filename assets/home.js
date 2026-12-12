/* I&M Partners · home: servizi 01/05 legati allo scroll, incarichi, modulo, menù attivo.
   Funziona anche senza 3D. */
(function () {
  var doc = document;
  var NOMI = ['Fiscale', 'Societario', 'Contabilità', 'Internazionalizzazione', 'Crisi d’impresa'];

  /* servizi: quale area è al centro dello schermo */
  var sv = doc.getElementById('servizi');
  var ps = [].slice.call(doc.querySelectorAll('.sv-p'));
  var st = [].slice.call(doc.querySelectorAll('.sv-st li'));
  var num = doc.getElementById('sv-n'), nx = doc.getElementById('sv-nx'), cur = -1;
  function area() {
    if (!sv) return;
    var r = sv.getBoundingClientRect(), h = innerHeight;
    var i = Math.max(0, Math.min(4, Math.floor((-r.top + h * 0.5) / h)));
    if (i === cur) return;
    cur = i;
    ps.forEach(function (p, k) { p.classList.toggle('on', k === i); p.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
    st.forEach(function (s, k) { s.classList.toggle('on', k === i); s.classList.toggle('done', k < i); });
    num.textContent = ('0' + (i + 1)).slice(-2);
    nx.textContent = i < 4 ? NOMI[i + 1] : 'Tre modi di lavorare con noi';
  }

  /* menù: voce attiva con il puntino, come nel video */
  var links = [].slice.call(doc.querySelectorAll('.nav a[data-sec]'));
  function menu() {
    var on = null;
    links.forEach(function (a) {
      var s = doc.getElementById(a.dataset.sec);
      if (!s) return;
      var r = s.getBoundingClientRect();
      if (r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5) on = a;
    });
    links.forEach(function (a) { a.classList.toggle('on', a === on); });
  }
  function onScroll() { area(); menu(); }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* incarichi: scegli un modo di lavorare */
  var rows = [].slice.call(doc.querySelectorAll('.pl-r'));
  var dets = [].slice.call(doc.querySelectorAll('.pl-d'));
  function piano(k) {
    rows.forEach(function (r) { var on = r.dataset.k === k; r.classList.toggle('on', on); r.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    dets.forEach(function (d) { var on = d.dataset.k === k; d.classList.toggle('on', on); d.hidden = !on; });
    var r = rows.filter(function (x) { return x.dataset.k === k; })[0];
    doc.dispatchEvent(new CustomEvent('imp:piano', { detail: { k: k, n: r ? r.querySelector('.pl-n').firstChild.textContent : '', v: r ? r.querySelector('.pl-v').textContent : '' } }));
  }
  rows.forEach(function (r) { r.addEventListener('click', function () { piano(r.dataset.k); }); });
  [].forEach.call(doc.querySelectorAll('[data-piano]'), function (a) {
    a.addEventListener('click', function () { var f = doc.getElementById('f-inc'); if (f) f.value = a.dataset.piano; });
  });

  /* modulo: scelte a pillola che riempiono i campi nascosti */
  [].forEach.call(doc.querySelectorAll('.picks'), function (g) {
    var out = doc.getElementById(g.dataset.out), one = g.hasAttribute('data-one');
    var bs = [].slice.call(g.querySelectorAll('.pick'));
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        if (one) bs.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        out.value = bs.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; }).map(function (x) { return x.textContent; }).join(', ');
      });
    });
  });
})();
