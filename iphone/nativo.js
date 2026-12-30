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
    ['.top [data-act=add]', 'plus', true]
  ];
  const PREPARO = [['#cook [data-act=ings]', 'carrot'], ['#cook [data-act=steps]', 'list.number']];
  const botao = ([q, icone, destaque]) => { const el = $1(q); if(!el) return null;
    const i = typeof icone==='function' ? icone(el) : icone;
    return {id:q, icone:i, rotulo:el.getAttribute('aria-label') || el.textContent.trim(), destaque:!!destaque, ativo:i==='heart.fill'} };
  const hash = () => location.hash || '#/';
  let med = {topo:0, baixo:0}, ultima = '';
  function descreve(){
    const cook = $1('#cook:not([hidden])'), voltar = !cook && $1('#app a.back[href]'), aba = !cook && $1('#tabbar:not([hidden]) a[aria-current=page]');
    const h1 = $1('#app h1'), selo = $1('#tabbar .badge'), ilustra = $1('.hj-cloth,.rhero,.cat-top');
    const limite = med.topo || 100, passou = el => el.getBoundingClientRect().bottom <= limite;
    const fundo = !cook && scrollY > 0 && !(ilustra && !passou(ilustra));
    return {
      pagina: cook ? 'preparo' : hash(),
      aba: aba ? aba.dataset.tab : null,
      voltar: voltar ? (voltar.getAttribute('aria-label') || voltar.textContent).replace('Voltar para ', '').trim() : null,
      deslizar: !!voltar,
      esquerda: cook ? botao(['#cook [data-act=min]', 'chevron.down']) : botao(['#app button.back', 'xmark']),
      botoes: (cook ? PREPARO : BOTOES).map(botao).filter(Boolean),
      titulo: cook ? $1('#cook .cook-n').textContent : fundo ? (h1 ? (passou(h1) ? h1.textContent.trim() : '') : 'Hoje') : '',
      compras: selo && !selo.hidden ? +selo.textContent || 0 : 0,
      fundo, coberta: !!$1('.sheet-wrap,.ph-view,#ring:not([hidden])')
    };
  }
  let quadro = 0;
  function atualiza(){
    quadro = 0;
    if(!$1('#app *')) return;
    const d = descreve(), json = JSON.stringify(d);
    if(json===ultima) return;
    ultima = json; chama('barras', d).catch(()=>{});
  }
  const pede = () => { if(!quadro) quadro = requestAnimationFrame(atualiza) };
  addEventListener('scroll', pede, {passive:true});
  addEventListener('hashchange', pede);
  new MutationObserver(pede).observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:['hidden', 'aria-pressed', 'aria-expanded', 'aria-current']});

  // Transições: a lista volta na altura em que estava
  const alturas = {}, pinta = () => new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
  const vai = (h, y) => new Promise(ok=>{
    const fim = async () => { removeEventListener('hashchange', depois); scrollTo(0, y || 0); await pinta(); atualiza(); ok() };
    const depois = () => setTimeout(fim, 0);
    if(hash()===h) return fim();
    addEventListener('hashchange', depois); location.hash = h;
  });
  const nivel = h => { const p = h.replace(/^#\/?/, '').split('/'); return p[0]==='r' ? (p[2] ? 9 : 2) : p[0]==='ajustes' || (p[0]==='receitas' && p[1]) ? 1 : p[0]==='nova' || p[0]==='editar' || p[0]==='versao' ? 9 : 0 };
  let saiu = null, tocado = null;
  Object.assign(NATIVO, {
    medidas(m){
      med = m; const r = document.documentElement.style;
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
    if(n===9 || n===0 || n < de || para===hash()) return;
    e.preventDefault(); alturas[hash()] = scrollY;
    await chama('antesDeEntrar').catch(()=>{});
    await vai(para, 0);
    chama('entrar').catch(()=>{});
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
