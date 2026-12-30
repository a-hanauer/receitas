'use strict';
/* Ligação entre o app web e o iPhone. Só existe na versão da App Store: o app.js usa window.NATIVO
   quando ele está presente. Os scripts do app só carregam depois que os dados salvos foram lidos. */
(function(){
  const CHAVE = 'fornada:v1';
  const chama = (metodo, dados) => window.Capacitor.nativePromise('Receitas', metodo, dados || {});
  const base64 = blob => new Promise((ok, erro)=>{ const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = () => erro(r.error); r.readAsDataURL(blob) });

  /* O localStorage continua sendo a cópia de trabalho. O arquivo é a cópia segura: o iPhone pode
     apagar o localStorage quando falta espaço, mas não apaga o arquivo. */
  let pendente = null, relogio = 0;
  function grava(){
    clearTimeout(relogio); relogio = 0;
    if(pendente==null) return Promise.resolve();
    const json = pendente; pendente = null;
    return chama('salvarEstado', {json}).catch(()=>{ if(pendente==null) pendente = json });
  }
  document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='hidden') grava() });

  /* Alarmes: a cada gravação, compara os timers do app com os marcados no iPhone. */
  let marcados = {}, avisou = false;
  function nomeAlarme(T){
    let receita = '';
    try{ const c = REC(T.cake); if(c) receita = title(c) }catch(e){}
    return receita ? `${T.label}: ${receita}` : T.label;
  }
  function sincroniza(timers){
    for(const [k, fim] of Object.entries(marcados)){
      const T = timers[k];
      if(!T || T.paused || (T.end!==fim && !(T.end > Date.now()))){ delete marcados[k]; chama('cancelarAlarme', {chave:k}).catch(()=>{}) }
    }
    for(const [k, T] of Object.entries(timers)){
      if(T.paused || T.end <= Date.now() || marcados[k]===T.end) continue;
      const fim = marcados[k] = T.end;
      chama('marcarAlarme', {chave:k, fim, titulo:nomeAlarme(T)}).then(r=>{
        NATIVO.alarme = r.tipo;
        if(r.tipo==='negado'){ delete marcados[k]; if(!avisou){ avisou = true; toast('O alarme só toca com o app aberto. Para tocar sempre, permita alarmes em Ajustes.', null, 7000) } }
      }).catch(()=>{ if(marcados[k]===fim) delete marcados[k] });
    }
    try{ localStorage.setItem('receitas:alarmes', JSON.stringify(marcados)) }catch(e){}
  }

  const NATIVO = window.NATIVO = {
    alarme: 'pendente',  // sistema (AlarmKit), aviso (notificação), negado ou pendente
    salvar(db){
      pendente = JSON.stringify(db);
      if(!relogio) relogio = setTimeout(grava, 300);
      sincroniza(db.timers || {});
    },
    parar(chave){ delete marcados[chave]; chama('cancelarAlarme', {chave}).catch(()=>{}) },
    testar(){ return chama('marcarAlarme', {chave:'teste', fim:Date.now() + 10e3, titulo:'Teste do alarme'}).then(r=>{ NATIVO.alarme = r.tipo; return r.tipo }) },
    ajustes(){ chama('abrirAjustes').catch(()=>{}) },
    tela(ligada){ chama('manterTela', {ligada}).catch(()=>{}) },
    vibrar(vezes){ chama('vibrar', {vezes}).catch(()=>{}) },
    compartilhar(texto){ return chama('compartilhar', {texto}).catch(()=>{}) },
    compartilharArquivo(nome, texto){ return chama('compartilhar', {nome, texto}).catch(()=>{}) },
    fotos: {
      put: async (id, blob) => chama('salvarFoto', {id, dados: await base64(blob)}),
      get: async id => { const r = await chama('lerFoto', {id}); return r.dados ? (await fetch('data:image/jpeg;base64,' + r.dados)).blob() : undefined },
      del: id => chama('apagarFoto', {id}),
      clear: () => chama('apagarFotos')
    }
  };

  /* Navegação: as barras são do iOS. Aqui a tela atual é descrita para o Swift (Navegacao.swift), e os
     toques nas barras voltam como cliques nos botões da página, que ficam invisíveis (nativo.css). */
  const $1 = q => document.querySelector(q);
  const BOTOES = [
    ['.hj-gear', 'gearshape'], ['.top [data-view]', null], ['.top a[href="#/nova"]', 'plus'],
    ['.top [data-busca]', el=>el.getAttribute('aria-expanded')==='true' ? 'xmark' : 'magnifyingglass'],
    ['.ch-acts a[href^="#/editar/"]', 'pencil'], ['.ch-acts [data-act=share]', 'square.and.arrow.up'],
    ['.ch-acts [data-act=fav]', el=>el.getAttribute('aria-pressed')==='true' ? 'heart.fill' : 'heart'],
    ['.top [data-act=add]', 'plus', true], ['.ed-actions [data-act=save]', 'checkmark', true]
  ];
  const RODAPE = ['#app .cta-bar [data-act=drop]', '#app .cta-bar [data-act=cook]'], RODAPE_PREPARO = ['#cook [data-act=prev]', '#cook [data-act=next]'];
  const PREPARO = [['#cook [data-act=ings]', 'carrot'], ['#cook [data-act=steps]', 'list.number']];
  const botao = ([q, icone, destaque]) => { const el = $1(q); if(!el) return null;
    const i = typeof icone==='function' ? icone(el) : icone;
    return {id:q, icone:i, rotulo:el.getAttribute('aria-label') || el.textContent.trim(), destaque:!!destaque, ativo:i==='heart.fill'} };
  const hash = () => location.hash || '#/';
  let med = {topo:0, baixo:0}, ultima = '';
  const acao = q => { const el = $1(q); return el && {id:q, rotulo:el.textContent.trim(), destaque:el.classList.contains('primary'), ligado:!el.disabled} };
  function continuar(){
    const b = $1('#cookbar:not([hidden]) .cb-go'); if(!b || !med.vidro) return null;
    figura(b.querySelector('.swatch img,.swatch svg'), b.getAttribute('href').split('/')[2]);
    return {nome:b.querySelector('b').textContent, detalhe:b.querySelector('small').textContent.trim()};
  }
  /* O desenho da receita vai para a barra do iOS como imagem, uma vez por receita. */
  let figuraDe = '';
  function figura(el, id){
    if(!el || figuraDe===id) return;
    figuraDe = id;
    const im = new Image();
    im.onload = () => { const k = document.createElement('canvas'); k.width = k.height = 120; k.getContext('2d').drawImage(im, 0, 0, 120, 120);
      try{ chama('figura', {dados:k.toDataURL('image/png').split(',')[1]}).catch(()=>{}) }catch(e){} };
    if(el.src){ im.src = el.src; return }
    const c = el.cloneNode(true); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', 120); c.setAttribute('height', 120);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
  }
  /* O título da tela é um só, do começo ao fim da rolagem. Nas abas, o iOS desenha o título e o encolhe no lugar.
     Nas outras telas vale o título grande do iOS: o da página some ao entrar na barra e o pequeno aparece.
     A página só diz onde as coisas estão; o Swift acompanha a rolagem. */
  const doc = v => Math.round(v + scrollY), GRANDE = '.top h1,.sub-head h1,.cat-top h1,.rmain h1';
  function cabeca(aba, voltar){
    const h1 = $1('#app h1'), ilustra = $1('.hj-dish,.rhero,.cat-top'), barra = med.topo || 100;
    if(!h1) return null;
    const r = h1.getBoundingClientRect(), base = ilustra ? doc(ilustra.getBoundingClientRect().bottom) : 0;
    const fim = ilustra ? base + Math.round(barra * .45) : 0;   // com desenho, o título só entra depois que o desenho saiu de baixo da barra
    const veu = ilustra ? [base - barra - 4, base - Math.round(barra * .55)] : [0, 28];
    if(aba && !voltar && !ilustra) return {modo:'fixo', texto:h1.textContent.trim(), tamanho:parseFloat(getComputedStyle(h1).fontSize), meio:doc(r.top + r.height / 2), veu};
    return {modo:'entra', texto:h1.textContent.trim(), fim:Math.max(fim, h1.matches(GRANDE) ? doc(r.bottom) : 0), veu};
  }
  function some(){
    if(!F) document.querySelectorAll('#app .sub-head h1,#app .cat-top h1,#app .cat-top p,#app .rmain h1').forEach(h=>{
      const r = h.getBoundingClientRect(), o = Math.max(0, Math.min(1, (r.bottom - (med.topo || 100) + 14) / Math.min(r.height, 44)));
      h.style.opacity = o < 1 ? o.toFixed(2) : '';
    });
  }
  function descreve(){
    const foto = $1('.ph-view');
    if(foto) return {pagina:'foto', aba:null, voltar:null, deslizar:false, escura:true, esquerda:{id:'.ph-view button', icone:'xmark', rotulo:'Fechar', destaque:false, ativo:false}, botoes:[], rodape:[], cabeca:null, compras:0, coberta:false};
    const cook = $1('#cook:not([hidden])'), voltar = !cook && $1('#app a.back[href]'), aba = !cook && $1('#tabbar:not([hidden]) a[aria-current=page]');
    const selo = $1('#tabbar .badge');
    return {
      pagina: cook ? 'preparo' : hash(),
      aba: aba ? aba.dataset.tab : null,
      voltar: voltar ? (voltar.getAttribute('aria-label') || voltar.textContent).replace('Voltar para ', '').trim() : null,
      deslizar: !!voltar,
      esquerda: cook ? botao(['#cook [data-act=min]', 'chevron.down']) : botao(['#app button.back', 'xmark']),
      botoes: (cook ? PREPARO : BOTOES).map(botao).filter(Boolean),
      cabeca: cook ? {modo:'sempre', texto:$1('#cook .cook-n').textContent} : cabeca(aba, voltar),
      compras: selo && !selo.hidden ? +selo.textContent || 0 : 0,
      rodape: (cook ? RODAPE_PREPARO : RODAPE).map(acao).filter(Boolean),
      continuar: aba ? continuar() : null,
      coberta: !!$1('#ring:not([hidden])')
    };
  }
  /* Aviso curto: a página cria e conta o tempo; o Swift desenha por cima de tudo, folha e controles inclusive. */
  let avisado = null;
  function aviso(){
    const t = $1('.toast'); if(t===avisado) return;
    avisado = t; const b = t && t.querySelector('button');
    chama('aviso', t ? {texto:t.querySelector('span').textContent, acao:b ? b.textContent : '', folha:!!(F && F.visivel)} : {}).catch(()=>{});
  }
  let quadro = 0;
  function atualiza(){
    quadro = 0;
    if(!$1('#app *')) return;
    aviso(); controles();
    if(F){ medeFolha(); return }
    const d = descreve(), json = JSON.stringify(d);
    if(json===ultima) return;
    ultima = json; chama('barras', d).catch(()=>{});
  }
  const pede = () => { if(!quadro) quadro = requestAnimationFrame(atualiza) };
  /* Controles do iOS dentro da página: a página guarda o lugar e o Swift desenha por cima o seletor,
     a chave e o campo de busca de verdade, que rolam junto. */
  let CT = {}, ultimos = '';
  function controles(){
    if(F && !F.visivel) return;   // a folha está abrindo ou fechando
    const raiz = F ? F.wrap : $1('#cook:not([hidden]),.ph-view,#ring:not([hidden])') ? null : $1('#app'), lista = [];
    CT = {};
    if(raiz) raiz.querySelectorAll('.seg,.switch,.search input,.btn,.tbtn').forEach((el, i)=>{
      if(el.matches('.btn,.tbtn')){ botaoNaPagina(el, lista); return }
      const tipo = el.matches('.seg') ? 'seletor' : el.matches('.switch') ? 'chave' : 'busca', cx = tipo==='busca' ? el.parentNode : el, r = cx.getBoundingClientRect();
      if(!r.width) return;
      const id = tipo + '-' + (el.id || el.dataset.act || i), c = {id, tipo, x:r.x, y:r.y + scrollY, w:r.width, h:r.height};
      if(tipo==='seletor'){ const b = [...el.querySelectorAll('button')]; c.opcoes = b.map(x=>x.textContent.trim()); c.marcada = b.findIndex(x=>x.matches('[aria-pressed=true],[aria-selected=true]')) }
      else if(tipo==='chave'){ c.ligado = el.getAttribute('aria-checked')==='true'; c.rotulo = el.getAttribute('aria-label') || '' }
      else Object.assign(c, {dica:el.placeholder, texto:el.value, digitado:el._digitado===el.value, pronto:el.enterKeyHint==='done'});
      CT[id] = el; lista.push(c);
    });
    const json = JSON.stringify(lista);
    if(json!==ultimos){ ultimos = json; chama('controles', {lista}).catch(()=>{}) }
  }
  /* Botão da página: o iOS desenha no mesmo lugar, com o mesmo texto, símbolo e papel (principal, neutro, texto…). */
  let simbolos = null;
  function simbolo(el){
    const s = el.querySelector('svg'); if(!s) return '';
    if(!simbolos){ simbolos = {}; const d = document.createElement('div');
      for(const [k, v] of Object.entries({plus:'plus', cal:'calendar', version:'plus.square.on.square', share:'square.and.arrow.up'})){ d.innerHTML = ICON[k]; simbolos[d.innerHTML] = v } }
    return simbolos[s.outerHTML] || '';
  }
  function botaoNaPagina(el, lista){
    if(el.closest('.top,.cta-bar') || el.matches('.ed-actions [data-act=save]')) return;
    const r = el.getBoundingClientRect(); if(!r.width) return;
    const m = q => el.matches(q), e = getComputedStyle(el);
    let id = 'botao-' + (Object.entries(el.dataset).map(x=>x.join('=')).join(',') || el.getAttribute('href') || el.type || ''), n = 1;
    while(CT[id]) id = id.replace(/~\d+$/, '') + '~' + ++n;
    CT[id] = el;
    lista.push({id, tipo:'botao', x:r.x, y:r.y + scrollY, w:r.width, h:r.height, texto:el.textContent.trim(), rotulo:el.getAttribute('aria-label') || '',
      estilo: m('.primary,.p,.tbtn[aria-pressed=true]') ? 'principal' : m('.on') ? 'marcado' : m('.line,.ghost') ? 'texto' : 'neutro',
      perigo: m('.danger,.danger-t'), simbolo:simbolo(el), fonte:parseFloat(e.fontSize), ligado:!el.disabled, passa:m('.arq-in')});
  }
  addEventListener('focusin', e=>{ const el = e.target, id = Object.keys(CT).find(k=>CT[k]===el);
    if(el.matches && el.matches('.search input')){ el.blur(); controles(); const k = id || Object.keys(CT).find(k=>CT[k]===el); if(k) chama('focar', {id:k}).catch(()=>{}) } });

  /* Folhas: a página sai do lugar e só o conteúdo da folha fica visível; o Swift leva a página para dentro
     de uma folha do iOS, com uma foto da tela por trás. F: {wrap, y, h, visivel, fim} */
  let F = null, SAINDO = null;
  const folhaLivre = async () => { while(F || SAINDO) await (SAINDO || F.fim) };
  const raizHtml = document.documentElement;
  const folhaDe = w => { const b = w.querySelector('.sh-done'), t = w.querySelector('.sh-head h2');
    return {titulo:t ? t.textContent : '', botao:b ? b.getAttribute('aria-label') : null, pronto:!!b && b.classList.contains('gl-ok'), grande:!!w.querySelector('.sheet.tall'), altura:alturaDe(w)} };
  const alturaDe = w => { const s = w.querySelector('.sheet'), e = getComputedStyle(s); return Math.ceil(s.getBoundingClientRect().height - parseFloat(e.paddingTop) - parseFloat(e.paddingBottom)) };
  function medeFolha(){
    if(!F.visivel) return;
    const d = folhaDe(F.wrap), json = JSON.stringify(d);
    if(json!==F.json){ F.json = json; chama('folhaMuda', d).catch(()=>{}) }
  }
  async function abreFolha(wrap){
    if(F && !F.saindo){   // já há uma folha: troca só o conteúdo
      clearTimeout(F.relogio); if(F.wrap && F.wrap!==wrap) F.wrap.remove();
      F.wrap = wrap; if(F.pronta){ F.visivel = true; scrollTo(0, 0) } else wrap.classList.add('espera');
      pede(); return;
    }
    wrap.classList.add('espera');
    await folhaLivre();
    if(!wrap.isConnected) return;
    const f = F = {wrap, h:hash(), y:scrollY, visivel:false}; f.fim = new Promise(ok=>{ f.ok = ok });
    await pinta(); await chama('folhaPrepara').catch(()=>{});
    if(!f.wrap || !f.wrap.isConnected){ f.saindo = true; await chama('folhaCancela').catch(()=>{}); F = null; f.ok(); return }
    f.wrap.classList.remove('espera'); raizHtml.classList.add('folha'); scrollTo(0, 0);
    f.pronta = f.visivel = true; controles();
    await pinta();
    const d = folhaDe(f.wrap); f.json = JSON.stringify(d);
    await chama('folhaAbre', d).catch(()=>{});
  }
  function fechaFolha(wrap){
    if(!F || F.wrap!==wrap || !F.pronta){ wrap.remove(); return }
    F.visivel = false; wrap.style.pointerEvents = 'none';
    if(!F.saindo) F.relogio = setTimeout(()=>{ if(F){ F.saindo = true; chama('folhaFecha').catch(()=>{}) } }, 0);
  }

  addEventListener('scroll', ()=>{ some(); pede() }, {passive:true});
  addEventListener('resize', pede); addEventListener('input', pede);
  document.fonts.ready.then(pede);
  addEventListener('hashchange', pede);
  new MutationObserver(pede).observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:['hidden', 'aria-pressed', 'aria-expanded', 'aria-current', 'aria-selected', 'aria-checked', 'disabled']});

  // Transições: a lista volta na altura em que estava
  const alturas = {}, pinta = () => new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
  const vai = (h, y) => new Promise(ok=>{
    const fim = async () => { removeEventListener('hashchange', depois); scrollTo(0, y || 0); await pinta(); atualiza(); ok() };
    const depois = () => setTimeout(fim, 0);
    if(hash()===h) return fim();
    addEventListener('hashchange', depois); location.hash = h;
  });
  const nivel = h => { const p = h.replace(/^#\/?/, '').split('/'); return p[0]==='r' ? (p[2] ? 9 : 2) : p[0]==='ajustes' || (p[0]==='receitas' && p[1]) ? 1 : p[0]==='nova' || p[0]==='editar' || p[0]==='versao' ? 9 : 0 };
  let saiu = null, tocado = null, veio = '#/';
  /* Muda de tela com a transição do iOS: 'lado' (padrão), 'sobe' ou 'desce'. */
  async function ir(para, modo='lado'){
    if(hash()===para) return;
    if(!(F && F.visivel)) await folhaLivre();
    const n = nivel(para);
    alturas[hash()] = scrollY; if(n===9 && nivel(hash())!==9) veio = hash();
    await chama('antesDeEntrar').catch(()=>{});
    await vai(para, modo==='desce' ? alturas[para] : 0);
    chama('entrar', {modo}).catch(()=>{});
  }
  Object.assign(NATIVO, {
    medidas(m){
      med = m; raizHtml.classList.toggle('vidro', !!m.vidro); const r = document.documentElement.style;
      r.setProperty('--safe-t', m.seguroTopo + 'px'); r.setProperty('--safe-b', m.seguroBaixo + 'px');
      r.setProperty('--nav-t', m.topo + 'px'); if(m.baixo) r.setProperty('--nav-b', m.baixo + 'px');
      if(typeof updateCookbar==='function') updateCookbar();
      pede();
    },
    toque(id){ tocado = {botao:id}; const el = id==='voltar' ? $1('#app .back') : $1(id); if(el) el.click() },
    aba(nome){
      const a = $1(`#tabbar a[data-tab=${nome}]`); if(!a) return;
      if(hash()===a.getAttribute('href')) scrollTo({top:0, behavior:'smooth'}); else location.hash = a.getAttribute('href');
    },
    ir, abreFolha, fechaFolha,
    fecha(){ ir(veio, 'desce') },
    medidasFolha(m){ const r = raizHtml.style; r.setProperty('--folha-t', m.topo + 'px'); r.setProperty('--folha-b', m.baixo + 'px'); pede() },
    tema(modo){ chama('tema', {modo}).catch(()=>{}) },
    avisoToque(){ const b = $1('.toast button'); if(b) b.click() },
    folhaToque(){ const b = F && F.visivel && F.wrap.querySelector('.sh-done'); if(b) b.click() },
    /* A página voltou para o lugar: por botão (o app já fechou) ou porque a pessoa arrastou a folha. */
    async folhaSaiu(){
      const f = F; if(!f) return;
      f.saindo = true; f.visivel = false;
      if(SHEET && SHEET.wrap===f.wrap) closeSheet();
      raizHtml.classList.remove('folha'); f.wrap.remove();
      scrollTo(0, hash()===f.h ? f.y : 0);
      SAINDO = f.fim; F = null; ultima = ultimos = ''; await pinta(); atualiza();
      f.relogio = setTimeout(NATIVO.folhaAcabou, 1500); SAINDO.f = f;
    },
    folhaAcabou(){ if(SAINDO){ const f = SAINDO.f; SAINDO = null; clearTimeout(f.relogio); f.ok() } },
    controle(id, valor){
      const el = CT[id]; if(!el) return;
      tocado = {};
      if(el.matches('.btn,.tbtn')){
        const r = el.getBoundingClientRect(), a = document.activeElement; tocado = {origem:[r.x, r.y, r.width, r.height]};
        if(a && a.matches('input,textarea')) a.blur();   // como no toque normal: o campo grava antes
        el.click();
      }
      else if(el.matches('.seg')){ const b = el.querySelectorAll('button')[valor]; if(b) b.click() }
      else if(el.matches('.switch')) el.click();
      else { el.value = el._digitado = valor; el.dispatchEvent(new Event('input', {bubbles:true})) }
      pede();
    },
    enviar(id){ const el = CT[id]; if(el && el.form) el.form.requestSubmit() },
    async volta(){ const a = $1('#app a.back[href]'); if(!a) return; saiu = {h:hash(), y:scrollY}; const para = a.getAttribute('href'); await vai(para, alturas[para]) },
    async desfazVolta(){ if(saiu) await vai(saiu.h, saiu.y); saiu = null },
    /* Lista de escolha do iOS. menu:true abre o menu suspenso no lugar tocado; senão, pergunta com botões. */
    escolher(p){ return chama('escolher', Object.assign({}, p, tocado)).then(r=>r.opcao, ()=>-1) }
  });
  addEventListener('click', e=>{
    if(!e.isTrusted) return;
    const el = e.target.closest('button,a,label'), r = el && el.getBoundingClientRect();
    tocado = r ? {origem:[r.x, r.y, r.width, r.height]} : {};
  }, true);
  // Abrir uma tela mais funda entra pela direita, como em qualquer app do iPhone
  addEventListener('click', async e=>{
    const a = e.target.closest('a[href^="#/"]');
    if(!a || e.defaultPrevented || a.closest('.sheet-wrap,#tabbar') || a.matches('.back')) return;
    const de = nivel(hash()), para = a.getAttribute('href'), n = nivel(para);
    if(n!==9 && (n===0 || n < de) || para===hash()) return;
    e.preventDefault(); ir(para, n===9 ? 'sobe' : 'lado');
  });

  const lista = document.currentScript.dataset.scripts.split(' ');
  async function inicio(){
    try{ marcados = JSON.parse(localStorage.getItem('receitas:alarmes')) || {} }catch(e){}
    try{
      const r = await chama('lerEstado');
      NATIVO.alarme = r.alarme;
      if(r.json && !localStorage.getItem(CHAVE)) localStorage.setItem(CHAVE, r.json);
    }catch(e){ console.error('Não deu para ler os dados salvos', e) }
    lista.forEach(src=>{ const s = document.createElement('script'); s.src = src; s.async = false; document.body.appendChild(s) });
  }
  inicio();
})();
