/* Barra de abas flutuante, como no iOS 26: encolhe para uma bolinha com a aba atual ao rolar para baixo e volta
   inteira ao rolar para cima, ao chegar no topo, ao trocar de aba ou ao tocar nela. */
(function () {
  var bar = document.querySelector('#tabbar');
  if (!bar) return;
  var last = 0, min = false, trava = 0;
  function poe(v) { if (v === min) return; min = v; bar.classList.toggle('min', v); }
  function topo(e) {
    var t = e && e.target;
    if (t && t.nodeType === 1 && t !== document.documentElement && t !== document.body) return t.scrollTop;
    return window.scrollY || document.documentElement.scrollTop || 0;
  }
  addEventListener('scroll', ()=>document.body.classList.toggle('scrolled', scrollY > 4), {passive:true});
  document.addEventListener('scroll', function (e) {
    var t = e && e.target;
    if (t && t.nodeType === 1 && t.closest && t.closest('[role="dialog"], .sheet, .sheet-bg, .cook, .modal')) return;   // folhas por cima não mexem na barra
    var y = topo(e);
    if (Date.now() < trava || bar.hidden) { last = y; return; }
    if (y < 30) poe(false);
    else if (y - last > 6) poe(true);
    else if (last - y > 6) poe(false);
    last = y;
  }, { capture: true, passive: true });
  // tocar na bolinha só abre a barra (não troca de aba)
  bar.addEventListener('click', function (e) {
    if (!min) return;
    e.preventDefault(); e.stopPropagation(); poe(false); trava = Date.now() + 450;
  }, true);
  window.addEventListener('hashchange', function () { poe(false); last = 0; trava = Date.now() + 450; });
})();

/* Vidro da barra de abas (09/11/2026): uma gota de vidro fica sob a aba escolhida (que também fica na cor do app);
   ao trocar de aba ela escorrega até a nova. Com o dedo na barra, a gota cresce, segue o dedo e acende a aba de baixo;
   ao soltar, encaixa nela. Arrastar até outra aba e soltar troca de aba, como no iOS 26. */
(function () {
  var bar = document.querySelector('#tabbar'), SEL = 'a', CUR = '[aria-current="page"]';
  if (!bar) return;
  var gota = null, toque = null, ignoraAte = 0, ultX = null;
  var reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function abas() { return [].filter.call(bar.querySelectorAll(SEL), function (a) { return a.offsetWidth > 0; }); }
  function garante() {
    if (!gota || gota.parentNode !== bar) {
      gota = document.createElement('i'); gota.className = 'tb-gota'; gota.setAttribute('aria-hidden', 'true'); bar.appendChild(gota);
      if (ultX != null) { gota.style.transition = 'none'; gota.style.transform = 'translateX(' + ultX + 'px)'; }
    }
    return gota;
  }
  function sob(x) {
    var m = null, d = 1e9;
    abas().forEach(function (a) { var r = a.getBoundingClientRect(), c = Math.abs(x - (r.left + r.width / 2)); if (c < d) { d = c; m = a; } });
    return m;
  }
  function mede(a, x, lente) {
    var rb = bar.getBoundingClientRect(), ra = a.getBoundingClientRect(), w = ra.width;
    var cx = lente ? Math.max(rb.left + 4 + w / 2, Math.min(rb.right - 4 - w / 2, x)) : ra.left + w / 2;
    gota.style.width = w + 'px'; gota.style.height = ra.height + 'px'; gota.style.top = (ra.top - rb.top) + 'px';
    ultX = cx - rb.left - w / 2;
    gota.style.transform = 'translateX(' + ultX + 'px)' + (lente ? ' scale(1.16, 1.1)' : '');
  }
  // gota parada sob a aba escolhida
  var pend = 0;
  function pousa(anima) {
    if (toque || bar.hidden || bar.classList.contains('min')) return;
    var a = bar.querySelector(SEL + CUR); garante();
    if (!a || !a.offsetWidth) { gota.classList.remove('pousa'); return; }
    if (!anima || reduz) gota.style.transition = 'none';
    mede(a, 0, false); gota.classList.add('pousa');
    if (!anima || reduz) { void gota.offsetWidth; gota.style.transition = ''; }
  }
  function agenda(anima) { cancelAnimationFrame(pend); pend = requestAnimationFrame(function () { pousa(anima); }); }
  new MutationObserver(function (ms) {
    if (ms.every(function (m) { return m.target === gota; })) return;
    agenda(true);
  }).observe(bar, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-current', 'class', 'hidden'] });
  bar.addEventListener('transitionend', function (e) { if (e.target === bar) agenda(false); });   // depois de encolher/abrir
  window.addEventListener('resize', function () { agenda(false); });
  window.addEventListener('pageshow', function () { agenda(false); });
  agenda(false);
  // dedo na barra: a gota vira lente e segue o dedo
  function poe(x, lente) {
    var a = sob(x); if (!a) return null;
    mede(a, x, lente);
    abas().forEach(function (b) { b.classList.toggle('tb-sob', lente && b === a); });
    return a;
  }
  bar.addEventListener('pointerdown', function (e) {
    if (bar.classList.contains('min') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    garante();
    toque = { x0: e.clientX, mexeu: false };
    gota.classList.add('on'); poe(e.clientX, true);
  });
  bar.addEventListener('pointermove', function (e) {
    if (!toque) return;
    if (Math.abs(e.clientX - toque.x0) > 8) toque.mexeu = true;
    gota.style.transition = 'opacity .22s, background .22s, box-shadow .22s'; poe(e.clientX, true);
  });
  function fim(e, cancela) {
    if (!toque) return;
    var t = toque; toque = null;
    gota.style.transition = '';
    var a = cancela ? null : sob(e.clientX);
    gota.classList.remove('on');
    abas().forEach(function (b) { b.classList.remove('tb-sob'); });
    if (a && !a.matches(CUR)) { mede(a, 0, false); if (t.mexeu) { ignoraAte = Date.now() + 350; a.click(); } }   // um toque simples segue pelo clique normal
    else agenda(true);
  }
  bar.addEventListener('dragstart', function (e) { e.preventDefault(); });   // links não viram arrasto do navegador
  bar.addEventListener('pointerup', function (e) { fim(e, false); });
  bar.addEventListener('pointercancel', function (e) { fim(e, true); });
  // depois de arrastar, o toque de verdade (no ponto onde começou) não conta
  bar.addEventListener('click', function (e) { if (e.isTrusted && Date.now() < ignoraAte) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
})();
