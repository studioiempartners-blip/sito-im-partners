/* I&M Partners · comportamenti del modello editoriale */
(function () {
  var doc = document, root = doc.documentElement;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || doc).querySelectorAll(s)); };

  /* intestazione: sfondo quando si scorre */
  var head = $('.tp-h');
  function hs() { if (head) head.classList.toggle('scrolled', scrollY > 40); }
  addEventListener('scroll', hs, { passive: true }); hs();

  /* caricamento: contatore fino a 100, poi compare "Entra" */
  var load = $('.tp-load');
  if (load && root.classList.contains('v-on')) {
    var cnt = $('#tp-count'), bar = $('#tp-bar'), t0 = performance.now(), dur = still ? 1 : 1700;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = Math.round(e * 100);
      cnt.textContent = v; bar.style.width = v + '%';
      if (k < 1) requestAnimationFrame(step); else load.classList.add('ready');
    })(t0);
  }

  /* aree a ventaglio: lo scroll o il tocco su una foto sceglie l'area */
  var ar = $('#aree');
  if (ar) {
    var hs2 = $$('.pr-h', ar), fan = $('#fan', ar), fc = $$('.fan-c', ar), ds = $$('.pr-d', ar), n = $('#pr-n'), cur = -1;
    var set = function (i) {
      if (i === cur) return;
      hs2.forEach(function (x, k) { x.classList.toggle('on', k === i); x.classList.toggle('up', k < i); });
      ds.forEach(function (x, k) { x.classList.toggle('on', k === i); });
      fc.forEach(function (x, k) { x.classList.toggle('on', k === i); x.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      n.textContent = ('0' + (i + 1)).slice(-2); cur = i;
    };
    var lock = 0;
    var area = function () {
      if (performance.now() < lock) return;           // durante lo scorrimento dopo un tocco resta l'area scelta
      var r = ar.getBoundingClientRect(), h = innerHeight;
      set(Math.max(0, Math.min(hs2.length - 1, Math.floor((-r.top + h * 0.35) / h))));
    };
    addEventListener('scroll', area, { passive: true }); area();
    /* il ventaglio si apre quando la sezione entra in vista */
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) fan.classList.add('open'); }); }, { threshold: 0.25 }).observe(fan);
    else fan.classList.add('open');
    fc.forEach(function (c) {
      c.addEventListener('click', function () {
        var i = +c.dataset.i, top = ar.getBoundingClientRect().top + scrollY + i * innerHeight + 2;
        set(i); lock = performance.now() + (still ? 50 : 1100);
        scrollTo({ top: top, behavior: still ? 'auto' : 'smooth' });
      });
    });
  }

  /* cosa seguiamo: carosello curvo, da trascinare */
  var view = $('#mt-v'), ring = $('#mt-r');
  if (view && ring) {
    var cards = $$('.mt-c', ring), N = cards.length, rot = 0, vel = 0, drag = false, lx = 0, step = 360 / N, R = 0, last = performance.now();
    var size = function () {
      var w = cards[0].offsetWidth;
      R = (w + 14) * N / (2 * Math.PI) * 0.92;
      ring.style.transform = 'translateZ(' + (R * 1.02).toFixed(0) + 'px)';
    };
    var draw = function () {
      var best = null, bd = 999;
      cards.forEach(function (c, i) {
        var a = ((i * step + rot) % 360 + 540) % 360 - 180;
        c.style.transform = 'translate(-50%,-50%) rotateY(' + a.toFixed(2) + 'deg) translateZ(' + (-R).toFixed(0) + 'px)';
        c.style.opacity = Math.abs(a) > 78 ? 0 : 1;
        c.style.visibility = Math.abs(a) > 82 ? 'hidden' : 'visible';
        if (Math.abs(a) < bd) { bd = Math.abs(a); best = c; }
      });
      cards.forEach(function (c) { c.classList.toggle('mid', c === best); });
    };
    var loop = function (now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!drag) { rot += vel * dt * 60; vel *= Math.pow(0.92, dt * 60); if (!still && Math.abs(vel) < 0.02) rot += dt * 3; }
      draw(); requestAnimationFrame(loop);
    };
    var sx = 0, sy = 0;
    view.addEventListener('pointerdown', function (e) { drag = true; lx = sx = e.clientX; sy = e.clientY; vel = 0; view.classList.add('drag'); view.setPointerCapture(e.pointerId); });
    view.addEventListener('pointermove', function (e) {
      var r = view.getBoundingClientRect(), d = $('#mt-drag');
      d.style.left = (e.clientX - r.left) + 'px'; d.style.top = (e.clientY - r.top) + 'px'; d.style.margin = '-31px 0 0 -31px';
      if (!drag) return;
      var dx = e.clientX - lx; lx = e.clientX; rot -= dx * 0.12; vel = -dx * 0.12;
    });
    var up = function (e) {
      drag = false; view.classList.remove('drag');
      if (e && e.type === 'pointerup' && Math.hypot(e.clientX - sx, e.clientY - sy) < 7) {
        var hit = doc.elementsFromPoint(e.clientX, e.clientY).filter(function (x) { return x.classList && x.classList.contains('mt-c'); })[0];
        if (hit) openSheet('lavoro', hit.dataset.k, hit);
      }
    };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    view.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') vel = -1.6; if (e.key === 'ArrowRight') vel = 1.6;
      if (e.key === 'Enter' || e.key === ' ') { var m = $('.mt-c.mid', ring); if (m) { e.preventDefault(); openSheet('lavoro', m.dataset.k, m); } }
    });
    addEventListener('resize', size); size(); draw(); requestAnimationFrame(loop);
  }

  /* come lavoriamo: la fase attiva segue lo scroll */
  var hr = $('#metodo'), items = $$('.hr-i');
  if (hr && items.length) {
    var fase = function () {
      var r = hr.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
      var k = Math.max(0, Math.min(0.999, -r.top / span));
      var i = innerWidth < 900 ? -1 : Math.floor(k * items.length);
      if (i < 0) {   // telefono: la fase al centro dello schermo
        var c = innerHeight / 2; items.forEach(function (x, j) { var b = x.getBoundingClientRect(); if (b.top < c && b.bottom > c - 60) i = j; });
        if (i < 0) return;
      }
      items.forEach(function (x, j) { x.classList.toggle('on', j === i); });
    };
    addEventListener('scroll', fase, { passive: true }); fase();
    items.forEach(function (x, j) {
      var t = $('.hr-t', x);
      var pick = function () { items.forEach(function (y, k) { y.classList.toggle('on', k === j); }); };
      t.addEventListener('click', pick);
      t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
  }

  /* scadenze: dalle prossime scadenze del calendario a un carosello */
  var ms = $('#mini-scad'), box = $('#sc-slides');
  if (ms && box) {
    var sl = [], at = 0;
    var build = function () {
      var lis = $$('li', ms);
      if (!lis.length) return false;
      box.textContent = '';
      sl = lis.map(function (li, i) {
        var d = $('.d', li), day = d ? d.firstChild.textContent : '', sm = d && $('small', d) ? $('small', d).textContent : '';
        var s = doc.createElement('div'); s.className = 'sc-s' + (i === 0 ? ' on' : '');
        var q = doc.createElement('p'); q.className = 'sc-q'; q.textContent = ($('h3', li) || {}).textContent || ''; s.appendChild(q);
        var m = doc.createElement('p'); m.className = 'sc-m'; m.textContent = ($('p', li) || {}).textContent || ''; s.appendChild(m);
        var dd = doc.createElement('div'); dd.className = 'sc-d';
        var b = doc.createElement('b'); b.textContent = day; dd.appendChild(b);
        var sp = doc.createElement('span'); var parts = sm.split(' · ');
        sp.appendChild(doc.createTextNode(parts[0] || '')); var sm2 = doc.createElement('small'); sm2.textContent = parts[1] || ''; sp.appendChild(sm2);
        dd.appendChild(sp); s.appendChild(dd); box.appendChild(s); return s;
      });
      return true;
    };
    var go = function (d) { if (!sl.length) return; sl[at].classList.remove('on'); at = (at + d + sl.length) % sl.length; sl[at].classList.add('on'); };
    if (!build()) new MutationObserver(function (m, o) { if (build()) o.disconnect(); }).observe(ms, { childList: true });
    $('#sc-prev').addEventListener('click', function () { go(-1); });
    $('#sc-next').addEventListener('click', function () { go(1); });
  }

  /* domande: una aperta alla volta */
  $$('.fq-r details').forEach(function (d, i, all) {
    d.addEventListener('toggle', function () { if (d.open) all.forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* modulo su foglio: due passi */
  var f = $('#modulo.ct-card');
  if (f) {
    var ps = $$('.ct-p', f), bars = $$('.ct-prog i', f), sn = $('#ct-sn');
    var show = function (n) {
      ps.forEach(function (p) { var on = p.dataset.p === String(n); p.hidden = !on; p.classList.toggle('on', on); });
      bars.forEach(function (b, k) { b.classList.toggle('on', k < n); });
      sn.textContent = 'Passo ' + n + ' di 2';
      var first = $('.ct-p[data-p="' + n + '"] input, .ct-p[data-p="' + n + '"] select', f); if (first) try { first.focus({ preventScroll: true }); } catch (x) {}
    };
    $$('[data-go]', f).forEach(function (b) {
      if (b.type === 'submit') return;
      b.addEventListener('click', function () {
        var n = +b.dataset.go;
        if (n === 2) { var bad = $$('.ct-p[data-p="1"] input', f).filter(function (i) { return !i.checkValidity(); })[0]; if (bad) { bad.reportValidity(); return; } }
        show(n);
      });
    });
  }

  /* ===== schede di anteprima: aree, lavori, professionisti ===== */
  var sheet = $('#tp-sheet'), inner = $('#tp-sh-in'), opener = null, DATA = null;
  try { DATA = JSON.parse(($('#tp-data') || {}).textContent || 'null'); } catch (x) {}
  var css = $('link[rel=stylesheet][href*="assets/style.css"]'), BASE = css ? css.getAttribute('href').split('assets/')[0] : '/';
  var rel = BASE.charAt(0) !== '/';
  var url = function (u) {
    if (!u || u.charAt(0) === '#') return u;
    var p = u.replace(/^\//, ''), h = '';
    if (p.indexOf('#') >= 0) { h = p.slice(p.indexOf('#')); p = p.slice(0, p.indexOf('#')); }
    if (rel && (p === '' || p.slice(-1) === '/')) p += 'index.html';
    return BASE + p + h;
  };
  var pic = function (f) { return BASE + 'assets/img/' + f + '-l.webp'; };
  var esc = function (x) { return String(x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ARR = ' <i aria-hidden="true">&#8594;</i>';
  function openSheet(kind, k, from) {
    if (!sheet || !DATA) return false;
    var h = '';
    if (kind === 'area') {
      var a = DATA.aree[+k];
      h = '<p class="tp-sh-k"><span class="dot"></span>Area di attività · ' + ('0' + (+k + 1)).slice(-2) + ' / 05</p>' +
        '<h2 id="tp-sh-t">' + esc(a.t) + '</h2>' +
        '<figure class="tp-sh-ph"><img src="' + pic(a.f) + '" alt=""></figure>' +
        '<p class="tp-sh-q">' + esc(a.q) + '</p>' +
        '<ul class="tp-sh-l">' + a.c.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' +
        '<dl class="tp-sh-m"><div><dt>Per chi</dt><dd>' + esc(a.chi) + '</dd></div><div><dt>Riferimenti</dt><dd>' + esc(a.r) + '</dd></div></dl>' +
        '<p class="tp-sh-go"><a class="tp-link" href="' + url(a.u) + '">Apri la pagina dell’area' + ARR + '</a><a class="tp-link" href="#contatti" data-close>Richiedi un incontro' + ARR + '</a></p>';
    } else if (kind === 'lavoro') {
      var l = DATA.lavori[+k];
      h = '<p class="tp-sh-k"><span class="dot"></span>Cosa seguiamo</p>' +
        '<h2 id="tp-sh-t">' + esc(l.t) + '</h2>' +
        '<figure class="tp-sh-ph"><img src="' + pic(l.f) + '" alt=""></figure>' +
        '<p class="tp-sh-q">' + esc(l.d) + '</p>' +
        '<dl class="tp-sh-m"><div><dt>In breve</dt><dd>' + esc(l.s) + '</dd></div>' + (l.a ? '<div><dt>Area</dt><dd>' + esc(l.a) + '</dd></div>' : '') + '</dl>' +
        '<p class="tp-sh-go">' + (l.a ? '<a class="tp-link" href="' + url(l.u) + '">Apri l’area' + ARR + '</a>' : '') + '<a class="tp-link" href="#contatti" data-close>Richiedi un incontro' + ARR + '</a></p>';
    } else if (kind === 'prof') {
      var p = DATA.prof[k];
      h = '<p class="tp-sh-k"><span class="dot"></span>Professionisti</p><p class="tp-sh-big" aria-hidden="true">' + esc(p.i) + '</p>' +
        '<h2 id="tp-sh-t">' + esc(p.t) + '</h2>' +
        '<dl class="tp-sh-m"><div><dt>Albo</dt><dd>ODCEC Napoli Nord, sezione A, n. ' + esc(p.n) + '</dd></div><div><dt>Formazione</dt><dd>Laurea con lode in Economia, Università «Luigi Vanvitelli»</dd></div>' +
        '<div><dt>Registri</dt><dd>Gestori della crisi da sovraindebitamento</dd></div><div><dt>Aree</dt><dd>Tutte e cinque le aree dello studio</dd></div></dl>' +
        '<p class="tp-sh-go"><a class="tp-link" href="' + url('/professionisti/#' + k) + '">Profilo completo' + ARR + '</a><a class="tp-link" href="#contatti" data-close>Richiedi un incontro' + ARR + '</a></p>';
    }
    inner.innerHTML = h; opener = from || null;
    sheet.hidden = false; root.classList.add('sheet-open');
    try { $('.tp-sh-x', sheet).focus({ preventScroll: true }); } catch (x) {}
    return true;
  }
  function closeSheet() {
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true; root.classList.remove('sheet-open');
    if (opener && opener.focus) try { opener.focus({ preventScroll: true }); } catch (x) {}
  }
  if (sheet) {
    sheet.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSheet(); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  }
  $$('[data-open]').forEach(function (el) {
    if (el.classList.contains('mt-c')) return;          // il carosello distingue clic e trascinamento
    el.addEventListener('click', function (e) { if (openSheet(el.dataset.open, el.dataset.k, el)) e.preventDefault(); });
  });

  /* ===== menu: l'anteprima fotografica segue la voce ===== */
  var ov = $('.tp-ov');
  if (ov) {
    var links = $$('.tp-ov-nav a', ov), pics = $$('.ovp', ov), cap = $('#tp-ov-cap', ov);
    var hl = function (a) {
      links.forEach(function (x) { x.classList.toggle('on', x === a); });
      pics.forEach(function (im) { im.classList.toggle('on', im.dataset.k === a.dataset.ph); });
      if (cap) cap.textContent = ($('small', a) || {}).textContent || '';
    };
    links.forEach(function (a) { a.addEventListener('mouseenter', function () { hl(a); }); a.addEventListener('focus', function () { hl(a); }); });
    if (links[0]) hl(links[0]);
  }
})();
