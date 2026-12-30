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

  /* No app a página passa por baixo do relógio. Depois que a ilustração do topo sai, uma faixa na cor
     do fundo evita texto atrás da hora. */
  const faixa = document.createElement('div');
  faixa.style.cssText = 'position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top,0px);z-index:11;background:var(--bg);pointer-events:none;visibility:hidden';
  document.body.appendChild(faixa);
  let quadro = 0;
  function verFaixa(){
    quadro = 0;
    const topo = document.querySelector('.hj-cloth,.rhero,.cat-top');
    faixa.style.visibility = scrollY > 0 && !(topo && topo.getBoundingClientRect().bottom > faixa.offsetHeight) ? 'visible' : 'hidden';
  }
  const pedeFaixa = () => { if(!quadro) quadro = requestAnimationFrame(verFaixa) };
  addEventListener('scroll', pedeFaixa, {passive:true});
  addEventListener('hashchange', pedeFaixa);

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
