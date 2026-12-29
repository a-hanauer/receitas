'use strict';
/* =========================================================
   ESTADO (localStorage, só neste aparelho)
   ========================================================= */
const KEY = 'fornada:v1';
let DB = load();
function load(){ try{ return JSON.parse(localStorage.getItem(KEY)) || {} }catch(e){ return {} } }
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(DB)) }catch(e){} }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
/* itens de casa da lista de compras */
const HOUSE = [['limp','Limpeza'],['hig','Higiene'],['out','Outros']];
const STAPLES0 = [['Detergente','limp'],['Sabão para roupa','limp'],['Amaciante','limp'],['Esponja','limp'],['Saco de lixo','limp'],['Água sanitária','limp'],['Desinfetante','limp'],['Papel-toalha','limp'],
  ['Papel higiênico','hig'],['Sabonete','hig'],['Pasta de dente','hig'],['Xampu','hig'],['Desodorante','hig'],['Café','out'],['Filtro de café','out']];
function normalize(){
  DB.cakes = DB.cakes || {};
  DB.prefs = Object.assign({home:true, wake:true, alarm:false}, DB.prefs || {});
  DB.prefs.oven = Object.assign({time:0, temp:0, fan:false, changedAt:0}, DB.prefs.oven || {});
  if(!DB.prefs.mold || !(DB.prefs.mold.d > 0) || !(DB.prefs.mold.h > 0)) DB.prefs.mold = {d:MOLDS[0].d, h:MOLDS[0].h};
  DB.timers = DB.timers || {}; DB.custom = DB.custom || []; DB.history = DB.history || [];
  DB.plan = DB.plan || []; DB.extras = DB.extras || []; DB.bought = DB.bought || []; DB.favs = DB.favs || [];
  DB.market = Object.assign({to:null, undated:true}, DB.market || {});
  if(!Array.isArray(DB.staples)) DB.staples = STAPLES0.map(([n,g],i)=>({id:'s' + i, n, g, c:0}));
  DB.staples.forEach(st=>{ const p = Object.keys(CAT).find(k=>!CAT[k].skip && !CAT[k].noBuy && plain(CAT[k].n)===plain(st.n)); if(p){ st.p = p; st.g = CAT[p].sec } });
  if(!DB.pantry){
    DB.pantry = {};
    const old = DB.prefs.pantry || [], oq = DB.prefs.qty || {};
    old.forEach(p=>{ if(CAT[p]) DB.pantry[p] = {q: oq[p] > 0 ? oq[p] : null} });
    if(!old.length) SEED.forEach(p=>{ DB.pantry[p] = {q:null} });
  }
  delete DB.prefs.pantry; delete DB.prefs.qty; delete DB.prefs.pantryOpen; delete DB.prefs.qtyOpen;
  // o banana bread passou de muffin comum para mini: a mesma massa rende o triplo
  if(!DB.prefs.bbMini){
    [DB.cakes['banana-bread'], ...DB.plan.filter(x=>x.rid==='banana-bread'), ...DB.history.filter(x=>x.cake==='banana-bread')].forEach(x=>{ if(x && x.serves) x.serves *= 3 });
    DB.prefs.bbMini = true;
  }
  if(DB.shop){ (DB.shop.items||[]).forEach(id=>{ if(!DB.plan.some(x=>x.rid===id)) DB.plan.push({id:uid(), rid:id, date:null, meal:null}) }); delete DB.shop }
}
normalize();
const SHORTCUT = 'Timer Receitas';
const ALARM_MIN = 300;

/* =========================================================
   DESPENSA: utilitários
   ========================================================= */
const PMAP = {suco:'limoes', tacucar:'acucar', tchoc:'choc', tmant:'manteiga', tleite:'leite', tlc:'lc', tcreme:'creme', tmeio:'meio', tconf:'conf', tgoia:'goiabada', tlcoco:'lcoco', tcoco:'coco', tcanela:'canela', tagua:null};
const pname = p => CAT[p] ? CAT[p].n : p;
const punit = p => !CAT[p] || CAT[p].track===false ? null : CAT[p].u;
const SEC_IDX = Object.fromEntries(SECS.map((s,i)=>[s[0], i]));
const CAT_ORDER = Object.keys(CAT);
const pOrder = p => (SEC_IDX[CAT[p] && CAT[p].sec] ?? 9) * 1000 + CAT_ORDER.indexOf(p);
const BASICS = ['ovos','farinha','acucar','oleo','leite','fermento','manteiga','sal','pimenta','arroz','feijao','cebola','alho'];
function pid(i, top){
  if(i.opt) return null;
  if('p' in i) return i.p && CAT[i.p] && !CAT[i.p].skip ? i.p : null;
  if(i.id==='tsuco') return top==='calda-laranja' ? 'laranja' : 'limoes';
  const v = i.id in PMAP ? PMAP[i.id] : i.id;
  return v && CAT[v] && !CAT[v].skip ? v : null;
}
const DETECT = [[/leite condensado/,'lc'],[/leite de coco/,'lcoco'],[/creme de leite|\bnata\b/,'creme'],[/coco ralado|^coco\b/,'coco'],[/a[çc][úu]car mascavo/,'mascavo'],[/a[çc][úu]car de confeiteiro/,'conf'],
  [/a[çc][úu]car/,'acucar'],[/fub[áa]/,'fuba'],[/flocão|flocao/,'flocao'],[/farinha de mandioca/,'farinha_mandioca'],[/farinha de rosca/,'farinha_rosca'],[/farinha de trigo|^farinha/,'farinha'],[/fermento biol[óo]gico|fermento seco|levedura/,'fermento_biologico'],[/fermento/,'fermento'],[/frutas cristalizadas/,'frutas_cristalizadas'],[/uvas?[- ]passas?/,'uvas_passas'],[/raspas de laranja|casca de laranja/,'raspas_laranja'],
  [/\bovos?\b/,'ovos'],[/[óo]leo/,'oleo'],[/azeite/,'azeite'],[/manteiga|margarina/,'manteiga'],[/iogurte/,'iogurte'],[/requeij/,'requeijao'],[/parmes/,'parmesao'],[/mu[çc]arela|mussarela|queijo/,'queijo'],[/presunto/,'presunto'],
  [/^leite|leite integral|leite desnatado|leite semi/,'leite'],[/cenoura/,'cenoura'],[/banana/,'banana'],[/laranja/,'laranja'],[/lim[ãa]o|lim[õo]es/,'limoes'],[/ma[çc][ãa]s?\b/,'maca'],[/aipim|mandioca|macaxeira/,'aipim'],
  [/milho/,'milho'],[/cebola/,'cebola'],[/\balho\b/,'alho'],[/tomate/,'tomate'],[/batata palha/,'batata_palha'],[/batata/,'batata'],[/ab[óo]bora/,'abobora'],[/abobrinha/,'abobrinha'],[/piment[ãa]o/,'pimentao'],
  [/carne mo[íi]da/,'carne_moida'],[/frango|galinha/,'frango_peito'],[/calabresa|lingui[çc]a/,'calabresa'],[/peixe|til[áa]pia|merluza/,'peixe'],[/arroz/,'arroz'],[/feij[ãa]o/,'feijao'],[/espaguete|macarr[ãa]o/,'esp'],
  [/cacau|chocolate em p[óo]/,'choc'],[/granulado/,'granulado'],[/chocolate/,'meio'],[/aveia/,'aveia'],[/polvilho doce/,'polvilho_doce'],[/polvilho azedo|polvilho/,'polvilho_azedo'],[/tapioca/,'goma'],
  [/canela/,'canela'],[/baunilha/,'baunilha'],[/goiabada/,'goiabada'],[/\bsal\b/,'sal'],[/pimenta/,'pimenta'],[/or[ée]gano/,'oregano'],[/cheiro|salsinha/,'cheiro'],[/\b[áa]gua\b/,'agua']];
function detect(n){ n = (n||'').toLowerCase().trim(); for(const [r,p] of DETECT) if(r.test(n)) return CAT[p] && !CAT[p].skip ? p : null; return null }
function qtyTxt(p, v){ const u = punit(p); return u==='un' ? nf(Math.round(v*10)/10) + ' un' : nf(roundQ(v)) + ' ' + u }

/* Trocas. need: item que a troca usa ('agua' = sempre disponível); sem need = só dica */
const SUBS = {
  leite:   {need:'agua', lbl:'leite por água', txt:q=>`Use ${q} ml de água ou bebida vegetal. Fica um pouco menos macio.`},
  oleo:    {need:'manteiga', lbl:'óleo por manteiga', txt:q=>`Use ${nf(roundQ(q*1.1))} g de manteiga derretida e morna.`},
  manteiga:{need:'oleo', lbl:'manteiga por óleo', txt:q=>`Use ${nf(Math.max(5,roundQ(q*.8)))} ml de óleo, ou margarina no mesmo peso.`},
  mascavo: {need:'acucar', lbl:'mascavo por açúcar refinado', txt:q=>`Use ${q} g de açúcar refinado. Fica mais claro e menos caramelado.`},
  iogurte: {need:'leite', lbl:'iogurte por leite com limão', txt:q=>`Misture ${q} ml de leite com 1 colher de sopa de suco de limão ou vinagre e espere 10 minutos.`},
  lcoco:   {need:'leite', lbl:'leite de coco por leite', txt:q=>`Bata ${q} ml de leite com 2 colheres de sopa de coco ralado e coe. Só leite também funciona.`},
  conf:    {need:'acucar', lbl:'confeiteiro por açúcar batido', txt:q=>`Bata ${q} g de açúcar refinado no liquidificador seco por 1 minuto.`},
  frango_coxa:{need:'frango_peito', lbl:'coxa por peito de frango', txt:q=>`Use ${q} g de peito em pedaços grandes e tire 10 minutos do cozimento.`},
  passata: {need:'tomate', lbl:'molho pronto por tomates', txt:q=>`Use ${Math.max(2,Math.round(q/120))} tomates maduros, sem pele, cozidos até encorpar.`},
  ketchup: {need:'passata', lbl:'ketchup por molho de tomate', txt:()=>`Use a mesma medida de molho de tomate com uma pitada de açúcar.`},
  baunilha:{need:'agua', lbl:'sem baunilha', txt:()=>`Use raspas de limão ou laranja, ou deixe de fora.`},
  canela:  {need:'agua', lbl:'sem canela', txt:()=>`Deixe de fora ou use uma pitada de noz-moscada.`},
  acucar:  {txt:()=>`Açúcar demerara ou cristal, mesmo peso. Cristal grosso: bata no liquidificador seco antes.`},
  fermento:{txt:q=>`Use ${Math.max(1,Math.round(q/4))} g de bicarbonato e 1 colher de sopa de suco de limão ou vinagre. Asse logo depois de misturar.`},
  choc:    {txt:q=>`Cacau em pó 100%: ${nf(roundQ(q/2))} g de cacau mais ${nf(roundQ(q/2))} g de açúcar.`},
  creme:   {txt:q=>`Nata, mesmo peso (${q} g).`},
  requeijao:{txt:()=>`Cream cheese ou creme de leite com um pouco de queijo ralado.`},
  meio:    {txt:()=>`Chocolate ao leite, mesmo peso. A ganache fica mais mole: use 25% menos creme de leite.`},
  granulado:{txt:()=>`Chocolate picado em pedaços pequenos, mesmo peso.`},
  coco:    {txt:q=>`Coco fresco ralado: use ${nf(roundQ(q*2))} g.`},
  fuba:    {txt:()=>`Flocão de milho batido no liquidificador até virar farinha, mesmo peso.`},
  limoes:  {txt:()=>`Limão-siciliano, mesma quantidade.`},
  laranja: {txt:()=>`Bergamota ou mexerica, mesmo peso. Tire as sementes e a parte branca do centro.`},
  goiabada:{txt:()=>`Geleia de frutas vermelhas, mesmo peso, sem a água.`},
  minas:   {txt:()=>`Parmesão no mesmo peso. Fica mais salgado e seco.`},
  carne_tiras:{txt:()=>`Patinho ou contrafilé em tiras.`},
  frutas_cristalizadas:{txt:q=>`Use ${q} g de uvas-passas, frutas secas picadas ou mais chocolate.`},
  uvas_passas:{txt:()=>`Deixe de fora ou troque por mais frutas cristalizadas, mesmo peso.`},
  fermento_biologico:{txt:q=>`Fermento biológico fresco: use ${nf(roundQ(q*3))} g (o triplo).`},
  raspas_laranja:{txt:()=>`Raspas de limão, tangerina ou bergamota.`}
};

/* =========================================================
   RECEITAS PRÓPRIAS
   ========================================================= */
const TONES = ['#E07B2E','#E3B23C','#9DBF3B','#C9B79C','#B98B4E','#B8432F','#5A3324','#7A8FB8'];
const UNITS = [['g','g'],['ml','ml'],['un','unidade'],['cc','colher de chá'],['cs','colher de sopa'],['xic','xícara'],['pitada','pitada']];
function shortName(n){ return (n||'').replace(/( descascad| cru | sem | com | em | bem |\s*\(|,).*$/i,'').trim() }
function tokToIds(text, byName){ return esc(text||'').replace(/\[([^\]]+)\]/g, (m,n)=>{ const id = byName[n.toLowerCase().trim()]; return id ? '{'+id+'}' : n }) }
function customToRecipe(d){
  const forma = !d.cat || d.cat==='bolos';
  const ref = PAN(d.ref || 'r2030'), k = forma ? 1/ref.vol : 1, used = new Set();
  const ing = (d.ing||[]).map((x,n)=>{
    const opt = /opcional/i.test(x.n), p = opt ? null : detect(x.n);
    let id = x.id || 'i'+n; while(used.has(id)) id += 'x'; used.add(id);
    const def = (p && CAT[p] && x.u===CAT[p].u) ? CAT[p] : {}, nm = shortName(x.n) || x.n;
    const i = {id, n:x.n.replace(/\s*\(opcional\)\s*/i,' ').trim(), q: x.u==='pitada' ? 1 : x.q*k, u:x.u, opt, p,
      cup: x.cup ?? def.cup, sp: x.sp ?? def.sp, each: x.each ?? def.each,
      s: x.s || (x.u==='un' ? (def.s || nm.toLowerCase()) : 'de ' + lowerFirst(nm)), s1: x.s1 || def.s1, r: x.r ?? def.r};
    if(p==='ovos' && x.u==='un'){ i.egg = true; i.s = x.s || 'ovos'; i.s1 = x.s1 || 'ovo' }
    return i;
  });
  const byName = {};
  (d.ing||[]).forEach((x,n)=>{ byName[x.n.toLowerCase().trim()] = ing[n].id; byName[ing[n].n.toLowerCase()] = ing[n].id });
  const conv = list => (list||[]).filter(s=>(s.t||'').trim() || (s.d||'').trim()).map(s=>({t:(s.t||'').trim() || 'Passo', d:tokToIds(s.d, byName), timer:s.timer||0}));
  const base = {id:d.id, custom:true, from:d.from, cat:d.cat || 'bolos', meals:(d.meals && d.meals.length ? d.meals : (forma ? ['cafe','lanche'] : ['almoco','janta'])), kinds:d.kinds,
    name:d.name, desc:d.desc || '', tone:d.tone || TONES[0], ing, steps:conv(d.steps), after:conv(d.after),
    tips:(typeof d.tips==='string' ? d.tips.split('\n') : (d.tips||[])).map(x=>x.trim()).filter(Boolean),
    done:d.done, cool:d.cool, noLeaven:d.noLeaven, tops:(d.tops && d.tops.length ? d.tops : ['nenhuma'])};
  const common = ['ovos','farinha','acucar','oleo','leite','fermento','manteiga'];
  const keyIng = ing.find(i=>i.p && !common.includes(i.p) && (i.u==='g'||i.u==='ml')) || ing.find(i=>i.u==='g'||i.u==='ml') || ing[0];
  if(forma) return Object.assign(base, {scale:'forma', ref:d.ref || 'r2030', refDt:ref.dt, temp:+d.temp || 180, bake:[+d.bake[0] || 30, Math.max(+d.bake[1] || 0, +d.bake[0] || 30)], key:keyIng && keyIng.id});
  return Object.assign(base, {scale:'porcao', serves:Math.max(1, +d.serves || 4), time:+d.time || 30,
    unit:d.unit, nutriServes:d.nutriServes, nutriLabel:d.nutriLabel,
    oven: d.oven ? {temp:+d.temp || 180, bake:[+d.bake[0] || 20, Math.max(+d.bake[1] || 0, +d.bake[0] || 20)], pre:d.pre || 0} : null});
}
let _custom = null;
const customs = () => _custom || (_custom = DB.custom.map(customToRecipe));
const isFav = id => DB.favs.includes(id);
const favs = () => DB.favs.map(id=>REC(id)).filter(Boolean);
function toggleFav(c){
  const on = !isFav(c.id);
  DB.favs = on ? [c.id, ...DB.favs] : DB.favs.filter(x=>x!==c.id); save();
  toast(on ? 'Nas favoritas' : 'Saiu das favoritas', {label:'Desfazer', fn:()=>{ DB.favs = on ? DB.favs.filter(x=>x!==c.id) : [c.id, ...DB.favs]; save(); refresh() }});
}
const invalidate = () => { _custom = null };
const ALL = () => [...RECIPES, ...CAKES, ...customs()];
const REC = id => ALL().find(c=>c.id===id);
const CATN = id => (CATS.find(x=>x.id===id) || {n:'Receitas'}).n;

/* Estado por receita. SR não grava; S cria quando precisa */
function defState(c){ return {mode:'forma', pan:c.ref || 'r2030', panManual:false, base:c.key, amt:null, top:c.tops[0] || 'nenhuma', serves:c.serves || 4, checks:{}, note:'', tab:'ing'} }
function SR(c){ return DB.cakes[c.id] || defState(c) }
function S(c){ if(!DB.cakes[c.id]) DB.cakes[c.id] = defState(c); const st = DB.cakes[c.id]; if(!st.serves) st.serves = c.serves || 4; return st }

/* =========================================================
   CÁLCULO
   ========================================================= */
/* Panetone: a forma define a massa crua de cada um, e os ingredientes saem do peso total. */
const hasMold = c => c.unit==='panetone';
const moldTxt = m => `${nf(m.d)}\u00a0×\u00a0${nf(m.h)}\u00a0cm`;
const moldG = m => Math.round(Math.PI * m.d * m.d / 4 * m.h * MOLD_G_ML / 5) * 5;
const kgTxt = g => g >= 1000 ? (g/1000).toLocaleString('pt-BR', {maximumFractionDigits:2}) + ' kg' : nf(Math.round(g)) + ' g';
const UNIT_G = {g:1, ml:1, cc:5, cs:15};
const doughG = c => c.ing.reduce((a,i)=>a + i.q * (i.u==='un' ? (i.p==='raspas_laranja' ? 3 : (NUT[i.p] || [])[2] || 0) : UNIT_G[i.u] || 0), 0);
const scalable = i => i.u==='g' || i.u==='ml' || i.u==='un';
function calc(c, cfg){
  cfg = cfg || SR(c);
  const O = DB.prefs.oven;
  if(c.scale!=='forma'){
    const serves = Math.max(1, cfg.serves || c.serves), base = hasMold(c) ? doughG(c) : 0;
    const mold = base ? DB.prefs.mold : null, each = mold ? moldG(mold) : 0;
    const f = mold ? serves * each / base : serves / c.serves;
    let time = null, dial = null;
    // o tempo da receita é para panetones de 500 g; o tempo varia com a raiz do peso
    const bk = c.oven && c.oven.bake.map(t=>mold ? Math.max(10, Math.round(t * Math.sqrt(each / 500) / 5) * 5) : t);
    if(c.oven){ time = [Math.max(5, bk[0] + O.time), Math.max(8, bk[1] + O.time)]; dial = c.oven.temp - (O.fan ? 20 : 0) - O.temp }
    return {f, ft:1, serves, mold, each, pan:null, time, dial, fill:1};
  }
  let pan = PAN(cfg.pan), f = pan.vol, fill = 1, suggested = null, baseIng = null;
  if(cfg.mode==='ing'){
    baseIng = c.ing.find(i=>i.id===cfg.base && scalable(i)) || c.ing.find(i=>i.id===c.key && scalable(i)) || c.ing.find(scalable);
    const amt = Number(cfg.amt);
    f = amt > 0 && baseIng ? amt / baseIng.q : 1;
    suggested = PANS.reduce((a,p)=> Math.abs(Math.log(p.vol/f)) < Math.abs(Math.log(a.vol/f)) ? p : a);
    if(!cfg.panManual) pan = suggested;
    fill = f / pan.vol;
  }
  const dt = pan.dt - (c.refDt || 0);
  let [a,b] = c.bake; a += dt; b += dt;
  if(fill > 1.12){ a += 5; b += 5 } else if(fill < .88){ a -= 5; b -= 5 }
  a += O.time; b += O.time;
  return {f, ft:pan.area, pan, fill, suggested, baseIng, time:[Math.max(10,a), Math.max(15,b)], dial: c.temp - (O.fan ? 20 : 0) - O.temp};
}
const FR = {0:'',25:'¼',50:'½',75:'¾'};
function frac(x, step=.25){
  const r = Math.round(x/step)*step, w = Math.floor(r + 1e-9), p = Math.round((r-w)*100);
  if(w===0 && p===0) return '0';
  return (w ? String(w) : '') + (FR[p] || '');
}
function nf(x){ return x.toLocaleString('pt-BR') }
function roundQ(q){ return q < 20 ? Math.round(q) : Math.round(q/5)*5 }
function fmt(ing, k){
  const raw = (ing.q || 1) * (ing.u==='pitada' ? 1 : k);
  if(ing.u==='pitada') return {main:'1 pitada'};
  if(ing.u==='cc' || ing.u==='cs'){ const v = Math.max(.25, Math.round(raw*4)/4); return {main: frac(v) + (v > 1 ? ' colheres de ' : ' colher de ') + (ing.u==='cc' ? 'chá' : 'sopa')} }
  if(ing.u==='xic'){ const v = Math.max(.25, Math.round(raw*4)/4); return {main: frac(v) + (v > 1.12 ? ' xícaras' : ' xícara')} }
  if(ing.u==='un'){
    const step = ing.r || 1, n = ing.byG ? Math.max(1, Math.ceil(raw - .25)) : Math.max(step, Math.round(raw/step)*step), txt = step < 1 ? frac(n, step) : nf(n);
    const out = {main: txt + ' ' + (n <= 1 ? (ing.s1 || ing.s) : ing.s), n, txt};
    if(ing.egg){
      const d = raw - n, conta = nf(Math.round(raw*10)/10);
      if(ing.byG){ if(Math.abs(d) >= .1){ out.hint = `use ${nf(roundQ(raw*50))} g, já batidos`; out.main += ` (${out.hint})` } return out }
      if(d >= .25) out.hint = `Use grandes (conta: ${conta})`; else if(d <= -.25) out.hint = `Use médios (conta: ${conta})`;
    }
    return out;
  }
  const q = Math.max(1, roundQ(raw)), unit = ing.u;
  const out = {main: nf(q) + ' ' + unit, q};
  if(unit==='ml' && q >= 1000){ out.main = nf(Math.round(q/100)/10) + (q >= 2000 ? ' litros' : ' litro'); if(ing.p===null || ing.id==='agua') return out }
  if(ing.id==='agua') return out;
  if(DB.prefs.home){
    if(ing.each){ const n = Math.round(q/ing.each.g*2)/2; if(n >= .5) out.hint = '≈ ' + frac(n,.5) + ' ' + (n > 1 ? ing.each.many : ing.each.one) }
    else if(unit==='ml'){ out.hint = q >= 60 ? '≈ ' + frac(q/240) + ' xícara' + (q/240 > 1.12 ? 's' : '') : '≈ ' + frac(q/15,.5) + ' colher' + (q/15 > 1.25 ? 'es' : '') + ' de sopa' }
    else if(ing.cup && q >= ing.cup*.25){ const x = q/ing.cup; out.hint = '≈ ' + frac(x) + ' xícara' + (x > 1.12 ? 's' : '') }
    else if(ing.sp){ const x = Math.max(.5, Math.round(q/ing.sp*2)/2); out.hint = '≈ ' + frac(x,.5) + ' colher' + (x > 1 ? 'es' : '') + ' de sopa' }
  }
  return out;
}
const qMain = (i, r) => i.u==='un' ? (r.txt || nf(r.n)) : r.main;
function inline(ing, k){ const r = fmt(ing,k); return ing.u==='un' ? `<b class="q">${r.main}</b>` : `<b class="q">${r.main}</b> ${ing.s}` }
function render_text(txt, c, cc, extra, uses){
  const use = (i, k) => { if(uses && !uses.some(u=>u.i===i)) uses.push({i, k}) };
  return txt.replace(/\{(\w+)\}/g, (m,id)=>{
    if(id==='time') return `<b class="q">${cc.time[0]} a ${cc.time[1]} min</b>`;
    if(id==='divisao') return cc.serves > 1 ? `Pese a massa e divida em <b class="q">${cc.serves} partes de ${nf(Math.round(cc.f*doughG(c)/cc.serves/5)*5)} g</b>` : 'Use toda a massa em uma forma';
    const gm = /^g(\d+)$/.exec(id); if(gm) return `<b class="q">${Math.round(+gm[1]*cc.f/5)*5} g</b>`;
    let i = c.ing.find(x=>x.id===id); if(i){ use(i, cc.f); return inline(i, cc.f) }
    i = extra && extra.ing && extra.ing.find(x=>x.id===id); if(i){ use(i, cc.ft); return inline(i, cc.ft) }
    return m;
  });
}

/* Quebra uma instrução em ações, uma por frase. */
const ACT_VERBS = 'abaixe abra acrescente adicione adoce afunde amasse apague aperte arrume asse aumente bata branqueie coloque corte cozinhe cubra derreta descanse descasque deslize desligue desfie despeje dissolva distribua divida dobre doure enrole envolva escorra esfregue esfrie espalhe esprema faça fatie feche ferva finalize forre frite gire grelhe guarde junte lave leve marine mergulhe mexa misture modele monte passe pincele pique polvilhe ponha processe prove pulse quebre rale raspe recheie refogue regue reserve retire risque sacuda salgue salteie seque sele separe sirva tampe tempere tire toste unte vire volte'.split(' ');
const ACT_RE = new RegExp('(,| e) (?=(' + ACT_VERBS.join('|') + ')\\b)', 'gi');
function splitActs(html){
  const sent = html.split(/(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Þ<])/).map(x=>x.trim()).filter(Boolean);
  const parts = [];
  for(const se of sent){
    // não quebra dentro de parênteses
    let depth = 0, buf = '', out = [];
    const marked = se.replace(ACT_RE, (m, sep, v, off)=>{ const before = se.slice(0, off); const open = (before.match(/\(/g)||[]).length - (before.match(/\)/g)||[]).length; return open > 0 ? m : '\u0001' });
    marked.split('\u0001').forEach(x=>{ x = x.trim().replace(/,$/, ''); if(x) parts.push(x.charAt(0).toUpperCase() + x.slice(1)) });
  }
  // frase que começa com complemento ("Na mesma panela", "Com as mãos untadas") vai junto da ação seguinte
  const LEAD = /^(na|no|nas|nos|numa|num|com|em|à|ao|às|depois|sem|quando|faltando|enquanto|ainda|assim)(?=[\s,])/i;
  const merged = [];
  for(let i = 0; i < parts.length; i++){
    let p = parts[i];
    while(i + 1 < parts.length && LEAD.test(p.replace(/<[^>]+>/g,'')) && !/[.!?:]$/.test(p) && p.replace(/<[^>]+>/g,'').split(' ').length <= 6){
      const nx = parts[++i]; p = p + ', ' + nx.charAt(0).toLowerCase() + nx.slice(1);
    }
    merged.push(p);
  }
  const out = [];
  for(let p of merged){
    if(!/[.!?:]$/.test(p.replace(/<[^>]+>$/,''))) p += '.';
    if(out.length && p.replace(/<[^>]+>/g,'').length < 5) out[out.length-1] = out[out.length-1].replace(/\.$/, ',') + ' ' + p.charAt(0).toLowerCase() + p.slice(1);
    else out.push(p);
  }
  return out;
}
/* Passo a passo completo */
function buildSteps(c, cc, top){
  const out = [], O = DB.prefs.oven;
  const P = (ph, s, extra, more) => { const uses = []; out.push(Object.assign({ph, t:s.t, d:render_text(s.d, c, cc, extra, uses), uses, timer:s.timer || 0}, more || {})) };
  P('Antes de começar', {t:'Separe tudo', d: c.ing.some(i=>i.egg)
    ? 'Marque cada ingrediente ao separar. Deixe os ovos fora da geladeira: em temperatura ambiente, rendem melhor.'
    : 'Marque cada ingrediente ao separar.'}, null, {mise:true});
  const temp = c.scale==='forma' ? c.temp : (c.oven && c.oven.temp);
  const adj = cc.dial!=null && cc.dial!==temp ? ` A receita pede ${temp} °C; o valor já está ajustado ao seu forno.` : ` Se o forno tiver ventilação, use ${temp-20} °C.`;
  const tAdj = O.time ? ` O tempo já inclui ${O.time > 0 ? '+' : '−'}${Math.abs(O.time)} min do ajuste do seu forno.` : '';

  if(c.scale!=='forma'){
    const pre = c.oven ? (c.oven.pre || 0) : -1;
    const preheat = () => P('Forno', {t:'Preaqueça o forno', d:`Preaqueça o forno a <b class="q">${cc.dial} °C</b>.${adj}`});
    c.steps.forEach((s,n)=>{ if(n===pre) preheat(); P('Preparo', s) });
    if(c.oven){
      if(pre >= c.steps.length) preheat();
      P('Forno', {t:'Asse', d:`Asse por {time}. ${c.done || 'Está pronto quando dourar.'}${tAdj}`, timer:cc.time[0]*60}, null, {bake:true});
    }
    (c.after || []).forEach(s=>P('Finalização', s));
    return out;
  }

  const unmold = ['tube','round','loaf'].includes(cc.pan.shape);
  P('Antes de começar', {t:'Forno e forma', d:`Preaqueça o forno a <b class="q">${cc.dial} °C</b>.${adj} Unte a forma ${lowerFirst(cc.pan.n)} com manteiga e polvilhe farinha, batendo o excesso.`});
  c.steps.forEach(s=>P('Massa', s));
  P('Forno', {t:'Asse', d:`Asse por {time}. Não abra o forno nos primeiros 20 minutos. ${c.done || 'Está pronto quando dourar e um palito espetado no centro sair limpo.'}${tAdj}`, timer:cc.time[0]*60}, null, {bake:true});
  (c.after || []).forEach(s=>P('Finalização', s));
  if(top.when==='quente' || top.when==='morno') top.prep.forEach(s=>P('Cobertura, enquanto o bolo assa', s, top));
  if(top.when==='quente'){
    P('Finalização', {t:'Cubra o bolo', d:(unmold ? 'Espere 5 minutos, desenforme num prato e, ainda quente: ' : '') + top.apply, timer: c.cool ? 0 : (top.applyTimer || 0)}, top);
    if(c.cool) P('Descanso', c.cool);
    return out;
  }
  if(c.cool) P('Descanso', c.cool);
  if(top.when==='none'){
    if(!c.cool) P('Descanso', {t:'Deixe amornar', d: unmold ? 'Espere 15 minutos na forma, passe uma faca nas bordas e desenforme num prato.' : 'Espere 15 minutos antes de cortar. Pode servir na própria forma.', timer:900});
    return out;
  }
  if(top.when==='morno'){
    if(!c.cool) P('Descanso', {t:'Deixe amornar', d: unmold ? 'Espere 15 minutos na forma, passe uma faca nas bordas e desenforme num prato.' : 'Espere 15 minutos. Pode cobrir na própria forma.', timer:900});
    P('Finalização', {t:'Cubra o bolo', d:top.apply, timer:top.applyTimer || 0}, top);
  } else {
    if(!c.cool) P('Descanso', {t:'Deixe esfriar', d:(unmold ? 'Espere 15 minutos, desenforme num prato e deixe' : 'Deixe o bolo') + ' esfriar por completo. Cobertura sobre bolo quente derrete e escorre.', timer:3600});
    top.prep.forEach(s=>P('Cobertura', s, top));
    P('Finalização', {t:'Cubra o bolo', d:top.apply, timer:top.applyTimer || 0}, top);
  }
  return out;
}
function totalMin(c, cc, top){
  if(c.scale!=='forma') return c.time;
  return buildSteps(c, cc, top).reduce((a,s)=>a + (s.bake ? cc.time[1]*60 : s.timer), 0)/60 + 15;
}

/* =========================================================
   DISPONIBILIDADE, COMPRAS, DESCONTO
   ========================================================= */
function topOf(c, cfg){ return c.scale==='forma' ? TOP((cfg || SR(c)).top) : null }
function needs(c, cc, top){
  const m = new Map();
  const add = (i, k, t) => { const p = pid(i,t); if(!p) return; const e = m.get(p) || {p, q:0}; const u = punit(p); if(u && i.u===u) e.q += i.q*k; m.set(p, e) };
  c.ing.forEach(i=>add(i, cc.f, null));
  if(top) top.ing.forEach(i=>add(i, cc.ft, top.id));
  return m;
}
function status(c, cfg){
  cfg = cfg || SR(c);
  const cc = calc(c, cfg), m = needs(c, cc, topOf(c, cfg)), miss = [], short = [];
  for(const e of m.values()){
    const h = DB.pantry[e.p];
    if(!h){ miss.push(e.p); continue }
    if(h.q > 0 && e.q > 0){ const u = punit(e.p), need = u==='un' ? Math.max(1, Math.round(e.q)) : e.q*.95; if(need > h.q) short.push({p:e.p, need:e.q, have:h.q}) }
  }
  const swaps = miss.filter(x=>{ const s = SUBS[x]; return s && s.need && (s.need==='agua' || DB.pantry[s.need]) });
  const swapOnly = miss.length > 0 && !short.length && swaps.length===miss.length;
  return {miss, short, swaps, swapOnly, ok: !miss.length && !short.length, total:m.size};
}
function missNames(s){ return [...s.miss.map(x=>lowerFirst(pname(x))), ...s.short.map(x=>'mais ' + lowerFirst(pname(x.p)))] }
function statusShort(s){ const n = s.miss.length + s.short.length; return s.ok || s.swapOnly || n <= 2 ? statusTxt(s) : `Faltam ${n} itens` }
function statusTxt(s){
  if(s.ok) return 'Tem tudo em casa';
  if(s.swapOnly) return 'Dá com troca: ' + join(s.swaps.map(x=>SUBS[x].lbl));
  const n = missNames(s);
  return (n.length > 1 ? 'Faltam: ' : 'Falta: ') + (n.length > 3 ? n.slice(0,3).join(', ') + ` e mais ${n.length-3}` : join(n));
}
function cfgOf(c, pl){
  const st = SR(c);
  if(!pl) return st;
  return {mode:'forma', serves:pl.serves || st.serves || c.serves, pan:pl.pan || st.pan, top:pl.top || st.top, base:st.base, amt:st.amt, panManual:false};
}
function packTxt(p, q){
  const C = CAT[p], u = punit(p);
  if(!u) return '';
  if(u==='un'){ const n = Math.ceil(q - 1e-9); return nf(n) + ' ' + (n===1 ? (C.s1 || C.n.toLowerCase()) : (C.s || C.n.toLowerCase())) }
  const base = q >= 1000 && u!=='un' ? nf(Math.round(q/100)/10) + (u==='g' ? ' kg' : ' litros') : nf(roundQ(Math.max(q,1))) + ' ' + u;
  if(C.each){ const n = Math.ceil(q/C.each.g - .05); return `${n} ${n>1 ? C.each.many : C.each.one} (${base})` }
  return base;
}
function buyAmount(p, q){ const C = CAT[p], u = punit(p); if(!u) return null; if(u==='un') return Math.ceil(q - 1e-9); if(C.each) return Math.ceil(q/C.each.g - .05) * C.each.g; return roundQ(q) }
function shopData(){
  const tot = new Map();
  for(const pl of DB.plan.filter(inMarket)){
    const c = REC(pl.rid); if(!c) continue;
    const cfg = cfgOf(c, pl), cc = calc(c, cfg);
    for(const e of needs(c, cc, topOf(c, cfg)).values()){
      const t = tot.get(e.p) || {p:e.p, q:0, from:[]}; t.q += e.q;
      if(!t.from.includes(c.name)) t.from.push(c.name);
      tot.set(e.p, t);
    }
  }
  const rows = [];
  for(const t of tot.values()){
    const C = CAT[t.p]; if(!C || C.noBuy) continue;
    const u = punit(t.p), h = DB.pantry[t.p];
    let buy = t.q, note = '';
    if(h){
      if(!u || !(h.q > 0) || !(t.q > 0)) continue;
      buy = (u==='un' ? Math.ceil(t.q - 1e-9) : t.q) - h.q;
      if(buy <= (u==='un' ? 0 : t.q*.05)) continue;
      note = `tem ${qtyTxt(t.p, h.q)}`;
    }
    rows.push(Object.assign({}, t, {buy: u && t.q > 0 ? buy : 0, note}));
  }
  for(const x of DB.extras){
    if(!x.p || x.done || !CAT[x.p]) continue;
    const row = rows.find(y=>y.p===x.p);
    if(row) row.manual = x.id;
    else rows.push({p:x.p, q:0, from:[], buy:0, note:'', manual:x.id});
  }
  rows.sort((a,b)=>pOrder(a.p) - pOrder(b.p));
  return {rows};
}
const buyCount = () => shopData().rows.length + DB.extras.filter(x=>!x.p && !x.done).length;
const manualOf = p => DB.extras.find(x=>x.p===p && !x.done);
function toggleBuy(p){
  const m = manualOf(p);
  if(m){ DB.extras = DB.extras.filter(x=>x!==m); save(); return false }
  DB.extras.push({id:uid(), p, n:CAT[p].n, done:false}); save(); return true;
}
function deduct(c, cc, top){
  const snap = JSON.parse(JSON.stringify(DB.pantry)), gone = [];
  for(const e of needs(c, cc, top).values()){
    const h = DB.pantry[e.p];
    if(h && h.q > 0 && e.q > 0){
      h.q = Math.round((h.q - e.q)*100)/100;
      if(h.q <= (punit(e.p)==='un' ? .4 : 1)){ delete DB.pantry[e.p]; gone.push(e.p) }
    }
  }
  return {snap, gone};
}

/* =========================================================
   HISTÓRICO E CALIBRAÇÃO
   ========================================================= */
const hist = id => DB.history.filter(e=>e.cake===id);
function relTime(ts){
  const day = t => { const d = new Date(t); d.setHours(0,0,0,0); return d.getTime() };
  const n = Math.round((day(Date.now()) - day(ts)) / 864e5);
  if(n <= 0) return 'hoje'; if(n===1) return 'ontem'; if(n < 7) return `há ${n} dias`;
  if(n < 30){ const w = Math.floor(n/7); return `há ${w} semana${w>1?'s':''}` }
  if(n < 365){ const m = Math.floor(n/30); return `há ${m} ${m>1?'meses':'mês'}` }
  return 'há mais de um ano';
}
function histMeta(id){ const h = hist(id); if(!h.length) return ''; return `${h.length} ${h.length>1?'vezes':'vez'}, a última ${relTime(h[h.length-1].at)}` }
function ovenSuggestion(){
  const h = DB.history.filter(e=>e.actual > 0 && e.exp && e.at > DB.prefs.oven.changedAt).slice(-2);
  if(h.length < 2) return 0;
  const over = h.map(e=>e.actual - e.exp[1]), under = h.map(e=>e.exp[0] - e.actual);
  if(over.every(x=>x >= 3)) return Math.round((over[0] + over[1])/2);
  if(under.every(x=>x >= 3)) return -Math.round((under[0] + under[1])/2);
  return 0;
}
function applyOvenTime(v){ const O = DB.prefs.oven; O.time = Math.max(-15, Math.min(25, v)); O.changedAt = Date.now(); save() }

/* =========================================================
   DATAS DO CARDÁPIO
   ========================================================= */
function iso(d){ return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0') }
const todayIso = () => iso(new Date());
function addDays(n){ const d = new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate() + n); return iso(d) }
function dayLabel(s, long){
  if(!s) return 'Sem data';
  if(s===todayIso()) return 'Hoje';
  if(s===addDays(1)) return 'Amanhã';
  const d = new Date(s + 'T12:00:00');
  const w = d.toLocaleDateString('pt-BR', {weekday: long ? 'long' : 'short'}).replace('.','');
  const W = w.charAt(0).toUpperCase() + w.slice(1);
  return long ? `${W}, ${d.getDate()} de ${d.toLocaleDateString('pt-BR',{month:'long'})}` : `${W} ${d.getDate()}`;
}
const MEALN = Object.fromEntries(MEALS);
const MEAL_IDX = k => { const i = MEALS.findIndex(m=>m[0]===k); return i < 0 ? 9 : i };
function nowMeal(){ const h = new Date().getHours(); return h < 10 ? 'cafe' : h < 15 ? 'almoco' : h < 18 ? 'lanche' : 'janta' }
function guessMeal(c){ const n = nowMeal(); return c.meals.includes(n) ? n : c.meals[0] }
const stepOf = c => c.step || 1;
function servesTxt(c, n){
  if(c.unit) return `${n} ${n===1 ? c.unit : c.unit + 's'}`;
  return `${n} ${n===1 ? 'porção' : 'porções'}`;
}
function portionTxt(c, pl){
  if(c.scale==='forma') return 'Forma ' + lowerFirst(PAN((pl && pl.pan) || SR(c).pan).n);
  const n = (pl && pl.serves) || SR(c).serves || c.serves;
  return servesTxt(c, n);
}

/* =========================================================
   UI: utilitários
   ========================================================= */
const $ = s => document.querySelector(s);
const ICON = {
  chev:'<svg class="chev" viewBox="0 0 8 14" fill="none"><path d="M1 1l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  back:'<svg viewBox="0 0 10 17" fill="none"><path d="M8.5 1.5 1.5 8.5l7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  check:'<svg viewBox="0 0 12 12" fill="none"><path d="M2.5 6.2 5 8.5l4.5-5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ok:'<svg viewBox="0 0 16 16" fill="none"><path d="M3 8.5 6.5 12 13 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  close:'<svg viewBox="0 0 18 18" fill="none"><path d="M3 3l12 12M15 3 3 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  gear:'<svg viewBox="0 0 20 20" fill="none"><path d="M3 5.5h8M15 5.5h2M3 14.5h2M9 14.5h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="13" cy="5.5" r="2" stroke="currentColor" stroke-width="1.8"/><circle cx="7" cy="14.5" r="2" stroke="currentColor" stroke-width="1.8"/></svg>',
  list:'<svg viewBox="0 0 20 20" fill="none"><path d="M7.5 5.5H17M7.5 10H17M7.5 14.5H17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="3.8" cy="5.5" r="1.2" fill="currentColor"/><circle cx="3.8" cy="10" r="1.2" fill="currentColor"/><circle cx="3.8" cy="14.5" r="1.2" fill="currentColor"/></svg>',
  cart:'<svg viewBox="0 0 20 20" fill="none"><path d="M3 7.5h14l-1.2 8.6a1.4 1.4 0 0 1-1.4 1.2H5.6a1.4 1.4 0 0 1-1.4-1.2L3 7.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M7 7.5 9 3.5M13 7.5l-2-4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  down:'<svg viewBox="0 0 18 18" fill="none"><path d="M3.5 6.5 9 12l5.5-5.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  steps:'<svg viewBox="0 0 20 20" fill="none"><circle cx="4.5" cy="5" r="1.6" fill="currentColor"/><circle cx="4.5" cy="10" r="1.6" fill="currentColor"/><circle cx="4.5" cy="15" r="1.6" fill="currentColor"/><path d="M8.5 5H17M8.5 10H17M8.5 15H14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  bowl:'<svg viewBox="0 0 20 20" fill="none"><path d="M2.5 9.5h15a7.5 6 0 0 1-15 0Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M7 17h6M12.5 9.5l4-6.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  clock:'<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8.6" r="5.6" stroke="currentColor" stroke-width="1.6"/><path d="M8 5.8v3l2 1.4M6.4 1.8h3.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  heart:'<svg viewBox="0 0 20 20" fill="none"><path d="M10 16.6s-6.6-4-6.6-8.6A3.6 3.6 0 0 1 10 5.6a3.6 3.6 0 0 1 6.6 2.4c0 4.6-6.6 8.6-6.6 8.6Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  heartOn:'<svg viewBox="0 0 20 20"><path d="M10 16.6s-6.6-4-6.6-8.6A3.6 3.6 0 0 1 10 5.6a3.6 3.6 0 0 1 6.6 2.4c0 4.6-6.6 8.6-6.6 8.6Z" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  sort:'<svg viewBox="0 0 16 16" fill="none"><path d="M5 3v10M5 13l-2.4-2.4M5 13l2.4-2.4M11 13V3M11 3 8.6 5.4M11 3l2.4 2.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  filter:'<svg viewBox="0 0 20 20" fill="none"><path d="M3 5.5h14M5.5 10h9M8 14.5h4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
  edit:'<svg viewBox="0 0 20 20" fill="none"><path d="M12.6 4.2l3.2 3.2L7.4 15.8 3.6 16.4l.6-3.8Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M11 5.8l3.2 3.2" stroke="currentColor" stroke-width="1.7"/></svg>',
  version:'<svg viewBox="0 0 20 20" fill="none"><rect x="3" y="5.5" width="10" height="11.5" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M7 5.5V4.6A1.6 1.6 0 0 1 8.6 3H15.4A1.6 1.6 0 0 1 17 4.6v8.2a1.6 1.6 0 0 1-1.6 1.6H13" stroke="currentColor" stroke-width="1.7"/><path d="M8 9.2v4.6M5.7 11.5h4.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  plus:'<svg viewBox="0 0 16 16" fill="none"><path d="M8 2.5v11M2.5 8h11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  trash:'<svg viewBox="0 0 16 16" fill="none"><path d="M2.5 4.5h11M6 4.5V3h4v1.5M4 4.5l.7 9h6.6l.7-9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star:'<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8Z" fill="currentColor"/></svg>',
  pantry:'<svg viewBox="0 0 24 24" fill="none"><rect x="6.5" y="3" width="11" height="3.5" rx="1.2" stroke="currentColor" stroke-width="2"/><path d="M7.5 6.5C5.6 7.6 5 9 5 11v7.2A2.8 2.8 0 0 0 7.8 21h8.4a2.8 2.8 0 0 0 2.8-2.8V11c0-2-.6-3.4-2.5-4.5" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M5 12.5h14M5 17h14" stroke="currentColor" stroke-width="2"/></svg>',
  share:'<svg viewBox="0 0 20 20" fill="none"><path d="M10 2.8v10M6.4 6.1 10 2.5l3.6 3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 8.5H5.6a1.6 1.6 0 0 0-1.6 1.6v6a1.6 1.6 0 0 0 1.6 1.6h8.8a1.6 1.6 0 0 0 1.6-1.6v-6a1.6 1.6 0 0 0-1.6-1.6H13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  camera:'<svg viewBox="0 0 24 24" fill="none"><path d="M4 8.6A2.1 2.1 0 0 1 6.1 6.5h1.6l1.4-2h5.8l1.4 2h1.6A2.1 2.1 0 0 1 20 8.6v8.8a2.1 2.1 0 0 1-2.1 2.1H6.1A2.1 2.1 0 0 1 4 17.4V8.6Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="12.8" r="3.4" stroke="currentColor" stroke-width="1.8"/></svg>',
  search:'<svg viewBox="0 0 18 18" fill="none"><circle cx="7.5" cy="7.5" r="5.5" stroke="currentColor" stroke-width="1.8"/><path d="m12 12 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
};
function esc(s){ return String(s ?? '').replace(/[&<>"]/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[m]) }
function lowerFirst(s){ return s ? s.charAt(0).toLowerCase() + s.slice(1) : '' }
function title(c){ return c.scale==='forma' && !/^(bolo|cuca)\b/i.test(c.name) ? 'Bolo de ' + lowerFirst(c.name) : c.name }
function plain(s){ return (s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase() }
let toastT = null;
function toast(msg, action, ms){
  document.querySelectorAll('.toast').forEach(t=>t.remove()); clearTimeout(toastT);
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role','status');
  t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button>${esc(action.label)}</button>` : ''}`;
  if(action) t.querySelector('button').onclick = ()=>{ t.remove(); action.fn() };
  document.body.appendChild(t); toastT = setTimeout(()=>t.remove(), ms || (action ? 6000 : 2200));
}
function mm(s){ s = Math.max(0, Math.ceil(s)); const m = Math.floor(s/60), x = s%60; return (m >= 60 ? Math.floor(m/60) + ':' + String(m%60).padStart(2,'0') : m) + ':' + String(x).padStart(2,'0') }
function durLabel(s){ if(s < 60) return s + ' s'; const m = Math.round(s/60); if(m < 60) return m + ' min'; const h = Math.floor(m/60), r = m%60; return h + ' h' + (r ? ' ' + r + ' min' : '') }
function minTxt(m){ m = Math.round(m); if(m < 60) return m + ' min'; const h = Math.floor(m/60), r = m%60; return h + ' h' + (r ? ' ' + r : '') }
function num(v){ const x = parseFloat(String(v ?? '').replace(',','.')); return isFinite(x) ? x : 0 }
function numTxt(v){ return v > 0 ? String(+(+v).toFixed(2)).replace('.',',') : '' }
const join = a => a.length < 2 ? a.join('') : a.slice(0,-1).join(', ') + ' e ' + a[a.length-1];
function topColor(t){ return ({casquinha:'#4A2C1E',brigadeiro:'#3E2418',ganache:'#2E1A12','calda-laranja':'#F7B34A','glace-limao':'#F6F4EC','calda-coco':'#F3EEE2','acucar-canela':'#A0642E',goiabada:'#9E2A2B'})[t.id] || 'transparent' }
function toneOf(c){ return c.scale==='forma' || c.custom ? c.tone : (CATS.find(k=>k.id===c.cat) || {}).tone || c.tone }
function swatch(c, cls=''){
  const t = c.scale==='forma' ? SR(c).top : null;
  return `<span class="swatch ${cls}" style="background:${tint(toneOf(c), .22)}" aria-hidden="true">${illus(c, t)}</span>`;
}
const CAT_ICON = {ovos:'ovos-recheados', cafe:'pao-de-queijo', carne:'carne-panela', frango:'frango-assado', peixe:'salmao-gergelim', massas:'bolonhesa', forno:'escondidinho', sopas:'canja', lanches:'hamburguer', leves:'salada-completa', bolos:'cenoura', doces:'pudim'};

/* ---------- Folha (bottom sheet) ---------- */
let SHEET = null;
function openSheet(html, bind, opts={}){
  closeSheet(true);
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  wrap.innerHTML = `<div class="sheet-bg" data-close></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(opts.label || '')}"><div class="grab"></div>${html}</div>`;
  // iOS 26: fechar vira ✕ e concluir vira ✓, em círculo de vidro (o texto fica como rótulo acessível)
  wrap.querySelectorAll('.sh-done').forEach(b=>{ const t = b.textContent.trim(), ok = /^(pronto|ok|salvar)$/i.test(t);
    b.setAttribute('aria-label', t); b.classList.add(ok ? 'gl-ok' : 'gl-x'); b.innerHTML = ok ? ICON.ok : ICON.close });
  document.body.appendChild(wrap);
  requestAnimationFrame(()=>requestAnimationFrame(()=>wrap.classList.add('in')));
  wrap.addEventListener('click', e=>{ if(e.target.closest('[data-close]')) closeSheet() });
  SHEET = {wrap, onClose:opts.onClose};
  document.body.style.overflow = 'hidden';
  if(bind) bind(wrap.querySelector('.sheet'));
}
function closeSheet(silent){
  if(!SHEET) return;
  const s = SHEET; SHEET = null; s.wrap.remove();
  if(!COOK) document.body.style.overflow = '';
  if(!silent && s.onClose) s.onClose();
}

/* =========================================================
   ROTAS E ABAS
   ========================================================= */
let LAST_LIST = '';
function parts(){ return (location.hash || '#/').replace(/^#\/?/,'').split('/').map(decodeURIComponent) }
function tabFor(h){ return h[0]==='receitas' ? 'receitas' : h[0]==='despensa' ? 'despensa' : h[0]==='compras' ? 'compras' : h[0]==='calendario' ? 'calendario' : (!h[0] || h[0]==='ajustes') ? 'hoje' : null }
function setTabbar(tab){
  const bar = $('#tabbar'), show = !!tab;
  bar.hidden = !show; document.body.classList.toggle('tabs-on', show);
  bar.querySelectorAll('a').forEach(a=>{ if(a.dataset.tab===tab) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current') });
  const n = buyCount(), b = bar.querySelector('.badge');
  b.hidden = !n; b.textContent = n;
  updateCookbar();
}
function updateCookbar(){
  const el = $('#cookbar'); if(!el) return;
  const h = parts(), here = h[0]==='r' ? h[1] : null;
  const list = ALL().filter(c=>resumeIdx(c)!=null).sort((a,b)=>(S(b).cookTs||0) - (S(a).cookTs||0));
  const c = list[0];
  if(!c || COOK || here===c.id){ el.hidden = true; document.body.classList.remove('cookbar-on'); return }
  const st = S(c), cc = calc(c, st), steps = buildSteps(c, cc, topOf(c, st)), i = Math.min(st.cookAt, steps.length - 1);
  const run = Object.entries(DB.timers).filter(([k,T])=>k.startsWith(c.id + ':')).sort((a,b)=>remain(a[1]) - remain(b[1]))[0];
  el.innerHTML = `<a class="cb-go" href="#/r/${c.id}/preparo/${i}">${swatch(c,'sm')}<span class="cb-t"><b>${esc(c.name)}</b><small>${run ? `${ICON.clock}<span data-clock="${run[0]}">${mm(remain(run[1]))}</span> · ` : ''}Passo ${i+1} de ${steps.length}${list.length > 1 ? ` · +${list.length-1} em preparo` : ''}</small></span><span class="cb-btn">Continuar</span></a>`;
  el.hidden = false; document.body.classList.add('cookbar-on');
  const tb = $('#tabbar'), cta = document.querySelector('.cta-bar');
  const tbh = tb.hidden ? 0 : tb.offsetHeight;
  el.style.bottom = (cta ? tbh + cta.offsetHeight - 6 : tbh + 8) + 'px';
  if(run) tick();
}
function render(){
  requestAnimationFrame(()=>document.body.classList.toggle('scrolled', scrollY > 4));
  const h = parts();
  if(!['nova','editar','versao'].includes(h[0])) ED = null;
  if(!h[0]) return renderToday(), 'hoje';
  if(h[0]==='receitas') return (h[1] ? renderCategory(h[1]) : renderRecipes()), 'receitas';
  if(h[0]==='despensa' && h[1]==='comprar'){ location.replace('#/compras'); return }
  if(h[0]==='despensa') return renderPantry('home'), 'despensa';
  if(h[0]==='compras') return renderPantry('buy'), 'compras';
  if(h[0]==='calendario') return renderCalendar(), 'calendario';
  if(h[0]==='ajustes') return renderSettings(), 'hoje';
  if(h[0]==='nova') return renderEditor(null, 'new'), null;
  if(h[0]==='editar' && DB.custom.some(x=>x.id===h[1])) return renderEditor(h[1], 'edit'), null;
  if(h[0]==='versao' && REC(h[1])) return renderEditor(h[1], 'version'), null;
  if(h[0]==='r' && REC(h[1])) return renderRecipe(REC(h[1])), tabFor(LAST_LIST.replace(/^#\/?/,'').split('/')) || 'receitas';
  return 'redirect';
}
function route(){
  const h = parts();
  closeSheet(true); closeCook();
  if(h[0] && h[0]!=='r' && !['receitas','despensa','compras','calendario','ajustes','nova','editar','versao'].includes(h[0]) && REC(h[0])){ location.replace('#/r/' + h[0]); return }
  const tab = render();
  if(tab==='redirect'){ location.replace('#/'); return }
  setTabbar(tab);
  if(h[0]==='r' && h[2]==='preparo'){ openCook(REC(h[1]), Number(h[3]) || 0); return }
  if(h[0]!=='r' && !['nova','editar','versao'].includes(h[0])) LAST_LIST = location.hash || '#/';
  scrollTo(0,0);
}
function refresh(){ const y = scrollY; const tab = render(); if(tab!=='redirect') setTabbar(tab); scrollTo(0,y) }
addEventListener('hashchange', route);

/* =========================================================
   HOJE
   ========================================================= */
function planRow(p, noMeal){
  const c = REC(p.rid), s = status(c, cfgOf(c,p));
  return `<li><button class="cake-row" data-plan="${p.id}">${swatch(c)}<span class="txt"><b>${esc(c.name)}</b>
    <span>${portionTxt(c,p)}</span><span class="${s.ok ? 'okt' : s.swapOnly ? 'swap' : 'miss'}">${esc(statusShort(s))}</span></span>${ICON.chev}</button></li>`;
}
function renderToday(){
  document.title = 'Receitas';
  const t = todayIso(), plans = DB.plan.filter(p=>REC(p.rid));
  const todays = plans.filter(p=>p.date===t);
  const late = plans.filter(p=>p.date && p.date < t).sort((a,b)=>a.date.localeCompare(b.date));
  const week = [...Array(7)].map((_,i)=>shiftIso(t, i));
  const hasWeek = plans.some(p=>p.date > t && p.date <= week[6]);
  const live = todays.find(p=>resumeIdx(REC(p.rid))!=null);
  const hero = live || todays[0], rest = todays.filter(p=>p!==hero);
  const nBuy = buyCount(), nCan = hasPantry() ? ALL().filter(canMake).length : 0;
  const bg = c => tint(toneOf(c), .22);
  const art = c => illus(c, c.scale==='forma' ? SR(c).top : null);
  const tm = (c, p) => minTxt(totalMin(c, calc(c, p ? cfgOf(c,p) : undefined), topOf(c, p ? cfgOf(c,p) : undefined)));
  const kc = c => { const n = nutri(c); return n ? ` · ${n.kcal} kcal` : '' };
  const st = p => { const c = REC(p.rid); return status(c, cfgOf(c,p)) };
  // Sugestões pela hora: manhã e fim de tarde puxam lanches; almoço e jantar, refeições
  const meal = nowMeal(), want = meal==='cafe' || meal==='lanche' ? 'lan' : 'ref';
  const seed = +t.split('-').join('');
  const hash = s => { let h = seed; for(const ch of s) h = (h*31 + ch.charCodeAt(0)) % 1e9; return h };
  const sug = hasPantry() ? ALL().filter(c=>canMake(c) && !todays.some(p=>p.rid===c.id))
    .sort((a,b)=>(isKind(b,want) - isKind(a,want)) || (status(b).ok - status(a).ok) || hash(a.id) - hash(b.id)).slice(0,8) : [];
  const mini = (p, plan=true) => { const c = REC(p.rid), s = st(p);
    return `<button class="td-mini" ${plan ? `data-plan="${p.id}"` : ''}><span class="swatch sm" style="background:${bg(c)}" aria-hidden="true">${art(c)}</span><span class="txt"><b>${esc(c.name)}</b><small class="${s.ok ? 'okt' : s.swapOnly ? '' : 'miss'}">${tm(c,p)} · ${esc(statusShort(s))}</small></span>${ICON.chev}</button>` };
  const today = cap(new Date().toLocaleDateString('pt-BR', {weekday:'long', day:'numeric', month:'long'}));

  let heroH = '';
  if(hero){
    const c = REC(hero.rid), s = st(hero), going = resumeIdx(c)!=null;
    heroH = `<div class="td-k"><h2>${going ? 'Em preparo' : 'Próximo preparo'}</h2></div>
      <article class="td-hero"><button class="td-hb" data-plan="${hero.id}" aria-label="${esc(c.name)}: ajustar">
        <span class="art" style="background:${bg(c)}">${art(c)}${todays.length > 1 ? `<span class="td-tag">1 de ${todays.length} hoje</span>` : ''}</span>
        <span class="bd"><b>${esc(c.name)}</b><small>${tm(c,hero)} · ${portionTxt(c,hero)}${kc(c)}</small></span></button>
        <div class="td-hf"><div class="td-st ${s.ok ? 'ok' : s.swapOnly ? '' : 'miss'}"><span>${esc(statusShort(s))}</span>${s.ok || s.swapOnly ? '' : `<a class="link" href="#/compras">Ver compras</a>`}</div>
        <button class="btn primary block" data-cook="${hero.id}">${going ? `Continuar preparo` : 'Começar preparo'}</button></div></article>`;
  }
  const lateH = late.length ? `<section class="td-late"><p>Ficou para trás</p>${late.map(p=>`<div class="td-li">${mini(p)}<div class="td-acts"><button class="tbtn p" data-late="hoje" data-id="${p.id}">Fazer hoje</button><button class="tbtn" data-late="fiz" data-id="${p.id}">Já fiz</button><button class="tbtn" data-late="tirar" data-id="${p.id}">Tirar</button></div></div>`).join('')}</section>` : '';
  const weekH = hasWeek ? `<div class="td-k"><h2>Semana</h2><a href="#/calendario">Calendário</a></div>
    <div class="td-wk">${week.map((d,i)=>{ const ps = plansOn(d);
      return `<button data-wk="${d}" class="${i===0 ? 'on' : ''}" aria-label="${fmtD(d,{weekday:'long', day:'numeric'})}${ps.length ? `, ${ps.length} ${ps.length===1 ? 'receita' : 'receitas'}` : ''}"><small>${i===0 ? 'Hoje' : fmtD(d,{weekday:'short'}).slice(0,3)}</small><b>${+d.slice(8)}</b><span class="dt">${ps.slice(0,3).map(p=>`<i style="background:${toneOf(REC(p.rid))}"></i>`).join('')}</span></button>` }).join('')}</div>` : '';
  const nHome = Object.keys(DB.pantry).length;
  const qcard = (href, icon, title, n, label, none) => `<a href="${href}"><span class="hd"><span class="ic">${icon}</span><b>${title}</b>${ICON.chev}</span>${n ? `<span class="v"><em>${n}</em>${label}</span>` : `<span class="v none">${none}</span>`}</a>`;
  const quickH = `<div class="td-q">${qcard('#/compras', ICON.cart, 'Compras', nBuy, nBuy===1 ? 'item para comprar' : 'itens para comprar', 'Nada para comprar')}${qcard('#/despensa', ICON.pantry, 'Despensa', nHome, nHome===1 ? 'item em casa' : 'itens em casa', 'Nada marcado')}</div>`;
  const sugH = `<div class="td-k"><h2>Com o que tenho</h2>${sug.length ? '<button data-all>Ver todas</button>' : ''}</div>
    ${sug.length ? `<div class="td-strip">${sug.map(c=>`<a href="#/r/${c.id}"><span class="sw" style="background:${bg(c)}" aria-hidden="true">${art(c)}</span><b>${esc(c.name)}</b><small>${tm(c)}${kc(c)}</small></a>`).join('')}</div>`
      : `<a class="td-empty" href="#/despensa"><span class="ic">${ICON.pantry}</span><span><b>${hasPantry() ? 'Nada completo com o que tem' : 'O que tem em casa?'}</b><small>${hasPantry() ? 'Marque mais itens na Despensa para ver sugestões.' : 'Marque na Despensa e veja o que dá para fazer.'}</small></span>${ICON.chev}</a>`}`;
  const addH = `<button class="cal-new td-add" data-add="${t}">${ICON.plus}<span>${todays.length ? 'Adicionar receita hoje' : 'Planejar o que fazer hoje'}</span></button>`;

  // Sem nada planejado: sugestões no topo e só o atalho para planejar
  const planned = todays.length || late.length || hasWeek;
  $('#app').innerHTML = `<div class="wrap td">
    <header class="home-head"><div class="hh-row"><h1>Hoje</h1><a class="icon-btn" href="#/ajustes" aria-label="Ajustes">${ICON.gear}</a></div><p>${today}</p></header>
    ${planned
      ? `${heroH}${rest.length ? `<div class="td-k"><h2>Também hoje</h2></div>${rest.map(p=>mini(p)).join('')}` : ''}${addH}${lateH}${weekH}${quickH}${sugH}`
      : `${sugH}${addH}${quickH}`}
  </div>`;
  $('#app').onclick = e=>{
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.cook){ const pl = DB.plan.find(x=>x.id===b.dataset.cook); if(pl) startCook(REC(pl.rid), pl.id); return }
    if(b.dataset.add){ openAddSheet(b.dataset.add); return }
    if(b.dataset.all!=null){ RQ.now = true; RQ.q = ''; RQ.meal = 'all'; location.hash = '#/receitas'; return }
    if(b.dataset.wk){ CAL.view = 'week'; CAL.focus = b.dataset.wk; location.hash = '#/calendario'; return }
    if(b.dataset.late){
      const pl = DB.plan.find(x=>x.id===b.dataset.id); if(!pl) return;
      const c = REC(pl.rid), a = b.dataset.late;
      if(a==='hoje'){ pl.date = t; save(); refresh(); toast(`${c.name}: hoje`); return }
      const idx = DB.plan.indexOf(pl);
      const undo = snap => ()=>{ DB.plan.splice(idx, 0, pl); if(snap) DB.pantry = snap; save(); refresh() };
      DB.plan = DB.plan.filter(x=>x!==pl);
      if(a==='fiz'){ const cfg = cfgOf(c, pl), {snap} = deduct(c, calc(c, cfg), topOf(c, cfg)); save(); refresh(); toast('Feito. Despensa atualizada.', {label:'Desfazer', fn:undo(snap)}) }
      else { save(); refresh(); toast('Tirado do cardápio', {label:'Desfazer', fn:undo()}) }
      return;
    }
    if(b.dataset.plan){ const pl = DB.plan.find(x=>x.id===b.dataset.plan); if(pl) openPlanSheet(REC(pl.rid), pl.id) }
  };
}

/* =========================================================
   CALENDÁRIO
   ========================================================= */
const CAL = {view:'week', anchor:null, focus:null, sel:null};
function shiftIso(s, n){ const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d) }
function weekStart(s){ const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() - d.getDay()); return iso(d) }
const fmtD = (s, o) => new Date(s + 'T12:00:00').toLocaleDateString('pt-BR', o).replace('.', '');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const plansOn = s => DB.plan.filter(p=>p.date===s && REC(p.rid));
function marketTxt(short){
  const m = DB.market;
  if (!m.to) return 'de todo o cardápio';
  if (short && m.to !== todayIso()) return `até ${fmtD(m.to, {weekday:'short', day:'numeric', month:'short'}).replace(/\./g,'')}`;
  return `até ${lowerFirst(dayLabel(m.to, true))}`;
}
function renderCalendar(){
  document.title = 'Calendário';
  const t = todayIso(); CAL.anchor = CAL.anchor || t;
  let body = '';
  const dayName = d => d===t ? 'Hoje' : d===shiftIso(t,1) ? 'Amanhã' : cap(fmtD(d,{weekday:'long'}));
  const dayBlock = (d, opts={}) => { const ps = plansOn(d);
    return `<section class="cal-day ${d===t ? 'is-today' : ''}" id="d-${d}">
      <div class="cal-dh"><b>${dayName(d)}</b><span>${fmtD(d,{weekday: d===t || d===shiftIso(t,1) ? 'short' : undefined, day:'numeric', month:'short'}).replace(/\./g,'')}</span></div>
      ${ps.length ? `<ul class="cake-list">${ps.map(planRow).join('')}</ul>` : ''}
      <button class="cal-new" data-add="${d}">${ICON.plus}<span>${ps.length ? 'Adicionar outra receita' : 'Planejar receita'}</span></button>
    </section>` };
  if(CAL.view==='week'){
    const days = [...Array(7)].map((_,i)=>shiftIso(t, i));
    const undated = DB.plan.filter(p=>!p.date && REC(p.rid));
    body = days.map(d=>dayBlock(d)).join('')
      + (undated.length ? `<section class="cal-day"><div class="cal-dh"><b>Sem data</b></div><ul class="cake-list">${undated.map(planRow).join('')}</ul></section>` : '');
  } else {
    const first = CAL.anchor.slice(0,8) + '01', gs = weekStart(first);
    const month = cap(fmtD(first, {month:'long', year:'numeric'}));
    const cells = [...Array(42)].map((_,i)=>shiftIso(gs, i));
    const lastRow = cells.slice(35).every(d=>d.slice(0,7)!==first.slice(0,7)) ? 35 : 42;
    if(!CAL.sel || CAL.sel.slice(0,7)!==first.slice(0,7)) CAL.sel = t.slice(0,7)===first.slice(0,7) ? t : first;
    body = `<div class="cal-nav"><button class="icon-btn" data-mo="-1" aria-label="Mês anterior">${ICON.back}</button><b>${month}</b><button class="icon-btn flip" data-mo="1" aria-label="Próximo mês">${ICON.back}</button></div>
      <div class="mgrid">${['D','S','T','Q','Q','S','S'].map(x=>`<span class="mh">${x}</span>`).join('')}
      ${cells.slice(0, lastRow).map(d=>{ const ps = plansOn(d), out = d.slice(0,7)!==first.slice(0,7);
        return `<button class="mcell ${out ? 'out' : ''} ${d===t ? 'is-today' : ''} ${d < t ? 'is-past' : ''}" data-day="${d}" aria-pressed="${d===CAL.sel}" aria-label="${fmtD(d,{weekday:'long', day:'numeric', month:'long'})}${ps.length ? `, ${ps.length} ${ps.length===1 ? 'receita' : 'receitas'}` : ''}">
          <span class="mn">${+d.slice(8)}</span><span class="mdots">${ps.slice(0,3).map(p=>`<i style="background:${toneOf(REC(p.rid))}"></i>`).join('')}${ps.length > 3 ? '<em>+</em>' : ''}</span></button>` }).join('')}</div>
      ${dayBlock(CAL.sel)}`;
  }
  const nBuy = buyCount();
  $('#app').innerHTML = `<div class="wrap">
    <header class="home-head"><div class="hh-row"><h1>Calendário</h1></div></header>
    <div class="seg" role="tablist"><button role="tab" data-view="week" aria-selected="${CAL.view==='week'}">Próximos 7 dias</button><button role="tab" data-view="month" aria-selected="${CAL.view==='month'}">Mês</button></div>
    ${nBuy ? `<a class="cal-buy" href="#/compras">${ICON.cart}<span>${nBuy} ${nBuy===1 ? 'item' : 'itens'} para comprar</span>${ICON.chev}</a>` : ''}
    ${body}
  </div>`;
  if(CAL.focus){ const el = document.getElementById('d-' + CAL.focus); CAL.focus = null; if(el) setTimeout(()=>el.scrollIntoView({block:'start'}), 0) }
  $('#app').onclick = e=>{
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.plan){ const pl = DB.plan.find(x=>x.id===b.dataset.plan); if(pl) openPlanSheet(REC(pl.rid), pl.id); return }
    if(b.dataset.add){ openAddSheet(b.dataset.add); return }
    if(b.dataset.view){ CAL.view = b.dataset.view; return refresh() }
    if(b.dataset.mo){ const d = new Date(CAL.anchor.slice(0,8) + '15T12:00:00'); d.setMonth(d.getMonth() + +b.dataset.mo); CAL.anchor = iso(d); CAL.sel = null; return refresh() }
    if(b.dataset.day){ const d = b.dataset.day; if(d.slice(0,7)!==CAL.anchor.slice(0,7)) CAL.anchor = d; CAL.sel = d; const y = scrollY; renderCalendar(); scrollTo(0,y); return }
    if(b.dataset.act==='mkt') openMarketSheet();
  };
}

/* Filtro principal: receitas que dá para fazer com o que tem na despensa */
const hasPantry = () => Object.keys(DB.pantry).length > 0;
const canMake = c => { const s = status(c); return s.ok || s.swapOnly };
const nowChip = (on, attr) => `<button class="fchip now" ${attr}="now" aria-pressed="${on}">${ICON.pantry}Com o que tenho${hasPantry() ? '<span class="n"></span>' : ''}</button><span class="fdiv" aria-hidden="true"></span>`;
const setNowN = (root, base) => { const n = root.querySelector('.fchip.now .n'); if(n) n.textContent = base.filter(canMake).length };
const pantryHint = () => toast('Marque o que tem na Despensa', {label:'Abrir', fn:()=>{ closeSheet(true); location.hash = '#/despensa' }});

/* Adicionar receita num dia */
const AQ = {now:false, fav:false, t:{}};
function openAddSheet(day, meal){
  const st = {kind:'all', q:''};
  const anyF = () => AQ.now || AQ.fav || MORE_F.some(k=>AQ.t[k]);
  const row = c => { const s = status(c), sl = selos(c);
    return `<button class="pick" data-pick="${c.id}">${swatch(c,'sm')}<span class="txt"><b>${esc(c.name)}${isFav(c.id) ? `<i class="pk-fav">${ICON.heartOn}</i>` : ''}</b>${sl.length ? `<span class="sels-row">${sl.map(([k,l])=>`<i class="sel ${k}">${l}</i>`).join('')}</span>` : ''}<small class="${s.ok ? 'okt' : s.swapOnly ? '' : 'miss'}">${esc(statusShort(s))}</small></span>${ICON.plus}</button>` };
  const controls = el => {
    el.querySelector('#aflt').innerHTML = nowChip(AQ.now, 'data-af') + (DB.favs.length || AQ.fav ? `<button class="fchip fv" data-af="fav" aria-pressed="${AQ.fav}">${AQ.fav ? ICON.heartOn : ICON.heart}Favoritas</button>` : '')
      + MORE_F.map(k=>`<button class="fchip" data-at="${k}" aria-pressed="${!!AQ.t[k]}">${ICON.ok}${TAGDEF.find(x=>x[0]===k)[2]}</button>`).join('');
  };
  const list = el => {
    const q = plain(st.q.trim());
    let all = q ? ALL().filter(c=>plain(c.name).includes(q) || plain(CATN(c.cat)).includes(q) || c.ing.some(i=>plain(i.n).includes(q))) : ALL().filter(c=>isKind(c, st.kind));
    if(AQ.fav) all = favs().filter(c=>all.includes(c));
    MORE_F.filter(k=>AQ.t[k]).forEach(k=>{ all = all.filter(c=>hasTag(c,k)) });
    setNowN(el, all);
    if(AQ.now) all = all.filter(canMake);
    all = RQ.sort==='pad' ? [...all].sort((a,b)=>(status(b).ok?1:0) - (status(a).ok?1:0)) : sortRecipes(all);
    el.querySelector('#plist2').innerHTML = `<div class="res-n"><span>${all.length} ${all.length===1 ? 'receita' : 'receitas'}</span><label class="sort-btn">${ICON.sort}<span>${SORTS.find(x=>x[0]===RQ.sort)[1]}</span><select id="asort" aria-label="Ordenar por">${SORTS.map(([k,l])=>`<option value="${k}" ${RQ.sort===k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>${anyF() ? '<button class="tbtn sm" data-aclear>Limpar</button>' : ''}</div>`
      + `<div class="picks">${all.map(row).join('') || `<p class="empty">${AQ.now && !Object.keys(DB.pantry).length ? 'Marque o que tem em casa na Despensa para ver o que dá para fazer.' : 'Nenhuma receita com esses filtros.'}</p>`}</div>`;
    el.querySelector('#asort').onchange = e=>{ RQ.sort = e.target.value; DB.prefs.sort = RQ.sort; save(); list(el) };
  };
  openSheet(`<div class="sh-head"><h2>${day===todayIso() ? 'Hoje' : day===addDays(1) ? 'Amanhã' : cap(fmtD(day,{weekday:'long', day:'numeric', month:'short'}))}</h2><button class="sh-done" data-close>Fechar</button></div>
    <div class="sh-body">
      <div class="seg" id="ameal"><button data-kind="all" aria-pressed="true">Tudo</button>${KINDS.map(([k,l])=>`<button data-kind="${k}" aria-pressed="false">${l}</button>`).join('')}</div>
      <label class="search mt">${ICON.search}<input id="aq" type="search" placeholder="Buscar receita ou ingrediente" autocomplete="off"></label>
      <div class="fchips" id="aflt"></div>
      <div id="plist2"></div></div>`, el=>{
    controls(el); list(el);
    el.querySelector('#aq').oninput = e=>{ st.q = e.target.value; list(el) };
    el.addEventListener('click', e=>{
      const m = e.target.closest('[data-kind]');
      if(m){ st.kind = m.dataset.kind; el.querySelectorAll('#ameal button').forEach(x=>x.setAttribute('aria-pressed', x.dataset.kind===st.kind)); list(el); return }
      const f = e.target.closest('[data-af],[data-at],[data-aclear]');
      if(f){
        if(f.dataset.af==='now' && !AQ.now && !hasPantry()){ pantryHint(); return }
        if(f.dataset.af) AQ[f.dataset.af] = !AQ[f.dataset.af];
        else if(f.dataset.at) AQ.t[f.dataset.at] = !AQ.t[f.dataset.at];
        else { AQ.now = AQ.fav = false; AQ.t = {} }
        controls(el); list(el); return;
      }
      const p = e.target.closest('[data-pick]'); if(!p) return;
      const c = REC(p.dataset.pick), s = SR(c), cc = calc(c);
      const pl = {id:uid(), rid:c.id, date:day};
      if(c.scale==='forma'){ pl.pan = cc.pan.id; pl.top = s.top } else pl.serves = s.serves || c.serves;
      DB.plan.push(pl); save(); closeSheet(true); refresh();
      toast(`${c.name}: ${lowerFirst(dayLabel(day))}`);
    });
  }, {label:'Adicionar receita'});
}

/* Planejar o mercado: até qual dia a lista cobre */
function openMarketSheet(){
  const m = DB.market;
  const draw = el => {
    const inR = DB.plan.filter(p=>REC(p.rid) && inMarket(p));
    const n = shopData().rows.length;
    const days = [...Array(14)].map((_,i)=>addDays(i));
    el.querySelector('.sh-body').innerHTML = `
      <p class="cap" style="margin-top:0">Escolha até qual dia as compras devem durar. A lista soma as receitas desse período e desconta o que tem em casa.</p>
      <p class="sh-sub">Comprar para as refeições até</p>
      <div class="chiprow">${days.map(d=>`<button class="chip" data-to="${d}" aria-pressed="${m.to===d}">${dayLabel(d)}</button>`).join('')}<button class="chip" data-to="" aria-pressed="${!m.to}">Todo o cardápio</button></div>
      <div class="card mt"><div class="set-row"><span class="t"><b>Incluir receitas sem data</b></span><button class="switch" role="switch" aria-checked="${m.undated}" data-und aria-label="Incluir receitas sem data"></button></div></div>
      <p class="sh-sub">No período: ${inR.length} ${inR.length===1 ? 'receita' : 'receitas'}, ${n} ${n===1 ? 'item' : 'itens'} para comprar</p>
      ${inR.length ? `<div class="picks">${inR.sort((a,b)=>(a.date||'9').localeCompare(b.date||'9') ).map(p=>{ const c = REC(p.rid);
        return `<div class="pick static">${swatch(c,'sm')}<span class="txt"><b>${esc(c.name)}</b><small>${[p.date ? dayLabel(p.date) : 'Sem data'].join(', ')}</small></span></div>` }).join('')}</div>`
        : '<p class="empty">Nenhuma receita planejada nesse período. Adicione pelo calendário.</p>'}
`;
  };
  openSheet(`<div class="sh-head"><h2>Planejar o mercado</h2><button class="sh-done" data-close>Pronto</button></div><div class="sh-body"></div>`, el=>{
    draw(el);
    el.addEventListener('click', e=>{
      const b = e.target.closest('button'); if(!b) return;
      if(b.dataset.to!=null){ m.to = b.dataset.to || null; save(); draw(el) }
      else if(b.dataset.und!=null){ m.undated = !m.undated; save(); draw(el) }
    });
  }, {label:'Planejar o mercado', onClose:refresh});
}
const inMarket = p => !p.date ? DB.market.undated : (!DB.market.to || p.date <= DB.market.to);

/* ---------- Vou fazer (planejar) ---------- */
function openPlanSheet(c, planId){
  const pl = planId && DB.plan.find(x=>x.id===planId);
  const st = SR(c), cc0 = calc(c);
  const d = pl ? Object.assign({}, pl) : {date:todayIso()};
  if(c.scale!=='forma') d.serves = d.serves || st.serves || c.serves;
  else { d.pan = d.pan || cc0.pan.id; d.top = d.top || st.top }
  let dirty = false;
  // receita já no cardápio: cada mudança é salva na hora, sem botão Salvar
  const commit = () => { if(pl){ Object.assign(pl, d); save(); dirty = true } };
  const draw = el => {
    const s = status(c, cfgOf(c, d));
    el.querySelector('.sh-body').innerHTML = `
      <p class="sh-sub">Quando</p>
      <div class="chiprow">${[...new Set([...[...Array(14)].map((_,n)=>addDays(n)), ...(d.date && d.date >= todayIso() ? [d.date] : [])])].sort().map(x=>`<button class="chip" data-day="${x}" aria-pressed="${d.date===x}">${dayLabel(x)}</button>`).join('')}<button class="chip" data-day="" aria-pressed="${!d.date}">Sem data</button></div>
      <div class="card mt">${c.scale!=='forma'
        ? `<div class="set-row"><span class="t"><b>${hasMold(c) ? 'Quantidade' : 'Porções'}</b><small>${hasMold(c) ? moldTxt(DB.prefs.mold) : `A receita base rende ${servesTxt(c, c.serves)}.`}</small></span>
            <span class="stepper"><button data-sv="-1" ${d.serves <= stepOf(c) ? 'disabled' : ''} aria-label="Menos uma porção">−</button><span class="sv num">${servesTxt(c, d.serves)}</span><button data-sv="1" aria-label="Mais uma porção">+</button></span></div>`
        : `<div class="field"><label for="pl-pan">Forma</label><select id="pl-pan">${PANS.map(p=>`<option value="${p.id}" ${p.id===d.pan ? 'selected' : ''}>${p.n}</option>`).join('')}</select></div>
           <div class="field"><label for="pl-top">Cobertura</label><select id="pl-top">${TOPS.map(t=>`<option value="${t.id}" ${t.id===d.top ? 'selected' : ''}>${t.name}</option>`).join('')}</select></div>`}</div>
      <p class="cap">${s.ok ? 'Você tem tudo em casa.' : `${pl ? 'Na lista de compras' : 'Vão para a lista de compras'}: ${esc(join(missNames(s)))}.`}</p>
      ${pl ? `<button class="btn primary block" data-pl="cook">Começar preparo</button>
        <div class="sh-links"><a class="link" href="#/r/${c.id}">Ver receita</a><button class="tbtn danger" data-pl="del">Tirar do cardápio</button></div>`
        : `<button class="btn primary block" data-pl="save">Adicionar ao cardápio</button>`}`;
    const sp = el.querySelector('#pl-pan'), stp = el.querySelector('#pl-top');
    if(sp) sp.onchange = ()=>{ d.pan = sp.value; commit(); draw(el) };
    if(stp) stp.onchange = ()=>{ d.top = stp.value; commit(); draw(el) };
  };
  openSheet(`<div class="sh-head"><h2>${pl ? esc(c.name) : 'Vou fazer'}</h2><button class="sh-done" data-close>${pl ? 'Pronto' : 'Fechar'}</button></div><div class="sh-body"></div>`, el=>{
    draw(el);
    el.addEventListener('click', e=>{
      const b = e.target.closest('button'); if(!b) return;
      if(b.dataset.day!=null){ d.date = b.dataset.day || null; commit(); draw(el) }
      else if(b.dataset.sv){ d.serves = Math.max(stepOf(c), d.serves + b.dataset.sv * stepOf(c)); commit(); draw(el) }
      else if(b.dataset.pl==='save'){
        DB.plan.push(Object.assign({id:uid(), rid:c.id}, d));
        save(); closeSheet(true); refresh();
        toast(status(c, cfgOf(c,d)).ok ? 'Adicionado ao cardápio' : 'Adicionado. O que falta foi para a lista de compras.');
      }
      else if(b.dataset.pl==='del'){ DB.plan = DB.plan.filter(x=>x.id!==pl.id); save(); closeSheet(true); refresh(); toast('Tirado do cardápio') }
      else if(b.dataset.pl==='cook'){ closeSheet(true); startCook(c, pl.id) }
    });
  }, {label:'Vou fazer', onClose:()=>{ if(dirty){ refresh(); toast('Cardápio atualizado') } }});
}
function startCook(c, planId){
  const st = S(c);
  const pl = planId && DB.plan.find(x=>x.id===planId);
  if(pl){
    if(c.scale==='forma'){ st.mode = 'forma'; st.pan = pl.pan || st.pan; st.top = pl.top || st.top; st.panManual = false }
    else st.serves = pl.serves || st.serves;
  }
  st.planId = planId || null; save(); unlockAudio();
  location.hash = `#/r/${c.id}/preparo/${resumeIdx(c) ?? 0}`;
}

/* =========================================================
   RECEITAS
   ========================================================= */
const RQ = {q:'', meal:'all', now:false, fav:false, sort:(DB.prefs && SORTS_OK(DB.prefs.sort)) || 'pad', t:{}};
const MORE_F = ['rap','prot','pan','low','marm','sf','veg'];
function SORTS_OK(k){ return ['pad','tempo','falta','prot','carb','kcal','feitas','nome'].includes(k) ? k : null }
const SORTS = [['pad','Padrão','Ordem da categoria'],['tempo','Mais rápidas','Menor tempo total primeiro'],['falta','Falta menos','Menos ingredientes para comprar'],['prot','Mais proteína','Por porção, estimado'],['carb','Menos carboidrato','Por porção, estimado'],['kcal','Menos calorias','Por porção, estimado'],['feitas','Mais feitas','Pelo seu histórico'],['nome','A a Z','Ordem alfabética']];
function sortRecipes(list){
  const k = RQ.sort, key = {
    tempo: c=>totalMin(c, calc(c), topOf(c)),
    falta: c=>{ const s = status(c); return s.miss.length + s.short.length },
    prot: c=>{ const n = nutri(c); return n ? -n.p : 1e9 },
    carb: c=>{ const n = nutri(c); return n ? n.c : 1e9 },
    kcal: c=>{ const n = nutri(c); return n ? n.kcal : 1e9 },
    feitas: c=>{ const h = hist(c.id); return h.length ? -(h.length*1e13 + h[h.length-1].at) : 1e15 }
  }[k];
  if(k==='nome') return [...list].sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
  if(!key) return list;
  const m = new Map(list.map(c=>[c, key(c)]));
  return [...list].sort((a,b)=>m.get(a) - m.get(b));
}
const sortBtn = () => `<button class="sort-btn" data-sort>${ICON.sort}${SORTS.find(x=>x[0]===RQ.sort)[1]}</button>`;
function openSortSheet(){
  openSheet(`<div class="sh-head"><h2>Ordenar por</h2><button class="sh-done" data-close>Fechar</button></div>
    <div class="sh-body"><div class="opts">${SORTS.map(([k,l,d])=>`<button class="opt" data-so="${k}" aria-pressed="${RQ.sort===k}"><span class="ot"><b>${l}</b><small>${d}</small></span><span class="radio"></span></button>`).join('')}</div></div>`, el=>{
    el.addEventListener('click', e=>{ const b = e.target.closest('[data-so]'); if(!b) return; RQ.sort = b.dataset.so; DB.prefs.sort = RQ.sort; save(); closeSheet(true); refresh() });
  }, {label:'Ordenar'});
}
document.addEventListener('click', e=>{ if(e.target.closest('[data-sort]')){ e.preventDefault(); openSortSheet() } });
function recRow(c, sub){
  const s = status(c);
  const f = isFav(c.id);
  return `<li class="rec-li"><a class="cake-row" href="#/r/${c.id}">${swatch(c)}<span class="txt"><b>${esc(c.name)}</b>
    <span>${sub || minTxt(totalMin(c, calc(c), topOf(c))) + (nutri(c) ? ` · ${nutri(c).kcal} kcal${c.scale==='forma' ? '/fatia' : ''}` : '') + (histMeta(c.id) ? ', feita ' + histMeta(c.id) : '')}</span>${sub || !selos(c).length ? '' : `<span class="sels-row">${selos(c).map(([k,l])=>`<i class="sel ${k}">${l}</i>`).join('')}</span>`}
    <span class="${s.ok ? 'okt' : s.swapOnly ? 'swap' : 'miss'}">${esc(statusShort(s))}</span></span>${ICON.chev}</a><button class="row-fav" data-favtog="${c.id}" aria-pressed="${f}" aria-label="${f ? 'Tirar ' + esc(c.name) + ' das favoritas' : 'Favoritar ' + esc(c.name)}">${f ? ICON.heartOn : ICON.heart}</button></li>`;
}
function askFav(c){
  if(!isFav(c.id)){ toggleFav(c); refresh(); return }
  openSheet(`<div class="sh-head"><h2>Tirar das favoritas?</h2><button class="sh-done" data-close>Cancelar</button></div>
    <div class="sh-body"><p class="cap" style="margin-top:0">${esc(c.name)} sai da lista de favoritas. A receita continua no app.</p>
      <button class="btn primary block danger-bg" data-unfav>Tirar das favoritas</button></div>`, el=>{
    el.addEventListener('click', e=>{ if(e.target.closest('[data-unfav]')){ closeSheet(true); toggleFav(c); refresh() } });
  }, {label:'Tirar das favoritas'});
}
document.addEventListener('click', e=>{
  const b = e.target.closest('[data-favtog]'); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  const c = REC(b.dataset.favtog); if(c) askFav(c);
}, true);
/* Filtros da aba Receitas: valem para a lista geral e para cada seção (estado em RQ) */
const rqAny = () => RQ.fav || RQ.now || RQ.meal!=='all' || MORE_F.some(k=>RQ.t[k]);
function rqApply(list, withNow=true){
  list = list.filter(c=>isKind(c, RQ.meal));
  if(RQ.fav) list = list.filter(c=>isFav(c.id));
  MORE_F.filter(k=>RQ.t[k]).forEach(k=>{ list = list.filter(c=>hasTag(c,k)) });
  return withNow && RQ.now ? list.filter(canMake) : list;
}
const nRec = n => `${n} ${n===1 ? 'receita' : 'receitas'}`;
function renderRecipes(cat){
  const all = ALL(), sec = cat==='minhas' ? {id:'minhas', n:'Minhas receitas'} : cat==='todas' ? {id:'todas', n:'Todas as receitas'} : cat ? CATS.find(k=>k.id===cat) : null;
  if(cat && !sec && cat!=='favoritas') return (location.hash = '#/receitas'), undefined;
  if(cat==='favoritas'){ RQ.fav = true; history.replaceState(null, '', '#/receitas/todas'); return renderRecipes('todas') }
  const inSec = !sec ? all : sec.id==='minhas' ? customs() : sec.id==='todas' ? all : all.filter(c=>c.cat===sec.id);
  document.title = sec ? sec.n : 'Receitas';
  $('#app').innerHTML = `<div class="wrap">
    ${sec ? `<header class="sub-head"><a class="back" href="#/receitas">${ICON.back}Receitas</a><h1>${sec.n}</h1></header>`
      : `<header class="home-head"><div class="hh-row"><h1>Receitas</h1><a class="icon-btn" href="#/nova" aria-label="Nova receita">${ICON.plus}</a></div></header>
    <label class="search">${ICON.search}<input id="rq" type="search" placeholder="Buscar receita ou ingrediente" value="${esc(RQ.q)}" autocomplete="off" enterkeyhint="search"></label>`}
    <div class="seg rmeal" id="rmeal" role="group" aria-label="Tipo"></div>
    <div class="fchips" id="rflt" role="group" aria-label="Filtros"></div>
    <div id="res"></div>
  </div>`;
  const chips = () => {
    $('#rmeal').innerHTML = `<button data-meal="all" aria-pressed="${RQ.meal==='all'}">Tudo</button>${KINDS.map(([k,l])=>`<button data-meal="${k}" aria-pressed="${RQ.meal===k}">${l}</button>`).join('')}`;
    $('#rflt').innerHTML = nowChip(RQ.now, 'data-f') + (DB.favs.length || RQ.fav ? `<button class="fchip fv" data-f="fav" aria-pressed="${RQ.fav}">${RQ.fav ? ICON.heartOn : ICON.heart}Favoritas</button>` : '')
      + MORE_F.map(k=>`<button class="fchip" data-t="${k}" aria-pressed="${!!RQ.t[k]}">${ICON.ok}${TAGDEF.find(x=>x[0]===k)[2]}</button>`).join('');
  };
  const clearB = (cls='tbtn sm') => rqAny() ? `<button class="${cls}" data-clear>${cls==='tbtn sm' ? 'Limpar' : 'Limpar filtros'}</button>` : '';
  const emptyTxt = () => RQ.now && !hasPantry() ? 'Marque o que você tem na Despensa para ver o que dá para fazer.'
    : RQ.now ? 'Nenhuma receita dá para fazer só com o que está na despensa, com esses filtros.' : 'Nenhuma receita com esses filtros.';
  const listH = list => list.length
    ? `<p class="res-n"><span>${nRec(list.length)}</span>${sortBtn()}${clearB()}</p><ul class="cake-list">${sortRecipes(list).map(c=>recRow(c)).join('')}</ul>`
    : `<div class="empty-card"><p>${sec && !inSec.length ? 'Nenhuma receita aqui ainda.' : emptyTxt()}</p>${clearB('btn secondary')}</div>`;
  const results = () => {
    const q = !sec && plain((RQ.q || '').trim());
    let base = inSec;
    if(q) base = base.filter(c=>plain(c.name).includes(q) || plain(c.desc).includes(q) || plain(CATN(c.cat)).includes(q) || c.ing.some(i=>plain(i.n).includes(q)));
    setNowN($('#rflt'), rqApply(base, false));
    const list = rqApply(base);
    if(sec || q){ $('#res').innerHTML = listH(list) + (sec && sec.id!=='todas' ? `<a class="btn secondary block new-btn" href="#/nova">${ICON.plus}Nova receita</a>` : ''); return }
    // Seções: só as que têm receita com os filtros; o número mostra quantas sobram
    const f = rqAny(), mine = customs();
    const card = (href, tone, icon, name, pool) => { const n = rqApply(pool).length;
      return f && !n ? '' : `<a class="catc" href="${href}" style="--tone:${tone}"><span class="ci">${icon}</span><b>${name}</b><small>${f ? `${n} de ${pool.length}` : nRec(n)}</small></a>` };
    const cards = CATS.map(k=>{ const ic = REC(CAT_ICON[k.id]); return card(`#/receitas/${k.id}`, k.tone, ic ? illus(ic, ic.tops[0]) : '', k.n, all.filter(c=>c.cat===k.id)) }).join('')
      + (mine.length ? card('#/receitas/minhas', '#C9B79C', `<svg viewBox="0 0 64 64">${ILL.GENERIC('#C9B79C')}</svg>`, 'Minhas receitas', mine) : '');
    $('#res').innerHTML = !f ? `<div class="cats">${cards}</div><a class="btn secondary block new-btn" href="#/nova">${ICON.plus}Nova receita</a>`
      : list.length ? `<p class="res-n"><span>${nRec(list.length)}</span><a class="link" href="#/receitas/todas">Ver em lista</a>${clearB()}</p><div class="cats">${cards}</div>`
      : `<div class="empty-card"><p>${emptyTxt()}</p>${clearB('btn secondary')}</div>`;
  };
  chips(); results();
  if(!sec) $('#rq').oninput = e=>{ RQ.q = e.target.value; results() };
  const onF = e=>{
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.meal) RQ.meal = b.dataset.meal;
    else if(b.dataset.f==='now' && !RQ.now && !hasPantry()){ pantryHint(); return }
    else if(b.dataset.f) RQ[b.dataset.f] = !RQ[b.dataset.f];
    else if(b.dataset.t) RQ.t[b.dataset.t] = !RQ.t[b.dataset.t];
    else if(b.dataset.clear!=null){ RQ.now = RQ.fav = false; RQ.t = {}; RQ.meal = 'all' }
    else return;
    const sl = $('#rflt').scrollLeft; chips(); $('#rflt').scrollLeft = sl; results();
  };
  $('#app').onclick = null;
  ['#rmeal','#rflt','#res'].forEach(sel=>$(sel).onclick = onF);
}
function renderCategory(cat){ return renderRecipes(cat) }

/* =========================================================
   RECEITA
   ========================================================= */
const OPEN_SUB = new Set();
let CONFIRM = null;
function subFor(i, topId){ const p = pid(i, topId), sub = SUBS[p]; return sub && (i.u==='g' || i.u==='ml' || i.u==='un') ? sub : null }
function subUI(key, i, k, topId){
  const sub = subFor(i, topId); if(!sub) return '';
  const open = OPEN_SUB.has(key);
  return `<button class="sub-btn" data-sub="${key}" aria-expanded="${open}">${open ? 'Ocultar troca' : 'Não tem? Veja a troca'}</button>${open ? `<p class="sub-txt">${sub.txt(roundQ(i.q*k))}</p>` : ''}`;
}
/* Checklist do preparo */
function ingRow(g, i, k, st, topId){
  const r = fmt(i,k), key = g + i.id, on = !!st.checks[key];
  return `<div class="ing-row">
    <button class="ing" role="checkbox" aria-checked="${on}" data-chk="${key}">
      <span class="box">${ICON.check}</span>
      <span class="iname">${esc(i.n)}${i.opt ? ' <em>opcional</em>' : ''}</span>
      <span class="iq"><b>${qMain(i,r)}</b>${r.hint ? `<small>${r.hint}</small>` : ''}</span>
    </button>${subUI(key, i, k, topId)}</div>`;
}
function ingList(c, cc, top, st){
  const grp = c.scale==='forma' ? 'Massa' : 'Ingredientes';
  return `<div class="grp">${grp}</div>${c.ing.map(i=>ingRow('m', i, cc.f, st, null)).join('')}`
    + (top && top.ing.length ? `<div class="grp">Cobertura <small>${top.name}</small></div>${top.ing.map(i=>ingRow('c', i, cc.ft, st, top.id)).join('')}` : '');
}
/* Lista com status da despensa (tela da receita) */
function haveRow(g, i, k, topId){
  const r = fmt(i,k), key = g + i.id, p = pid(i, topId), h = p && DB.pantry[p];
  let cls = 'na', note = '';
  if(p){
    if(!h){ cls = 'miss'; note = 'Falta' }
    else { cls = 'have'; const u = punit(p); if(h.q > 0 && u===i.u){ const need = u==='un' ? Math.round(i.q*k) : i.q*k*.95; if(need > h.q){ cls = 'miss'; note = `Tem ${qtyTxt(p, h.q)}` } } }
  }
  return `<div class="ing-row"><div class="ing">
      <span class="box ${cls}" ${cls==='have' ? 'aria-label="Tem em casa"' : cls==='miss' ? 'aria-label="Falta"' : ''}>${cls==='have' ? ICON.check : ''}</span>
      <span class="iname">${esc(i.n)}${i.opt ? ' <em>opcional</em>' : ''}${note ? `<span class="inote">${note}</span>` : ''}</span>
      <span class="iq"><b>${qMain(i,r)}</b>${r.hint ? `<small>${r.hint}</small>` : ''}</span>
    </div>${subUI(key, i, k, topId)}</div>`;
}
function ingClick(b, c){
  const st = S(c);
  if(b.dataset.chk){ st.checks[b.dataset.chk] = !st.checks[b.dataset.chk]; save(); return true }
  if(b.dataset.sub){ const k = b.dataset.sub; OPEN_SUB.has(k) ? OPEN_SUB.delete(k) : OPEN_SUB.add(k); return true }
  return false;
}
const noteCall = note => note ? `<div class="note-call"><b>Sua nota</b><p>${esc(note)}</p></div>` : '';
function fitNote(cc){
  const pct = Math.round(cc.fill*100), s = cc.suggested;
  if(cc.fill >= .88 && cc.fill <= 1.12) return `<div class="fit"><span class="dot"></span><span>Medida certa para esta forma.</span></div>`;
  const msg = cc.fill < .88 ? `Massa pouca para esta forma (${pct}% do ideal): o bolo fica baixo e resseca.` : `Massa demais para esta forma (${pct}% do ideal): pode transbordar e ficar cru no centro.`;
  return `<div class="fit warn"><span class="dot"></span><span>${msg}${s && s.id!==cc.pan.id ? ` <button class="link" data-pan="${s.id}">Usar ${lowerFirst(s.n)}</button>` : ''}</span></div>`;
}
function backTarget(c){
  const h = LAST_LIST.replace(/^#\/?/,'').split('/');
  if(!LAST_LIST || h[0]==='r') return ['#/receitas/' + c.cat, CATN(c.cat)];
  if(!h[0]) return ['#/', 'Hoje'];
  if(h[0]==='despensa') return [LAST_LIST, 'Despensa'];
  if(h[0]==='calendario') return ['#/calendario', 'Calendário'];
  if(h[0]==='receitas') return [LAST_LIST, h[1] ? (h[1]==='minhas' ? 'Minhas receitas' : h[1]==='favoritas' ? 'Favoritas' : CATN(h[1])) : 'Receitas'];
  return ['#/', 'Hoje'];
}
function renderRecipe(c){
  const st = SR(c), cc = calc(c), top = topOf(c);
  document.title = title(c);
  const steps = buildSteps(c, cc, top), plans = DB.plan.filter(p=>p.rid===c.id);
  const [backHref, backLbl] = backTarget(c);
  const s = status(c);
  const nu = nutri(c), sl = nu ? selos(c) : [];
  const cell = (l, v) => `<span><b class="num">${v}</b><small>${l}</small></span>`;
  const nCells = wide => nu ? [cell('kcal', nu.kcal), cell('proteína', nu.p + ' g'), cell(wide ? 'carboidrato' : 'carbo', nu.c + ' g')] : [];
  const fRows = c.scale==='forma'
    ? [[cell('Forno' + (cc.dial!==c.temp ? ', ajustado' : ''), cc.dial + ' °C'), cell('Assar', `${cc.time[0]}–${cc.time[1]} min`), cell('Total', minTxt(totalMin(c, cc, top)))], nCells(true)]
    : [[cell('Tempo', minTxt(c.time)), ...(c.oven ? [cell('Forno' + (cc.dial!==c.oven.temp ? ', ajust.' : ''), cc.dial + ' °C')] : []), ...nCells(false)]];
  const facts = `${sl.length ? `<span class="sels">${sl.map(([k,l])=>`<i class="sel ${k}">${l}</i>`).join('')}</span>` : ''}
    <div class="rfacts">${fRows.filter(r=>r.length).map(r=>`<div class="rf-row">${r.join('')}</div>`).join('')}</div>
    ${nu ? `<p class="rf-cap">Valores estimados por ${nu.per}${c.scale==='forma' ? ' (forma 20×30 em 15 fatias)' : ''}.</p>` : ''}`;
  let cfgCard = '';
  if(c.scale==='forma'){
    let panSub = '';
    if(st.mode==='ing' && st.amt && cc.baseIng){ const b = cc.baseIng; panSub = `Pelo que você tem: ${b.u==='un' ? nf(st.amt) + ' ' + lowerFirst(shortName(b.n)) : nf(st.amt) + ' ' + b.u + ' de ' + lowerFirst(shortName(b.n))}` }
    const fitWarn = st.mode==='ing' && st.amt && (cc.fill < .88 || cc.fill > 1.12)
      ? `<div class="fitline warn"><span class="dot"></span><span>${cc.fill < .88 ? 'Massa pouca para esta forma.' : 'Massa demais para esta forma.'} Toque em Forma para ver a sugestão.</span></div>` : '';
    cfgCard = `<div class="card cfg">
      <button class="cfg-row" data-act="pan"><span class="k">Forma</span><span class="v">${cc.pan.n}${panSub ? `<small>${esc(panSub)}</small>` : ''}</span>${ICON.chev}</button>${fitWarn}
      <button class="cfg-row" data-act="top"><span class="k">Cobertura</span><span class="v">${top.name}</span>${ICON.chev}</button></div>`;
  }
  const step = `<span class="stepper pz"><button data-sv="-1" ${cc.serves <= stepOf(c) ? 'disabled' : ''} aria-label="Menos uma porção">−</button><span class="sv num">${servesTxt(c, cc.serves)}</span><button data-sv="1" aria-label="Mais uma porção">+</button></span>`;
  if(cc.mold) cfgCard = `<div class="card cfg">
      <div class="cfg-row"><span class="k">Quantidade</span><span class="v"></span>${step}</div>
      <button class="cfg-row" data-act="mold"><span class="k">Forma</span><span class="v">${moldTxt(cc.mold)}<small>${kgTxt(cc.each)} de massa crua em cada, ${kgTxt(cc.each*cc.serves)}\u00a0no\u00a0total</small></span>${ICON.chev}</button></div>`;
  const pz = c.scale==='forma' || cc.mold ? '' : step;
  const planCard = plans.length ? `<div class="plan-card"><span><b>No cardápio:</b> ${plans.map(p=>p.date ? dayLabel(p.date) : 'sem data').join('; ')}</span><button class="tbtn" data-act="editplan">Alterar</button></div>` : '';

  let body = '';
  if(st.tab==='ing'){
    body = `<p class="istat ${s.ok ? 'okt' : s.swapOnly ? '' : 'miss'}">${s.ok ? 'Você tem tudo em casa.' : esc(statusTxt(s)) + '.'}</p>
      <div class="grp ing-h"><span>${c.scale==='forma' ? 'Massa' : 'Ingredientes'}</span>${pz}</div>${c.ing.map(i=>haveRow('m', i, cc.f, null)).join('')}
      ${top && top.ing.length ? `<div class="grp">Cobertura <small>${top.name}</small></div>${top.ing.map(i=>haveRow('c', i, cc.ft, top.id)).join('')}` : ''}
      <p class="cap">O status vem da sua despensa. ${plans.length ? 'O que falta já está na lista de compras.' : 'Ao tocar em Vou fazer, o que falta vai para a lista de compras.'}</p>`;
  } else if(st.tab==='prep'){
    body = `${!pz ? '' : `<div class="grp ing-h"><span>Quantidades para</span>${pz}</div>`}${noteCall(st.note)}<ol class="steps">${steps.map((x,n)=>`<li><span class="n">${n+1}</span><span class="ph">${x.ph}</span><h3>${esc(x.t)}</h3>${(a=>a.length > 1 ? `<ol class="acts">${a.map(t=>`<li>${t}</li>`).join('')}</ol>` : `<p>${x.d}</p>`)(splitActs(x.d))}${x.timer ? `<span class="t">${x.bake ? 'Timer de forno' : 'Timer'}: ${durLabel(x.timer)}</span>` : ''}</li>`).join('')}</ol>
      ${c.tips && c.tips.length ? `<div class="tips"><h3>Para acertar</h3><ul>${c.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}`;
  } else {
    const h = hist(c.id).slice().reverse();
    body = `<div class="notes"><label class="lbl" for="note">Nota fixa</label>
        <p class="cap">Aparece no preparo, nos passos Separe tudo e Asse.</p>
        <textarea id="note" placeholder="Ex.: meu forno precisou de 5 minutos a mais.">${esc(st.note)}</textarea>
        <p class="cap" id="note-at">${st.noteAt ? 'Salva em ' + new Date(st.noteAt).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}) : 'Salva automaticamente.'}</p></div>
      <h3 class="h3">Histórico</h3>
      ${h.length ? h.map(e=>`<div class="hist">
          <div class="h-top"><b>${new Date(e.at).toLocaleDateString('pt-BR',{day:'numeric',month:'short',year:'numeric'})}</b>${e.rating ? `<span class="mini-stars" aria-label="${e.rating} de 5">${'★'.repeat(e.rating)}<i>${'★'.repeat(5-e.rating)}</i></span>` : ''}</div>
          <p class="cap">${e.pan ? 'Forma ' + lowerFirst(PAN(e.pan).n) : servesTxt(c, e.serves || '?') + (e.mold ? `, forma ${moldTxt(e.mold)}` : '')}${e.top && e.top!=='nenhuma' ? ', ' + lowerFirst(TOP(e.top).name) : ''}${e.actual ? `, forno ${e.actual} min` : ''}</p>
          ${e.note ? `<p>${esc(e.note)}</p>` : ''}
          ${e.photo ? `<button class="h-ph" data-photo="${e.id}" aria-label="Ver foto"><img data-ph="${e.id}" alt=""></button>` : ''}
          <button class="tbtn sm" data-del="${e.id}">${CONFIRM===e.id ? 'Toque de novo para apagar' : 'Apagar'}</button></div>`).join('')
        : `<p class="empty">Ao concluir o preparo, registre como ficou. O que você fez aparece aqui.</p>`}`;
  }
  const resume = resumeIdx(c)!=null;
  const cookBan = resume ? `<div class="plan-card"><span><b>Preparo em andamento:</b> passo ${st.cookAt+1} de ${steps.length}</span><button class="tbtn" data-act="drop">Abandonar</button></div>` : '';
  $('#app').innerHTML = `
  <header class="ch"><div class="wrap">
    <div class="ch-nav"><a class="back" href="${backHref}">${ICON.back}${esc(backLbl)}</a>
      <span class="ch-acts">${c.custom ? `<a class="icon-btn ver-btn" href="#/editar/${c.id}" aria-label="Editar receita" title="Editar receita">${ICON.edit}</a>` : `<a class="icon-btn ver-btn" href="#/versao/${c.id}" aria-label="Criar minha versão" title="Criar minha versão">${ICON.version}</a>`}<button class="icon-btn share-btn" data-act="share" aria-label="Compartilhar receita" title="Compartilhar receita">${ICON.share}</button><button class="icon-btn fav-btn" data-act="fav" aria-pressed="${isFav(c.id)}" aria-label="${isFav(c.id) ? 'Tirar das favoritas' : 'Favoritar'}">${isFav(c.id) ? ICON.heartOn : ICON.heart}</button></span></div>
    <div class="rhero" style="background:${tint(toneOf(c), .22)}" aria-hidden="true">${illus(c, c.scale==='forma' ? st.top : null)}</div>
    <div class="ch-title"><h1>${esc(title(c))}</h1>${c.desc ? `<p>${esc(c.desc)}</p>` : ''}</div>
    ${facts}
  </div></header>
  <main class="wrap">
    ${cfgCard}${cookBan}${planCard}
    <nav class="tabs"><div class="seg" role="tablist">
      <button role="tab" data-tab="ing" aria-selected="${st.tab==='ing'}">Ingredientes</button>
      <button role="tab" data-tab="prep" aria-selected="${st.tab==='prep'}">Preparo</button>
      <button role="tab" data-tab="note" aria-selected="${st.tab==='note'}">Notas${hist(c.id).length ? ` (${hist(c.id).length})` : ''}</button>
    </div></nav>
    ${body}
    <div class="spacer"></div>
  </main>
  <div class="cta-bar"><div class="cta-row">
    <button class="btn secondary" data-act="plan">${plans.length ? 'Fazer de novo' : 'Vou fazer'}</button>
    <button class="btn primary" data-act="cook">${resume ? 'Continuar preparo' : 'Começar preparo'}</button>
  </div></div>`;
  bindRecipe(c);
  loadPhotos();
}
function bindRecipe(c){
  const app = $('#app');
  app.onclick = e=>{
    const b = e.target.closest('button'); if(!b) return;
    const st = S(c);
    if(b.dataset.sub){ ingClick(b,c); return refresh() }
    if(b.dataset.photo){ const im = b.querySelector('img'); if(im && im.src) viewPhoto(im.src); return }
    if(b.dataset.tab){ st.tab = b.dataset.tab; CONFIRM = null; save(); return refresh() }
    if(b.dataset.sv){ st.serves = Math.max(stepOf(c), (st.serves || c.serves) + b.dataset.sv * stepOf(c)); save(); return refresh() }
    if(b.dataset.del){
      if(CONFIRM===b.dataset.del){ DB.history = DB.history.filter(e=>e.id!==b.dataset.del); PH.del(b.dataset.del).catch(()=>{}); CONFIRM = null; toast('Registro apagado') }
      else CONFIRM = b.dataset.del;
      save(); return refresh();
    }
    switch(b.dataset.act){
      case 'fav': askFav(c); break;
      case 'share': shareRecipe(c); break;
      case 'pan': openPanSheet(c); break;
      case 'mold': openMoldSheet(); break;
      case 'top': openTopSheet(c); break;
      case 'plan': openPlanSheet(c); break;
      case 'drop': abandonCook(c); refresh(); break;
      case 'editplan': { const pl = DB.plan.find(p=>p.rid===c.id); if(pl) openPlanSheet(c, pl.id); break }
      case 'cook': {
        const t = todayIso();
        const pl = DB.plan.filter(p=>p.rid===c.id).sort((a,b)=>(a.date||'9').localeCompare(b.date||'9'))[0];
        startCook(c, pl && (!pl.date || pl.date <= addDays(1)) ? pl.id : null); break;
      }
    }
  };
  const note = $('#note');
  if(note){
    let t;
    note.oninput = ()=>{ clearTimeout(t); t = setTimeout(()=>{ const st = S(c); st.note = note.value; st.noteAt = Date.now(); save(); const p = $('#note-at'); if(p) p.textContent = 'Salva em ' + new Date(st.noteAt).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}) }, 400) };
  }
}
function openPanSheet(c){
  const draw = el => {
    const st = S(c), cc = calc(c, st), opts = c.ing.filter(scalable), b = cc.baseIng;
    el.querySelector('.sh-body').innerHTML = `
      <div class="seg" role="group" aria-label="Calcular a partir de">
        <button data-mode="forma" aria-pressed="${st.mode==='forma'}">Pela forma</button>
        <button data-mode="ing" aria-pressed="${st.mode==='ing'}">Pelo que tenho</button>
      </div>
      ${st.mode==='ing' ? `<div class="card mt">
          <div class="field"><label for="base">Ingrediente</label>
            <select id="base">${opts.map(i=>`<option value="${i.id}" ${b && i.id===b.id ? 'selected' : ''}>${esc(shortName(i.n) || i.n)}</option>`).join('')}</select></div>
          <div class="field"><label for="amt">Quantidade</label>
            <span class="amt"><input id="amt" inputmode="decimal" enterkeyhint="done" value="${st.amt ? numTxt(st.amt) : ''}" placeholder="${b ? nf(b.u==='un' ? Math.round(b.q) : b.q) : ''}"><span>${b ? b.u : ''}</span></span></div>
        </div>
        ${st.amt ? fitNote(cc) : '<p class="cap">Informe quanto você tem: o app calcula o resto e sugere a forma.</p>'}` : ''}
      <p class="sh-sub">${st.mode==='ing' ? 'Forma' : 'Escolha a forma'}</p>
      <div class="opts">${PANS.map(p=>`<button class="opt" data-pan="${p.id}" aria-pressed="${p.id===cc.pan.id}"><span>${p.n}</span>${st.mode==='ing' && st.amt && cc.suggested && p.id===cc.suggested.id ? '<span class="tag">Sugerida</span>' : ''}<span class="radio"></span></button>`).join('')}</div>`;
    const base = el.querySelector('#base'), amt = el.querySelector('#amt');
    if(base) base.onchange = ()=>{ st.base = base.value; st.amt = null; st.panManual = false; save(); draw(el) };
    if(amt){ amt.onchange = ()=>{ const v = num(amt.value); st.amt = v > 0 ? v : null; st.panManual = false; save(); draw(el) }; amt.onkeydown = e=>{ if(e.key==='Enter') amt.blur() } }
  };
  openSheet(`<div class="sh-head"><h2>Forma</h2><button class="sh-done" data-close>Pronto</button></div><div class="sh-body"></div>`, el=>{
    draw(el);
    el.addEventListener('click', e=>{
      const b = e.target.closest('button'); if(!b) return; const st = S(c);
      if(b.dataset.mode){ st.mode = b.dataset.mode; st.panManual = false; save(); draw(el) }
      else if(b.dataset.pan){ st.pan = b.dataset.pan; if(st.mode==='ing'){ st.panManual = true; save(); draw(el) } else { save(); closeSheet() } }
    });
  }, {label:'Forma', onClose:refresh});
}
/* Forma do panetone: uma só para todas as receitas de panetone */
function openMoldSheet(){
  const draw = el => {
    const m = DB.prefs.mold;
    el.querySelector('.sh-body').innerHTML = `
      <div class="opts">${MOLDS.map((x,n)=>`<button class="opt" data-mold="${n}" aria-pressed="${x.d===m.d && x.h===m.h}"><span class="ot"><b>${x.n}</b><small>${x.n===moldTxt(x) ? '' : moldTxt(x) + ', '}${kgTxt(moldG(x))} de massa crua</small></span><span class="radio"></span></button>`).join('')}</div>
      <p class="sh-sub">Outra medida</p>
      <div class="card">
        <div class="field"><label for="mold-d">Diâmetro</label><span class="amt"><input id="mold-d" inputmode="decimal" enterkeyhint="done" value="${numTxt(m.d)}"><span>cm</span></span></div>
        <div class="field"><label for="mold-h">Altura</label><span class="amt"><input id="mold-h" inputmode="decimal" enterkeyhint="done" value="${numTxt(m.h)}"><span>cm</span></span></div>
      </div>
      <p class="cap">${kgTxt(moldG(m))} de massa crua em cada panetone. Vale para todas as receitas de panetone.</p>`;
    [['d',5,30],['h',4,25]].forEach(([k,lo,hi])=>{
      const i = el.querySelector('#mold-' + k);
      i.onchange = ()=>{ const v = num(i.value); if(v >= lo && v <= hi){ DB.prefs.mold = Object.assign({}, DB.prefs.mold, {[k]:v}); save() } else toast(`Use uma medida entre ${lo} e ${hi} cm`); draw(el) };
      i.onkeydown = e=>{ if(e.key==='Enter') i.blur() };
    });
  };
  openSheet(`<div class="sh-head"><h2>Forma</h2><button class="sh-done" data-close>Pronto</button></div><div class="sh-body"></div>`, el=>{
    draw(el);
    el.addEventListener('click', e=>{ const b = e.target.closest('[data-mold]'); if(!b) return; const x = MOLDS[+b.dataset.mold]; DB.prefs.mold = {d:x.d, h:x.h}; save(); closeSheet() });
  }, {label:'Forma', onClose:refresh});
}
function openTopSheet(c){
  const st = S(c), sugg = c.tops, rest = TOPS.map(t=>t.id).filter(id=>!sugg.includes(id));
  const row = id => { const t = TOP(id); return `<button class="opt" data-top="${id}" aria-pressed="${id===st.top}"><span class="ot"><b>${t.name}</b><small>${t.desc}</small></span><span class="radio"></span></button>` };
  openSheet(`<div class="sh-head"><h2>Cobertura</h2><button class="sh-done" data-close>Pronto</button></div>
    <div class="sh-body"><p class="sh-sub">Combinam com este bolo</p><div class="opts">${sugg.map(row).join('')}</div>
    ${rest.length ? `<p class="sh-sub">Outras</p><div class="opts">${rest.map(row).join('')}</div>` : ''}</div>`, el=>{
    el.addEventListener('click', e=>{ const b = e.target.closest('[data-top]'); if(!b) return; st.top = b.dataset.top; save(); closeSheet() });
  }, {label:'Cobertura', onClose:refresh});
}
function shareText(txt, done='Lista copiada'){
  if(navigator.share) navigator.share({text:txt}).catch(()=>{});
  else if(navigator.clipboard) navigator.clipboard.writeText(txt).then(()=>toast(done));
}
/* Compartilhar receita: texto pronto para WhatsApp, Mensagens ou Notas, com as quantidades
   da porção ou forma escolhida. Receitas do app levam link; as próprias, não (só existem neste aparelho). */
const untag = h => String(h).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
function recipeText(c){
  const cc = calc(c), top = topOf(c), L = [];
  const line = (i, k) => { const r = fmt(i, k), q = untag(i.byG ? r.main : qMain(i, r)); return `• ${i.n}${i.opt ? ' (opcional)' : ''}${q ? ': ' + q : ''}` };
  L.push(title(c));
  const meta = [c.scale==='forma' ? 'Forma ' + lowerFirst(cc.pan.n) : servesTxt(c, cc.serves) + (cc.mold ? ` em forma de ${moldTxt(cc.mold)}` : ''), minTxt(totalMin(c, cc, top))];
  if(c.scale==='forma' || c.oven) meta.push(`forno ${cc.dial} °C`);
  const nu = nutri(c); if(nu) meta.push(`${nu.kcal} kcal por ${nu.per}`);
  L.push(meta.join(' · '));
  if(c.desc) L.push('', c.desc);
  L.push('', c.scale==='forma' ? 'Massa' : 'Ingredientes', ...c.ing.map(i=>line(i, cc.f)));
  if(top && top.ing.length) L.push('', 'Cobertura: ' + lowerFirst(top.name), ...top.ing.map(i=>line(i, cc.ft)));
  const steps = buildSteps(c, cc, top).filter(x=>x.ph!=='Antes de começar');
  L.push('', 'Preparo', ...steps.map((x, n)=>`${n+1}. ${x.t}: ${untag(x.d)}`));
  if(c.tips && c.tips.length) L.push('', 'Para acertar', ...c.tips.map(t=>'• ' + t));
  if(!c.custom) L.push('', location.origin + location.pathname + '#/r/' + c.id);
  return L.join('\n');
}
function shareRecipe(c){
  const text = recipeText(c);
  if(navigator.share) navigator.share({title:title(c), text}).catch(()=>{});
  else if(navigator.clipboard) navigator.clipboard.writeText(text).then(()=>toast('Receita copiada'));
}

/* =========================================================
   DESPENSA (em casa + comprar)
   ========================================================= */
const PQ = {q:'', f:'all', edit:null, from:false, bq:''};
function renderPantry(mode){
  const T = mode==='home' ? 'Despensa' : 'Compras';
  document.title = T;
  $('#app').innerHTML = `<div class="wrap">
    <header class="home-head"><div class="hh-row"><h1>${T}</h1></div></header>
    <div id="pbody"></div>
  </div>`;
  mode==='home' ? pantryHome() : pantryBuy();
}
/* ---------- Despensa: em casa ---------- */
function planNeeds(){
  const m = new Map();
  for(const pl of DB.plan){ const c = REC(pl.rid); if(!c) continue; const cfg = cfgOf(c, pl);
    for(const e of needs(c, calc(c, cfg), topOf(c, cfg)).values()){ if(!m.has(e.p)) m.set(e.p, []); if(!m.get(e.p).includes(c.name)) m.get(e.p).push(c.name) } }
  return m;
}
function pantryHome(){
  const q = plain(PQ.q.trim()), need = planNeeds();
  const pass = p => !CAT[p].skip && (!q || plain(CAT[p].n).includes(q))
    && (PQ.f==='all' || (PQ.f==='have' && DB.pantry[p]) || (PQ.f==='no' && !DB.pantry[p]) || (PQ.f==='plan' && need.has(p)));
  const sorted = arr => arr.sort((a,b)=>CAT[a].n.localeCompare(CAT[b].n, 'pt-BR'));
  const secs = SECS.map(([k,l])=>{ const all = CAT_ORDER.filter(p=>CAT[p].sec===k);
    return {k, l, ids: sorted(all.filter(pass)), have: all.filter(p=>DB.pantry[p]).length, total: all.length} });
  const onList = new Map(shopData().rows.map(x=>[x.p, x]));
  const row = p => {
    const C = CAT[p], h = DB.pantry[p], u = punit(p), editing = PQ.edit===p, why = need.get(p), L = onList.get(p);
    return `<div class="prow">
      <button class="pbtn" role="checkbox" aria-checked="${!!h}" data-ph="${p}"><span class="box">${ICON.check}</span><span class="pn">${esc(C.n)}${PQ.f==='plan' && why ? `<span class="buy-from">Para ${esc(join(why.map(lowerFirst)))}</span>` : ''}</span></button>
      ${h && u ? `<button class="qbtn ${h.q > 0 ? '' : 'empty'}" data-pq="${p}" aria-label="Quantidade de ${esc(C.n.toLowerCase())}">${h.q > 0 ? qtyTxt(p, h.q) : 'Quantidade'}</button>` : ''}
      ${C.noBuy || (h && !L) ? '' : `<button class="cartbtn" data-cart="${p}" aria-pressed="${!!L}" aria-label="${L ? 'Na lista de compras' : 'Pôr na lista de compras'}: ${esc(C.n.toLowerCase())}">${ICON.cart}</button>`}
    </div>
    ${editing ? `<div class="pedit"><span class="amt"><input id="pq-in" inputmode="decimal" enterkeyhint="done" value="${h && h.q > 0 ? numTxt(h.q) : ''}" placeholder="—" aria-label="Quantidade"><span>${u}</span></span>
      <button class="tbtn" data-pqok="${p}">Salvar</button>${h && h.q > 0 ? `<button class="tbtn" data-pqclear="${p}">Sem quantidade</button>` : ''}
      ${C.hint ? `<small>${C.hint}</small>` : ''}</div>` : ''}`;
  };
  const shown = secs.filter(s=>s.ids.length);
  const filters = [['all','Todos'],['have','Tenho'],['no','Não tenho'],['plan','Cardápio']];
  $('#pbody').innerHTML = `
    <div class="ptools">
      <label class="search">${ICON.search}<input id="pq" type="search" placeholder="Buscar ingrediente" value="${esc(PQ.q)}" autocomplete="off"></label>
      <div class="seg pseg" role="group" aria-label="Mostrar">${filters.map(([k,l])=>`<button data-f="${k}" aria-pressed="${PQ.f===k}">${l}</button>`).join('')}</div>
    </div>
    ${PQ.f==='all' && !q && !BASICS.every(b=>DB.pantry[b]) ? `<div class="prow-actions"><span class="cap" style="margin:0">Sal, óleo, açúcar e outros básicos de uma vez.</span><button class="tbtn" data-act="basics">Marcar básicos</button></div>` : ''}
    <div id="plist">${shown.length ? shown.map(s=>`<h3 class="psec" id="sec-${s.k}">${s.l}<span class="num">${s.have} de ${s.total}</span></h3>${s.ids.map(row).join('')}`).join('')
      : `<p class="empty" style="margin-top:16px">${PQ.f==='plan' ? 'Nenhuma receita no cardápio ainda.' : 'Nenhum ingrediente encontrado.'}</p>`}</div>`;
  document.documentElement.style.setProperty('--pt-h', $('.ptools').offsetHeight + 'px');
  const inp = $('#pq');
  inp.oninput = ()=>{ PQ.q = inp.value; const pos = inp.selectionStart; pantryHome(); const n = $('#pq'); n.focus(); n.setSelectionRange(pos,pos) };
  const qin = $('#pq-in');
  if(qin){ qin.focus(); qin.onkeydown = e=>{ if(e.key==='Enter') $('[data-pqok]').click() } }
  $('#pbody').onclick = e=>{
    const b = e.target.closest('button'); if(!b) return;
    const re = () => { save(); const y = scrollY; renderPantry('home'); scrollTo(0,y) };
    if(b.dataset.cart){
      const p = b.dataset.cart, r0 = shopData().rows.find(x=>x.p===p);
      if(r0 && !r0.manual){ toast(`Já está na lista, para ${join(r0.from.map(lowerFirst))}.`); return }
      const added = toggleBuy(p); re(); setTabbar('despensa');
      toast(added ? `${CAT[p].n} na lista de compras` : `${CAT[p].n} saiu da lista`, {label:'Desfazer', fn:()=>{ toggleBuy(p); re(); setTabbar('despensa') }});
      return;
    }
    if(b.dataset.jump){ const el = document.getElementById('sec-' + b.dataset.jump); if(el) el.scrollIntoView({behavior:'smooth', block:'start'}); return }
    if(b.dataset.ph){ const p = b.dataset.ph; if(DB.pantry[p]){ delete DB.pantry[p]; if(PQ.edit===p) PQ.edit = null } else DB.pantry[p] = {q:null}; return re() }
    if(b.dataset.pq){ PQ.edit = PQ.edit===b.dataset.pq ? null : b.dataset.pq; return re() }
    if(b.dataset.pqok){ const v = num($('#pq-in').value); DB.pantry[b.dataset.pqok] = {q: v > 0 ? v : null}; PQ.edit = null; return re() }
    if(b.dataset.pqclear){ DB.pantry[b.dataset.pqclear] = {q:null}; PQ.edit = null; return re() }
    if(b.dataset.f){ PQ.f = b.dataset.f; save(); renderPantry('home'); scrollTo(0,0); return }
    if(b.dataset.act==='basics'){ const all = BASICS.every(x=>DB.pantry[x]); BASICS.forEach(x=>{ if(all) delete DB.pantry[x]; else if(!DB.pantry[x]) DB.pantry[x] = {q:null} }); return re() }
  };
}
/* ---------- Compras: lista geral (receitas + itens de casa) ---------- */
/* grupos da lista geral: os corredores das receitas + os de casa */
const GROUPS = () => [...SECS, ...HOUSE];
const GSHORT = {hort:'Hortifrúti', lat:'Laticínios', carn:'Carnes', mer:'Mercearia', tem:'Temperos', limp:'Limpeza', hig:'Higiene', out:'Outros'};
const gName = k => (GROUPS().find(g=>g[0]===k) || HOUSE[2])[1];
const catByName = n => CAT_ORDER.find(k=>!CAT[k].skip && !CAT[k].noBuy && plain(CAT[k].n)===plain(n));
const groupOf = x => x.p && CAT[x.p] ? CAT[x.p].sec : (GROUPS().some(g=>g[0]===x.g) ? x.g : 'out');
// item frequente ligado a um ingrediente do catálogo: entra pelo corredor dele e vai para a despensa ao comprar
const linkStaple = st => { const p = catByName(st.n); if(p){ st.p = p; st.g = CAT[p].sec } else delete st.p; return st };
const stapleOn = (st, inList) => st.p ? !!(inList ? inList.has(st.p) : manualOf(st.p)) : DB.extras.some(x=>x.sid===st.id && !x.done);
function addStaple(st){
  if(st.p){ if(!manualOf(st.p)) toggleBuy(st.p) }
  else { if(stapleOn(st)) return false; DB.extras.push({id:uid(), n:st.n, g:groupOf(st), sid:st.id, done:false}) }
  st.c = (st.c || 0) + 1; return true;
}
const newStaple = (n, g) => linkStaple({id:'s' + uid(), n, g, c:0});
function openStaplesSheet(){
  let ng = 'limp';
  const draw = el => {
    el.querySelector('.sh-body').innerHTML = `
      <p class="cap" style="margin-top:0">O que você compra sempre, de qualquer seção. Na lista de Compras, um toque põe o item na lista; depois de comprado, ele volta para cá. Ingredientes do app entram no corredor deles e vão para a despensa ao comprar.</p>
      <form class="add-row" id="stf"><input id="stn" placeholder="Novo item frequente" autocomplete="off" enterkeyhint="done" aria-label="Novo item frequente"><button class="tbtn" type="submit">Adicionar</button></form>
      <div class="chiprow st-g" role="group" aria-label="Seção do novo item">${GROUPS().map(([k])=>`<button class="chip sm" data-ng="${k}" aria-pressed="${ng===k}">${GSHORT[k]}</button>`).join('')}</div>
      ${GROUPS().map(([k,l])=>{ const arr = DB.staples.filter(s=>groupOf(s)===k); return arr.length ? `<p class="sh-sub">${l}</p>${arr.map(s=>`<div class="st-ed"><input data-sn="${s.id}" value="${esc(s.n)}" aria-label="Nome" autocomplete="off" enterkeyhint="done">
          ${s.p ? `<span class="st-lk" title="Ingrediente do app">${ICON.pantry}${GSHORT[k]}</span>`
            : `<select data-sg="${s.id}" aria-label="Seção de ${esc(s.n)}">${GROUPS().map(([kk])=>`<option value="${kk}" ${kk===k ? 'selected' : ''}>${GSHORT[kk]}</option>`).join('')}</select>`}
          <button class="icon-btn sm" data-sdel="${s.id}" aria-label="Remover ${esc(s.n)}">${ICON.close}</button></div>`).join('')}` : '' }).join('')}
      ${DB.staples.length ? '' : '<p class="empty">Nenhum item frequente ainda.</p>'}`;
    el.querySelector('#stf').onsubmit = e=>{ e.preventDefault(); const n = el.querySelector('#stn').value.trim(); if(!n) return;
      if(DB.staples.some(s=>plain(s.n)===plain(n))){ toast('Esse item já está nos frequentes'); return }
      const s = newStaple(n, ng); DB.staples.push(s); save(); draw(el);
      if(s.p && s.g!==ng) toast(`${CAT[s.p].n} é ingrediente do app: fica em ${gName(s.g)}`);
      el.querySelector('#stn').focus() };
    el.querySelectorAll('[data-sn]').forEach(i=>i.onchange = ()=>{ const s = DB.staples.find(x=>x.id===i.dataset.sn), n = i.value.trim(); if(!s) return; if(!n){ i.value = s.n; return }
      s.n = n; linkStaple(s); DB.extras.forEach(x=>{ if(x.sid===s.id){ x.n = n; x.g = groupOf(s) } }); save(); draw(el) });
    el.querySelectorAll('[data-sg]').forEach(i=>i.onchange = ()=>{ const s = DB.staples.find(x=>x.id===i.dataset.sg); if(!s) return; s.g = i.value; DB.extras.forEach(x=>{ if(x.sid===s.id) x.g = s.g }); save(); draw(el) });
  };
  openSheet(`<div class="sh-head"><h2>Itens frequentes</h2><button class="sh-done" data-close>Pronto</button></div><div class="sh-body"></div>`, el=>{
    draw(el);
    el.addEventListener('click', e=>{
      const b = e.target.closest('button'); if(!b) return;
      if(b.dataset.ng){ ng = b.dataset.ng; el.querySelectorAll('[data-ng]').forEach(x=>x.setAttribute('aria-pressed', x.dataset.ng===ng)); return }
      if(b.dataset.sdel){ const id = b.dataset.sdel; DB.staples = DB.staples.filter(s=>s.id!==id); DB.extras.forEach(x=>{ if(x.sid===id) delete x.sid }); save(); draw(el) }
    });
  }, {label:'Itens frequentes', onClose:refresh});
}
function pantryBuy(){
  const {rows} = shopData();
  const inList = new Set(rows.map(r=>r.p));
  const nPlan = DB.plan.filter(p=>REC(p.rid) && inMarket(p)).length, nAll = DB.plan.filter(p=>REC(p.rid)).length;
  const free = DB.extras.filter(x=>!x.p), todo = free.filter(x=>!x.done), done = free.filter(x=>x.done);
  const secs = GROUPS().map(([k,l])=>({k, l, r:rows.filter(r=>CAT[r.p].sec===k), x:todo.filter(x=>groupOf(x)===k)})).filter(s=>s.r.length || s.x.length);
  const fq = DB.staples.filter(s=>!stapleOn(s, inList)).map((s,i)=>[s,i]).sort((a,b)=>((b[0].c || 0) - (a[0].c || 0)) || a[1] - b[1]).map(x=>x[0]);
  const total = rows.length + todo.length, recRows = rows.filter(r=>r.from.length).length;
  const fromTxt = r => [r.note, r.from.length ? 'Para ' + join(r.from.map(lowerFirst)) + (r.manual ? ' e pedido por você' : '') : 'Adicionado por você'].filter(Boolean).join('. ');
  $('#pbody').innerHTML = `
    <form class="add-row buy-add" id="exf"><input id="exn" placeholder="Adicionar item" autocomplete="off" enterkeyhint="done" aria-label="Adicionar item à lista"><button class="tbtn" type="submit" aria-label="Adicionar">${ICON.plus}</button></form>
    <div id="fqbox"></div>
    ${total ? `<p class="res-n buy-n"><span>${total} ${total===1 ? 'item' : 'itens'} para comprar</span>${recRows ? `<button class="tbtn sm" data-act="from" aria-pressed="${PQ.from}">${PQ.from ? 'Ocultar receitas' : 'Mostrar receitas'}</button>` : ''}</p>`
      : `<p class="empty buy-empty">Lista vazia. Toque num item frequente, digite um item ou planeje receitas no Calendário.</p>`}
    ${recRows || nAll ? `<div class="mkt"><span class="t"><b>Das receitas</b><small>${DB.market.to ? cap(marketTxt(true)) : 'Todo o cardápio'}${nPlan ? `, ${nPlan} ${nPlan===1 ? 'receita' : 'receitas'}. Ingredientes marcados vão para a despensa.` : ': nenhuma receita nesse período.'}</small></span><button class="tbtn" data-act="mkt">Período</button></div>` : ''}
    ${secs.map(s=>`<h3 class="grp">${s.l}</h3>
      ${s.r.map(r=>`<div class="prow"><button class="pbtn" role="checkbox" aria-checked="false" data-buy="${r.p}">
        <span class="box">${ICON.check}</span><span class="pn">${esc(pname(r.p))}${PQ.from && r.from.length ? `<span class="buy-from">${esc(fromTxt(r))}</span>` : ''}</span>
        <span class="bq">${r.buy > 0 ? packTxt(r.p, r.buy) : ''}</span></button>${r.manual && !r.from.length ? `<button class="icon-btn sm" data-exdel="${r.manual}" aria-label="Tirar ${esc(pname(r.p).toLowerCase())} da lista">${ICON.close}</button>` : ''}</div>`).join('')}
      ${s.x.map(x=>`<div class="prow"><button class="pbtn" role="checkbox" aria-checked="false" data-ex="${x.id}"><span class="box">${ICON.check}</span><span class="pn">${esc(x.n)}</span></button>
        <button class="icon-btn sm" data-exdel="${x.id}" aria-label="Tirar ${esc(x.n)} da lista">${ICON.close}</button></div>`).join('')}`).join('')}
    ${DB.bought.length || done.length ? `<h3 class="grp">Comprados <small>toque para desfazer</small></h3>
      ${DB.bought.map((x,i)=>`<div class="prow done-row"><button class="pbtn" role="checkbox" aria-checked="true" data-undo="${i}"><span class="box">${ICON.check}</span><span class="pn">${esc(pname(x.p))}<span class="buy-from">Já na despensa</span></span><span class="bq">${x.add ? packTxt(x.p, x.add) : ''}</span></button></div>`).join('')}
      ${done.map(x=>`<div class="prow done-row"><button class="pbtn" role="checkbox" aria-checked="true" data-ex="${x.id}"><span class="box">${ICON.check}</span><span class="pn">${esc(x.n)}</span></button></div>`).join('')}` : ''}
    <div class="shop-actions">
      ${total ? '<button class="btn primary block" data-act="send">Enviar lista</button>' : ''}
      ${DB.bought.length || done.length ? '<button class="btn ghost block" data-act="clean">Limpar comprados</button>' : ''}
    </div>`;
  // input + frequentes: digitar filtra os frequentes e sugere ingredientes do app que ainda não estão na lista
  const linked = new Set(DB.staples.map(st=>st.p).filter(Boolean));
  const fqBox = q => {
    const t = plain(q.trim()), box = $('#fqbox'); if(!box) return;
    if(!t){
      box.innerHTML = `<div class="fq-h"><b>Frequentes</b><button class="tbtn sm" data-act="staples">Editar</button></div>
      ${fq.length ? `<div class="fchips fq-row" role="group" aria-label="Itens frequentes">${fq.map(st=>`<button class="fchip fq" data-fq="${st.id}">${ICON.plus}${esc(st.n)}</button>`).join('')}</div>`
        : `<p class="cap fq-none">${DB.staples.length ? 'Todos os frequentes já estão na lista.' : 'Nenhum item frequente. Toque em Editar para cadastrar.'}</p>`}`;
      return;
    }
    const STOP = new Set(['de','da','do','das','dos','e','ou','com','para','em','a','o']);
    const rank = n => { const w = plain(n); return w.startsWith(t) ? 0 : w.split(/[\s-]+/).some(x=>!STOP.has(x) && x.startsWith(t)) ? 1 : t.length >= 3 && w.includes(t) ? 2 : 9 };
    const sf = fq.map(st=>[rank(st.n), st]).filter(x=>x[0] < 9).sort((a,b)=>a[0] - b[0] || a[1].n.localeCompare(b[1].n, 'pt-BR')).map(x=>x[1]);
    const cf = CAT_ORDER.filter(k=>!CAT[k].skip && !CAT[k].noBuy && !linked.has(k) && !inList.has(k) && !manualOf(k)).map(k=>[rank(CAT[k].n), k]).filter(x=>x[0] < 9)
      .sort((a,b)=>a[0] - b[0] || CAT[a[1]].n.localeCompare(CAT[b[1]].n, 'pt-BR')).slice(0, 8).map(x=>x[1]);
    const exact = DB.staples.some(st=>plain(st.n)===t) || CAT_ORDER.some(k=>plain(CAT[k].n)===t);
    box.innerHTML = `<div class="fq-h"><b>Sugestões</b></div><div class="fq-wrap" role="group" aria-label="Sugestões">
      ${sf.map(st=>`<button class="fchip fq" data-fq="${st.id}">${ICON.plus}${esc(st.n)}</button>`).join('')}
      ${cf.map(k=>`<button class="fchip fq cat" data-cat="${k}">${ICON.plus}${esc(CAT[k].n)}</button>`).join('')}
      ${exact ? '' : `<button class="fchip fq new" data-new>${ICON.plus}Adicionar “${esc(q.trim())}”</button>`}</div>`;
  };
  const inp = $('#exn');
  fqBox(PQ.bq || ''); if(PQ.bq){ inp.value = PQ.bq }
  inp.oninput = () => { PQ.bq = inp.value; fqBox(inp.value) };
  const re = (keep) => { if(!keep) PQ.bq = ''; save(); const y = scrollY, sl = ($('.fq-row') || {}).scrollLeft || 0; renderPantry('buy'); scrollTo(0,y); const r = $('.fq-row'); if(r) r.scrollLeft = sl; setTabbar('compras') };
  const offerStaple = (n, attach) => { if(DB.staples.some(s=>plain(s.n)===plain(n))) return;
    toast(`${n} na lista`, {label:'Tornar frequente', fn:()=>{ const s = newStaple(n, 'out'); s.c = 1; DB.staples.push(s); attach(s); re(); toast(`${s.n} agora é frequente, em ${gName(groupOf(s))}`) }}) };
  $('#exf').onsubmit = e=>{ e.preventDefault(); const n = cap($('#exn').value.trim()); if(!n) return;
    const p = catByName(n), st = DB.staples.find(s=>plain(s.n)===plain(n));
    if(st) addStaple(st);
    else if(p){ const added = !manualOf(p) && !inList.has(p); if(added) toggleBuy(p); offerStaple(CAT[p].n, ()=>{}) }
    else { const x = {id:uid(), n, g:'out', done:false}; DB.extras.push(x); offerStaple(n, s=>{ const y = DB.extras.find(z=>z.id===x.id); if(y){ y.sid = s.id; y.g = groupOf(s) } }) }
    re(); $('#exn').focus() };
  const pick = fn => { fn(); const typing = !!PQ.bq; re(); if(typing) $('#exn').focus() };
  $('#pbody').onclick = e=>{
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.fq){ const st = DB.staples.find(s=>s.id===b.dataset.fq); return pick(()=>{ if(st) addStaple(st) }) }
    if(b.dataset.cat){ const k = b.dataset.cat; return pick(()=>{ if(!manualOf(k)) toggleBuy(k); setTimeout(()=>offerStaple(CAT[k].n, ()=>{}), 0) }) }
    if(b.dataset.new!=null){ $('#exf').requestSubmit(); return }
    if(b.dataset.buy){
      const p = b.dataset.buy, r = rows.find(x=>x.p===p), prev = DB.pantry[p] ? Object.assign({}, DB.pantry[p]) : null;
      const add = r && r.buy > 0 ? buyAmount(p, r.buy) : null;
      DB.pantry[p] = {q: add ? Math.round(((prev && prev.q) || 0) + add) : (prev ? prev.q : null)};
      const ex = DB.extras.filter(x=>x.p===p); DB.extras = DB.extras.filter(x=>x.p!==p);
      DB.bought.push({p, prev, add, ex}); return re();
    }
    if(b.dataset.undo!=null){ const x = DB.bought[+b.dataset.undo]; if(x){ if(x.prev) DB.pantry[x.p] = x.prev; else delete DB.pantry[x.p]; if(x.ex) DB.extras.push(...x.ex); DB.bought.splice(+b.dataset.undo, 1) } return re() }
    if(b.dataset.ex){ const x = DB.extras.find(y=>y.id===b.dataset.ex); if(x) x.done = !x.done; return re() }
    if(b.dataset.exdel){ DB.extras = DB.extras.filter(y=>y.id!==b.dataset.exdel); return re() }
    if(b.dataset.act==='staples'){ openStaplesSheet(); return }
    if(b.dataset.act==='mkt'){ openMarketSheet(); return }
    if(b.dataset.act==='from'){ PQ.from = !PQ.from; const y = scrollY; renderPantry('buy'); scrollTo(0,y); return }
    if(b.dataset.act==='clean'){ DB.bought = []; DB.extras = DB.extras.filter(x=>!x.done); return re() }
    if(b.dataset.act==='send'){
      const lines = []; secs.forEach(s=>{ lines.push('\n' + s.l); s.r.forEach(r=>lines.push(`• ${pname(r.p)}${r.buy > 0 ? ': ' + packTxt(r.p, r.buy) : ''}`)); s.x.forEach(x=>lines.push('• ' + x.n)) });
      shareText('Lista de compras\n' + lines.join('\n'));
    }
  };
}

/* =========================================================
   AJUSTES (+ backup)
   ========================================================= */
let CONFIRM_HIST = false, CONFIRM_IMPORT = false, EXPORTED = '';
function renderSettings(){
  document.title = 'Ajustes';
  const O = DB.prefs.oven, sg = ovenSuggestion();
  const tempLbl = O.temp===0 ? 'Esquenta certo' : (O.temp > 0 ? `Esquenta ${O.temp} °C a mais` : `Esquenta ${-O.temp} °C a menos`);
  const timeLbl = O.time===0 ? 'Sem ajuste' : `${O.time > 0 ? '+' : '−'}${Math.abs(O.time)} min em todas as receitas de forno`;
  const sw = (act, on, lbl) => `<button class="switch" role="switch" aria-checked="${on}" data-act="${act}" aria-label="${lbl}"></button>`;
  $('#app').innerHTML = `<div class="wrap">
    <header class="sub-head"><a class="back" href="#/">${ICON.back}Hoje</a><h1>Ajustes</h1></header>

    <section class="set-sec"><h2>Seu forno</h2><div class="card">
      <div class="set-row"><span class="t"><b>Ventilação (turbo)</b><small>Baixa a temperatura de todas as receitas em 20 °C.</small></span>${sw('fan', O.fan, 'Forno com ventilação')}</div>
      <div class="set-row"><span class="t"><b>Temperatura</b><small>${tempLbl}. Se um termômetro de forno marca mais que o botão, ele esquenta a mais.</small></span>
        <span class="stepper"><button data-step="temp" data-d="-5" aria-label="Menos 5 graus" ${O.temp <= -30 ? 'disabled' : ''}>−</button><button data-step="temp" data-d="5" aria-label="Mais 5 graus" ${O.temp >= 30 ? 'disabled' : ''}>+</button></span></div>
      <div class="set-row"><span class="t"><b>Tempo de forno</b><small>${timeLbl}.</small></span>
        <span class="stepper"><button data-step="time" data-d="-1" aria-label="Menos 1 minuto" ${O.time <= -15 ? 'disabled' : ''}>−</button><button data-step="time" data-d="1" aria-label="Mais 1 minuto" ${O.time >= 25 ? 'disabled' : ''}>+</button></span></div>
    </div>
    ${sg ? `<div class="suggest"><p>Nas duas últimas vezes, o forno levou ${Math.abs(sg)} min ${sg > 0 ? 'a mais' : 'a menos'} que o previsto. Ajustar o tempo em ${sg > 0 ? '+' : '−'}${Math.abs(sg)} min?</p>
      <div class="row"><button class="tbtn" data-act="sgok">Ajustar</button><button class="tbtn" data-act="sgno">Agora não</button></div></div>` : ''}
    <p class="cap">Ao concluir uma receita de forno, registre o tempo real: depois de duas vezes, o app sugere o ajuste.</p></section>

    <section class="set-sec"><h2>Alarme</h2><div class="card">
      <div class="set-row"><span class="t"><b>Tocar também no Relógio</b><small>Para timers de 5 minutos ou mais. Toca com o app fechado ou a tela bloqueada.</small></span>${sw('alarm', DB.prefs.alarm, 'Tocar também no Relógio')}</div>
      <div class="howto">
        <ol>
          <li>Abra o app <b>Atalhos</b> e toque em <b>+</b>.</li>
          <li>Toque em <b>Adicionar Ação</b>, busque <b>Iniciar Timer</b> e toque nele.</li>
          <li>No valor do tempo, escolha <b>Entrada do Atalho</b> e mude a unidade para <b>segundos</b>.</li>
          <li>Renomeie o atalho para <b>${SHORTCUT}</b>, exatamente assim, e toque em OK.</li>
          <li>Ative a opção acima e toque em Testar. Um timer de 10 segundos deve começar no Relógio.</li>
        </ol>
        <p class="cap">Ao iniciar um timer, o iPhone abre o Atalhos por um instante. Depois, volte ao app. Pausar aqui não pausa o Relógio.</p>
        <button class="btn secondary block" data-act="test">Testar (10 segundos)</button>
      </div>
    </div></section>

    <section class="set-sec"><h2>Preparo</h2><div class="card">
      <div class="set-row"><span class="t"><b>Manter a tela ligada</b><small>${'wakeLock' in navigator ? 'Durante o modo preparo.' : `Este iPhone não permite: ${WAKE_TIP}.`}</small></span>${sw('wake', DB.prefs.wake, 'Manter a tela ligada')}</div>
      <div class="set-row"><span class="t"><b>Medidas caseiras</b><small>Mostra xícaras e colheres ao lado dos gramas.</small></span>${sw('homeunits', DB.prefs.home, 'Mostrar medidas caseiras')}</div>
    </div></section>

    <section class="set-sec backup"><h2>Backup</h2><div class="card"><div class="howto" style="border:0">
      <p class="cap" style="margin-top:12px">O código guarda receitas próprias, despensa, cardápio, lista de compras, notas, histórico e ajustes. As fotos do histórico ficam só neste aparelho. Guarde o código num lugar seguro, como o app Notas.</p>
      <button class="btn secondary block" data-act="export">Gerar código de backup</button>
      ${EXPORTED ? `<textarea id="exp" readonly aria-label="Código de backup">${EXPORTED}</textarea>
        <div class="row2"><button class="btn secondary" data-act="copy">Copiar</button><button class="btn secondary" data-act="shareexp">Compartilhar</button></div>` : ''}
      <p class="sh-sub" style="margin-top:22px">Restaurar</p>
      <textarea id="imp" placeholder="Cole aqui o código de backup" aria-label="Código para restaurar"></textarea>
      <p class="cap">Restaurar substitui todos os dados deste aparelho.</p>
      <button class="btn ${CONFIRM_IMPORT ? 'danger' : 'secondary'} block" data-act="import">${CONFIRM_IMPORT ? 'Toque de novo para substituir' : 'Restaurar dados'}</button>
    </div></div></section>

    <section class="set-sec"><h2>Dados</h2><div class="card">
      <div class="set-row"><span class="t"><b>Histórico</b><small>${DB.history.length} ${DB.history.length===1 ? 'registro' : 'registros'}. Tudo fica salvo só neste aparelho.</small></span>
        ${DB.history.length ? `<button class="tbtn" data-act="clearhist">${CONFIRM_HIST ? 'Confirmar' : 'Apagar'}</button>` : ''}</div>
    </div></section>
  </div>`;
  const imp = $('#imp'); if(imp && IMPORT_DRAFT) imp.value = IMPORT_DRAFT;
  if(imp) imp.oninput = ()=>{ IMPORT_DRAFT = imp.value; if(CONFIRM_IMPORT){ CONFIRM_IMPORT = false; const b = $('[data-act=import]'); b.className = 'btn secondary block'; b.textContent = 'Restaurar dados' } };
  $('#app').onclick = async e=>{
    const b = e.target.closest('button'); if(!b) return;
    const re = () => { save(); refresh() };
    if(b.dataset.step){ const d = +b.dataset.d; if(b.dataset.step==='temp') O.temp = Math.max(-30, Math.min(30, O.temp + d)); else applyOvenTime(O.time + d); return re() }
    switch(b.dataset.act){
      case 'fan': O.fan = !O.fan; re(); break;
      case 'alarm': DB.prefs.alarm = !DB.prefs.alarm; re(); break;
      case 'wake': DB.prefs.wake = !DB.prefs.wake; re(); break;
      case 'homeunits': DB.prefs.home = !DB.prefs.home; re(); break;
      case 'test': runShortcut(10); break;
      case 'sgok': applyOvenTime(O.time + sg); toast('Tempo de forno ajustado'); re(); break;
      case 'sgno': O.changedAt = Date.now(); re(); break;
      case 'clearhist': if(CONFIRM_HIST){ DB.history = []; PH.clear().catch(()=>{}); CONFIRM_HIST = false; toast('Histórico apagado') } else CONFIRM_HIST = true; re(); break;
      case 'export': EXPORTED = await exportCode(); refresh(); break;
      case 'copy': try{ await navigator.clipboard.writeText(EXPORTED); toast('Código copiado') }catch(err){ const t = $('#exp'); t.select(); toast('Selecione e copie o código') } break;
      case 'shareexp': shareText(EXPORTED); break;
      case 'import': {
        const code = (IMPORT_DRAFT || '').trim();
        if(!code){ toast('Cole o código de backup primeiro'); break }
        if(!CONFIRM_IMPORT){ CONFIRM_IMPORT = true; b.className = 'btn danger block'; b.textContent = 'Toque de novo para substituir'; break }
        CONFIRM_IMPORT = false;
        try{ await importCode(code); IMPORT_DRAFT = ''; EXPORTED = ''; toast('Dados restaurados'); route() }
        catch(err){ toast('Código inválido. Confira se copiou o código inteiro.'); refresh() }
        break;
      }
    }
  };
}
let IMPORT_DRAFT = '';
function b64(bytes){ let s = ''; for(let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'') }
function unb64(s){ s = s.replace(/-/g,'+').replace(/_/g,'/'); while(s.length % 4) s += '='; const bin = atob(s), out = new Uint8Array(bin.length); for(let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out }
async function exportCode(){
  const json = JSON.stringify(Object.assign({}, DB, {timers:{}}));
  if(window.CompressionStream){
    const stream = new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return 'RCT1.' + b64(new Uint8Array(await new Response(stream).arrayBuffer()));
  }
  return 'RCT0.' + b64(new TextEncoder().encode(json));
}
async function importCode(code){
  code = code.replace(/\s+/g,'');
  const dot = code.indexOf('.'), pre = code.slice(0, dot), data = code.slice(dot + 1);
  if(dot < 0 || !/^RCT[01]$/.test(pre)) throw new Error('prefix');
  let bytes = unb64(data), json;
  if(pre==='RCT1'){
    if(!window.DecompressionStream) throw new Error('nodecomp');
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    json = await new Response(stream).text();
  } else json = new TextDecoder().decode(bytes);
  const obj = JSON.parse(json);
  if(!obj || typeof obj!=='object' || !obj.prefs) throw new Error('shape');
  DB = obj; normalize(); invalidate(); save(); RQ.sort = SORTS_OK(DB.prefs.sort) || 'pad';
}
function runShortcut(secs){ location.href = 'shortcuts://run-shortcut?name=' + encodeURIComponent(SHORTCUT) + '&input=text&text=' + Math.round(secs) }
function clockAlarm(secs){ if(DB.prefs.alarm && secs >= ALARM_MIN){ runShortcut(secs); return true } return false }

/* =========================================================
   EDITOR DE RECEITAS
   ========================================================= */
let ED = null;
function newDraft(){
  return {id:null, from:null, cat:'carne', meals:['almoco','janta'], name:'', desc:'', tone:TONES[0], ref:'r2030', serves:4, time:30, oven:false, temp:180, bake:[35,45],
    ing:[{n:'',q:0,u:'g'},{n:'',q:0,u:'g'},{n:'',q:0,u:'g'}], steps:[{t:'',d:'',timer:0},{t:'',d:'',timer:0}], tops:['casquinha','nenhuma'], tips:''};
}
function versionFrom(c){
  if(c.custom){
    const d = JSON.parse(JSON.stringify(DB.custom.find(x=>x.id===c.id)));
    d.id = null; d.from = c.id; d.name = d.name + ' (cópia)'; d.ing.forEach(x=>x.n0 = x.n); return d;
  }
  const names = {};
  const ing = c.ing.map(i=>{
    const n = i.opt ? `${i.n} (opcional)` : i.n; names[i.id] = n;
    return {id:i.id, n, n0:n, q: i.u==='pitada' ? 1 : Math.round(i.q*10)/10, u:i.u, s:i.s, s1:i.s1, r:i.r, cup:i.cup, sp:i.sp, each:i.each};
  });
  const conv = list => (list||[]).map(s=>({t:s.t, d:s.d.replace(/\{(\w+)\}/g, (m,id)=>names[id] ? '[' + names[id] + ']' : id==='divisao' ? 'Pese a massa e divida em partes iguais, uma para cada forma' : /^g\d+$/.test(id) ? id.slice(1) + ' g' : m), timer:s.timer || 0}));
  const d = {id:null, from:c.id, cat:c.cat, meals:[...c.meals], kinds:[...kindsOf(c)], name:c.name + ' (minha versão)', desc:c.desc, tone:c.tone, ing, steps:conv(c.steps), after:conv(c.after),
    tops:[...c.tops], tips:(c.tips || []).join('\n'), done:c.done, cool:c.cool, noLeaven:c.noLeaven};
  if(c.scale==='forma') Object.assign(d, {ref:'r2030', temp:c.temp, bake:[...c.bake], serves:4, time:60, oven:true});
  else Object.assign(d, {ref:'r2030', serves:c.serves, time:c.time, oven:!!c.oven, temp:c.oven ? c.oven.temp : 180, bake:c.oven ? [...c.oven.bake] : [20,30], pre:c.oven ? c.oven.pre : 0,
    unit:c.unit, nutriServes:c.nutriServes, nutriLabel:c.nutriLabel});
  return d;
}
function renderEditor(id, mode){
  if(!ED || ED.hash!==location.hash){
    let d;
    if(mode==='edit'){ d = JSON.parse(JSON.stringify(DB.custom.find(x=>x.id===id))); d.ing.forEach(x=>x.n0 = x.n); if(!d.cat){ d.cat = 'bolos'; d.meals = ['cafe','lanche'] } }
    else if(mode==='version') d = versionFrom(REC(id));
    else d = newDraft();
    if(typeof d.tips!=='string') d.tips = (d.tips || []).join('\n');
    d.bake = d.bake || [35,45]; d.meals = d.meals || ['almoco','janta']; d.kinds = d.kinds && d.kinds.length ? d.kinds : kindsOf({cat:d.cat, meals:d.meals}); d.serves = d.serves || 4; d.time = d.time || 30; d.temp = d.temp || 180; d.ref = d.ref || 'r2030';
    ED = {d, mode, hash:location.hash, errs:[], lastTA:null, caret:null, caretIdx:null, confirmDel:false};
  }
  drawEditor();
}
function tokensHTML(){
  const names = ED.d.ing.map(x=>(x.n || '').trim()).filter(Boolean);
  return names.length ? `<p class="cap">Toque num ingrediente para colocar a quantidade no texto. Ela se ajusta às porções ou à forma.</p>
    <div class="pchips">${names.map(n=>`<button class="chip sm" data-tok="${esc(n)}">${esc(shortName(n) || n)}</button>`).join('')}</div>` : '';
}
function drawEditor(){
  const d = ED.d, src = d.from && REC(d.from), forma = d.cat==='bolos';
  const t = ED.mode==='edit' ? 'Editar receita' : ED.mode==='version' ? 'Minha versão' : 'Nova receita';
  document.title = t;
  $('#app').innerHTML = `<div class="wrap ed">
    <header class="sub-head"><button class="back x" data-act="cancel">${ICON.close}Cancelar</button><h1>${t}</h1>
      ${ED.mode==='version' && src ? `<p class="cap">Baseada em ${esc(lowerFirst(title(src)))}. A receita original continua no app.</p>` : ''}</header>

    <section class="ed-sec">
      <label class="fl"><span>Nome</span><input data-f="name" value="${esc(d.name)}" placeholder="Ex.: Fubá da vó" autocomplete="off"></label>
      <label class="fl"><span>Descrição curta <em>opcional</em></span><input data-f="desc" value="${esc(d.desc)}" placeholder="Ex.: Com erva-doce e goiabada" autocomplete="off"></label>
      <label class="fl"><span>Categoria</span><select data-f="cat">${CATS.map(k=>`<option value="${k.id}" ${k.id===d.cat ? 'selected' : ''}>${k.n}</option>`).join('')}</select></label>
      <div class="fl"><span>Tipo</span><div class="pchips">${KINDS.map(([k,,l])=>`<button class="chip" data-kind="${k}" aria-pressed="${d.kinds.includes(k)}">${l}</button>`).join('')}</div></div>
      <div class="fl"><span>Cor</span><div class="tones">${TONES.map((x,i)=>`<button class="tone" data-tone="${x}" style="background:${x}" aria-pressed="${x===d.tone}" aria-label="Cor ${i+1}"></button>`).join('')}</div></div>
    </section>

    ${forma ? `<section class="ed-sec"><h2>Forno</h2>
      <label class="fl"><span>Forma da receita</span><select data-f="ref">${PANS.map(p=>`<option value="${p.id}" ${p.id===d.ref ? 'selected' : ''}>${p.n}</option>`).join('')}</select></label>
      <p class="cap">As quantidades e o tempo são para esta forma. O app recalcula para as outras.</p>
      <div class="trio">
        <label class="fl"><span>Temperatura</span><span class="amt"><input data-f="temp" inputmode="numeric" value="${d.temp || ''}"><span>°C</span></span></label>
        <label class="fl"><span>Tempo mínimo</span><span class="amt"><input data-f="b0" inputmode="numeric" value="${d.bake[0] || ''}"><span>min</span></span></label>
        <label class="fl"><span>Tempo máximo</span><span class="amt"><input data-f="b1" inputmode="numeric" value="${d.bake[1] || ''}"><span>min</span></span></label>
      </div></section>`
    : `<section class="ed-sec"><h2>Rendimento e tempo</h2>
      <div class="duo">
        <label class="fl"><span>Rende</span><span class="amt"><input data-f="serves" inputmode="numeric" value="${d.serves || ''}"><span>${d.unit ? d.unit + 's' : 'porções'}</span></span></label>
        <label class="fl"><span>Tempo total</span><span class="amt"><input data-f="time" inputmode="numeric" value="${d.time || ''}"><span>min</span></span></label>
      </div>
      <div class="set-row ed-switch"><span class="t"><b>Vai ao forno</b><small>O app inclui preaquecer e assar, com timer.</small></span><button class="switch" role="switch" aria-checked="${!!d.oven}" data-act="oven" aria-label="Vai ao forno"></button></div>
      ${d.oven ? `<div class="trio">
        <label class="fl"><span>Temperatura</span><span class="amt"><input data-f="temp" inputmode="numeric" value="${d.temp || ''}"><span>°C</span></span></label>
        <label class="fl"><span>Tempo mínimo</span><span class="amt"><input data-f="b0" inputmode="numeric" value="${d.bake[0] || ''}"><span>min</span></span></label>
        <label class="fl"><span>Tempo máximo</span><span class="amt"><input data-f="b1" inputmode="numeric" value="${d.bake[1] || ''}"><span>min</span></span></label>
      </div>` : ''}</section>`}

    <section class="ed-sec"><h2>Ingredientes${forma ? ' da massa' : ''}</h2>
      ${d.ing.map((x,n)=>`<div class="ed-ing">
        <input class="ed-name" data-i="${n}" data-k="n" value="${esc(x.n)}" placeholder="Ex.: Farinha de trigo" aria-label="Ingrediente ${n+1}" autocomplete="off">
        <div class="ed-ing-r">
          <input class="ed-q" data-i="${n}" data-k="q" inputmode="decimal" value="${x.u==='pitada' ? '' : numTxt(x.q)}" placeholder="${x.u==='pitada' ? '1' : 'Qtd.'}" ${x.u==='pitada' ? 'disabled' : ''} aria-label="Quantidade do ingrediente ${n+1}">
          <select data-i="${n}" data-k="u" aria-label="Unidade do ingrediente ${n+1}">${UNITS.map(([v,l])=>`<option value="${v}" ${v===x.u ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <button class="icon-btn sm" data-rmi="${n}" aria-label="Remover ingrediente ${n+1}">${ICON.trash}</button>
        </div></div>`).join('')}
      <button class="btn secondary block" data-act="addi">${ICON.plus}Adicionar ingrediente</button>
      <p class="cap">Escreva "(opcional)" no nome para não contar na despensa. Use gramas e mililitros para a lista de compras somar certo.</p>
    </section>

    <section class="ed-sec"><h2>Preparo</h2>
      <p class="cap">O app já inclui separar os ingredientes${forma || d.oven ? ', preaquecer e assar' : ''}${forma ? ', a cobertura e o descanso' : ''}. Escreva só os outros passos.</p>
      <div class="tokens-wrap">${tokensHTML()}</div>
      ${d.steps.map((s,n)=>`<div class="ed-step">
        <div class="ed-step-h"><span class="n num">${n+1}</span><input data-s="${n}" data-k="t" value="${esc(s.t)}" placeholder="Título, ex.: Refogue" aria-label="Título do passo ${n+1}" autocomplete="off">
          <button class="icon-btn sm" data-rms="${n}" aria-label="Remover passo ${n+1}">${ICON.trash}</button></div>
        <textarea data-s="${n}" data-k="d" rows="3" placeholder="Ex.: Aqueça o óleo e refogue a cebola e o alho." aria-label="Texto do passo ${n+1}">${esc(s.d)}</textarea>
        <label class="ed-timer"><span>Timer <em>opcional</em></span><span class="amt"><input data-s="${n}" data-k="timer" inputmode="decimal" value="${s.timer ? numTxt(s.timer/60) : ''}" placeholder="—" aria-label="Timer do passo ${n+1} em minutos"><span>min</span></span></label>
      </div>`).join('')}
      <button class="btn secondary block" data-act="adds">${ICON.plus}Adicionar passo</button>
    </section>

    ${forma ? `<section class="ed-sec"><h2>Coberturas que combinam</h2><p class="cap">Aparecem primeiro na escolha da cobertura. As outras continuam disponíveis.</p>
      <div class="pchips" style="margin-top:10px">${TOPS.map(t=>`<button class="chip" data-tp="${t.id}" aria-pressed="${d.tops.includes(t.id)}">${t.name}</button>`).join('')}</div></section>` : ''}

    <section class="ed-sec"><h2>Dicas <em>opcional</em></h2>
      <textarea data-f="tips" rows="3" placeholder="Uma dica por linha" aria-label="Dicas" style="margin-top:8px">${esc(d.tips || '')}</textarea></section>

    ${ED.errs.length ? `<div class="errs" role="alert"><b>Falta pouco para salvar:</b><ul>${ED.errs.map(e=>`<li>${e}</li>`).join('')}</ul></div>` : ''}
    <div class="ed-actions">
      <button class="btn primary block" data-act="save">Salvar receita</button>
      ${ED.mode==='edit' ? `<button class="btn danger block" data-act="del">${ED.confirmDel ? 'Toque de novo para excluir' : 'Excluir receita'}</button>` : ''}
    </div>
  </div>`;
  bindEditor();
}
function drawKeep(){ const y = scrollY; drawEditor(); scrollTo(0,y) }
function escRe(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') }
function bindEditor(){
  const app = $('#app'), d = ED.d;
  app.oninput = e=>{
    const t = e.target;
    if(t.dataset.f){ const f = t.dataset.f;
      if(f==='b0') d.bake[0] = num(t.value); else if(f==='b1') d.bake[1] = num(t.value);
      else if(['temp','serves','time'].includes(f)) d[f] = num(t.value);
      else if(f!=='cat' && f!=='ref') d[f] = t.value }
    else if(t.dataset.i!=null){ const x = d.ing[+t.dataset.i];
      if(t.dataset.k==='q') x.q = num(t.value);
      else if(t.dataset.k==='n'){ if(x._old==null) x._old = x.n; x.n = t.value } }
    else if(t.dataset.s!=null){ const s = d.steps[+t.dataset.s];
      if(t.dataset.k==='timer') s.timer = Math.round(num(t.value)*60); else s[t.dataset.k] = t.value }
  };
  app.onchange = e=>{
    const t = e.target;
    if(t.dataset.f==='ref') d.ref = t.value;
    if(t.dataset.f==='cat'){ d.cat = t.value; if(d.cat==='bolos'){ d.meals = ['cafe','lanche']; d.kinds = ['lan','sob']; d.oven = true } drawKeep(); return }
    if(t.dataset.i!=null && t.dataset.k==='u'){ d.ing[+t.dataset.i].u = t.value; drawKeep(); return }
    if(t.dataset.i!=null && t.dataset.k==='n'){
      const x = d.ing[+t.dataset.i], old = (x._old || '').trim(), nw = (x.n || '').trim();
      if(old && nw && old!==nw){
        const re = new RegExp('\\[' + escRe(old) + '\\]', 'gi');
        d.steps.forEach(s=>{ s.d = (s.d || '').replace(re, '[' + nw + ']') });
        app.querySelectorAll('textarea[data-k="d"]').forEach(ta=>{ ta.value = d.steps[+ta.dataset.s].d });
      }
      delete x._old;
      app.querySelector('.tokens-wrap').innerHTML = tokensHTML();
    }
  };
  app.onclick = e=>{
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.tone){ d.tone = b.dataset.tone; app.querySelectorAll('.tone').forEach(x=>x.setAttribute('aria-pressed', x.dataset.tone===d.tone)); return }
    if(b.dataset.tp){ const id = b.dataset.tp; d.tops = d.tops.includes(id) ? d.tops.filter(x=>x!==id) : [...d.tops, id]; b.setAttribute('aria-pressed', d.tops.includes(id)); return }
    if(b.dataset.kind){ const k = b.dataset.kind; d.kinds = d.kinds.includes(k) ? d.kinds.filter(x=>x!==k) : [...d.kinds, k]; b.setAttribute('aria-pressed', d.kinds.includes(k)); return }
    if(b.dataset.tok!=null){ insertTok(b.dataset.tok); return }
    if(b.dataset.rmi!=null){ d.ing.splice(+b.dataset.rmi, 1); if(!d.ing.length) d.ing.push({n:'',q:0,u:'g'}); return drawKeep() }
    if(b.dataset.rms!=null){ d.steps.splice(+b.dataset.rms, 1); if(!d.steps.length) d.steps.push({t:'',d:'',timer:0}); ED.lastTA = null; return drawKeep() }
    switch(b.dataset.act){
      case 'cancel': ED = null; if(history.length > 1) history.back(); else location.hash = '#/receitas'; break;
      case 'oven': d.oven = !d.oven; drawKeep(); break;
      case 'addi': d.ing.push({n:'',q:0,u:'g'}); drawKeep(); { const ins = app.querySelectorAll('.ed-name'); ins[ins.length-1].focus() } break;
      case 'adds': d.steps.push({t:'',d:'',timer:0}); drawKeep(); break;
      case 'save': saveDraft(); break;
      case 'del': if(!ED.confirmDel){ ED.confirmDel = true; drawKeep() } else deleteCustom(d.id); break;
    }
  };
}
document.addEventListener('focusin', e=>{ if(ED && e.target.matches && e.target.matches('textarea[data-k="d"]')) ED.lastTA = +e.target.dataset.s });
document.addEventListener('focusout', e=>{ if(ED && e.target.matches && e.target.matches('textarea[data-k="d"]')){ ED.caret = e.target.selectionStart; ED.caretIdx = +e.target.dataset.s } });
function insertTok(n){
  const d = ED.d;
  let idx = ED.lastTA; if(idx==null || !d.steps[idx]) idx = d.steps.length - 1;
  const s = d.steps[idx]; s.d = s.d || '';
  const pos = ED.caretIdx===idx && ED.caret!=null ? Math.min(ED.caret, s.d.length) : s.d.length;
  const pre = s.d.slice(0,pos), post = s.d.slice(pos), tok = '[' + n + ']', sp = pre && !/\s$/.test(pre) ? ' ' : '';
  s.d = pre + sp + tok + post; ED.caret = (pre + sp + tok).length; ED.caretIdx = idx; ED.lastTA = idx;
  const ta = document.querySelector(`textarea[data-s="${idx}"][data-k="d"]`);
  if(ta){ ta.value = s.d; ta.classList.add('flash'); setTimeout(()=>ta.classList.remove('flash'), 500) }
}
function saveDraft(){
  const d = ED.d, errs = [], forma = d.cat==='bolos';
  const name = (d.name || '').trim(); if(!name) errs.push('Dê um nome à receita.');
  if(!d.kinds.length) errs.push('Escolha pelo menos um tipo.');
  const ing = d.ing.filter(x=>(x.n || '').trim() || x.q > 0);
  ing.forEach(x=>{ if(!(x.n || '').trim()) errs.push('Há uma quantidade sem o nome do ingrediente.'); else if(x.u!=='pitada' && !(x.q > 0)) errs.push(`Falta a quantidade de ${esc(x.n.trim())}.`) });
  if(!ing.length) errs.push('Adicione pelo menos um ingrediente.');
  const steps = d.steps.filter(s=>(s.t || '').trim() || (s.d || '').trim());
  if(!steps.length) errs.push('Escreva pelo menos um passo do preparo.');
  if(!forma && !(d.serves >= 1)) errs.push('Informe quantas porções a receita rende.');
  if(!forma && !(d.time > 0)) errs.push('Informe o tempo total.');
  if(forma || d.oven){
    if(!(d.temp >= 100 && d.temp <= 280)) errs.push('Confira a temperatura do forno: entre 100 e 280 °C.');
    if(!(d.bake[0] > 0)) errs.push('Informe o tempo mínimo de forno.');
    else if(!(d.bake[1] >= d.bake[0])) errs.push('O tempo máximo precisa ser igual ou maior que o mínimo.');
  }
  if(errs.length){ ED.errs = [...new Set(errs)]; drawKeep(); const el = $('.errs'); if(el) el.scrollIntoView({block:'center'}); return }
  const used = new Set();
  const out = {id: d.id || 'u' + Date.now().toString(36), from:d.from || null, cat:d.cat, meals:d.meals, kinds:d.kinds, name, desc:(d.desc || '').trim(), tone:d.tone,
    ref:d.ref, serves:Math.round(d.serves), time:Math.round(d.time), unit:d.unit, nutriServes:d.nutriServes, nutriLabel:d.nutriLabel,
    oven: forma ? true : !!d.oven, temp:d.temp, bake:[d.bake[0], d.bake[1]], pre:d.pre || 0,
    ing: ing.map(x=>{
      let id = x.id || 'i' + Math.random().toString(36).slice(2,7); while(used.has(id)) id += 'x'; used.add(id);
      const o = {id, n:x.n.trim(), q: x.u==='pitada' ? 1 : x.q, u:x.u};
      if(x.n0 && x.n0.trim()===o.n) ['s','s1','r','cup','sp','each'].forEach(k=>{ if(x[k]!=null) o[k] = x[k] });
      return o;
    }),
    steps: steps.map(s=>({t:(s.t || '').trim(), d:(s.d || '').trim(), timer:s.timer || 0})),
    after: d.after || [],
    tops: forma ? (d.tops.length ? d.tops : ['nenhuma']) : ['nenhuma'], tips:(d.tips || '').trim(), done:d.done, cool:d.cool, noLeaven:d.noLeaven, updated:Date.now()};
  Object.keys(out).forEach(k=>{ if(out[k]===undefined) delete out[k] });
  const i = DB.custom.findIndex(x=>x.id===out.id);
  if(i >= 0) DB.custom[i] = out; else DB.custom.push(out);
  if(DB.cakes[out.id] && out.cat==='bolos' && !TOPS.some(t=>t.id===DB.cakes[out.id].top)) DB.cakes[out.id].top = out.tops[0];
  invalidate(); save(); ED = null;
  location.replace('#/r/' + out.id); toast('Receita salva');
}
function deleteCustom(id){
  DB.custom = DB.custom.filter(x=>x.id!==id); delete DB.cakes[id];
  DB.plan = DB.plan.filter(x=>x.rid!==id);
  Object.keys(DB.timers).filter(k=>k.startsWith(id + ':')).forEach(k=>delete DB.timers[k]);
  invalidate(); save(); ED = null;
  location.replace('#/receitas'); toast('Receita excluída');
}

/* =========================================================
   MODO PREPARO
   ========================================================= */
let COOK = null, wakeLock = null;
function resumeIdx(c){ const st = DB.cakes[c.id]; return st && st.cookAt!=null && Date.now() - st.cookTs < 6*3600e3 ? st.cookAt : null }
function openCook(c, idx){
  const st = S(c), cc = calc(c, st), top = topOf(c, st), steps = buildSteps(c, cc, top);
  idx = Math.min(Math.max(0, idx), steps.length - 1);
  COOK = {c, cc, top, steps, idx}; st.cookAt = idx; st.cookTs = Date.now(); save();
  $('#cook').hidden = false; $('#tabbar').hidden = true; $('#cookbar').hidden = true; document.body.style.overflow = 'hidden';
  if(DB.prefs.wake) requestWake();
  drawCook();
}
function closeCook(){
  if(!COOK) return;
  COOK = null; $('#cook').hidden = true; document.body.style.overflow = ''; releaseWake();
}
function drawCook(){
  const {c, cc, top, steps, idx} = COOK, s = steps[idx], key = c.id + ':' + idx, st = S(c), last = idx===steps.length - 1, nx = steps[idx+1];
  const others = Object.entries(DB.timers).filter(([k])=>k.startsWith(c.id + ':') && k!==key && steps[+k.split(':')[1]]);
  const phases = [...new Set(steps.map(x=>x.ph))], phN = steps.filter(x=>x.ph===s.ph), phI = phN.indexOf(s) + 1;
  $('#cook').innerHTML = `
    <div class="cook-top">
      <button class="icon-btn" data-act="min" aria-label="Minimizar preparo">${ICON.down}</button>
      <div class="cook-ttl"><b>${esc(title(c))}</b><span class="num">Passo ${idx+1} de ${steps.length}</span></div>
      <span class="gl-grp"><button class="icon-btn" data-act="steps" aria-label="Todos os passos">${ICON.steps}</button><button class="icon-btn" data-act="ings" aria-label="Ingredientes">${ICON.bowl}</button></span>
    </div>
    <div class="segs" aria-hidden="true">${phases.map(ph=>`<span class="sg" style="--n:${steps.filter(x=>x.ph===ph).length}">${steps.map((x,i)=>x.ph===ph ? `<i class="${i < idx ? 'done' : i===idx ? 'cur' : ''}"></i>` : '').join('')}</span>`).join('')}</div>
    ${others.length ? `<div class="mini">${others.map(([k,t])=>`<button data-go="${k.split(':')[1]}">${ICON.clock}${esc(steps[+k.split(':')[1]].t)} <span data-clock="${k}">${mm(remain(t))}</span></button>`).join('')}</div>` : ''}
    <div class="cook-body">
      <div class="cook-ph"><span class="phchip">${esc(s.ph)}</span>${phN.length > 1 ? `<span class="num">${phI} de ${phN.length}</span>` : ''}</div>
      <h2><span class="stepn num">${idx+1}</span>${esc(s.t)}</h2>
      ${(a=>a.length > 1 ? `<ol class="cook-acts">${a.map((t,i)=>{ const on = COOK.done && COOK.done[idx + ':' + i]; return `<li><button class="act ${on ? 'on' : ''}" data-actn="${i}" aria-pressed="${!!on}"><span class="an num">${on ? ICON.ok : i+1}</span><span class="at">${t}</span></button></li>` }).join('')}</ol>` : `<p class="cook-d">${s.d}</p>`)(splitActs(s.d))}
      ${s.mise ? `<div class="mise">${ingList(c, cc, top, st)}</div>` : ''}
      ${!s.mise && s.uses && s.uses.length ? `<div class="uses"><div class="uses-h">Neste passo</div>${s.uses.map(({i,k})=>{ const r = fmt(i,k); return `<div class="use"><span>${esc(i.n)}</span><b class="num">${qMain(i,r)}</b></div>` }).join('')}</div>` : ''}
      ${(s.mise || s.bake) ? noteCall(st.note) : ''}
      ${s.timer ? timerBlock(key, s) : ''}
    </div>
    <div class="cook-foot">
      <p class="cook-next">${nx ? `<span>A seguir</span>${esc(nx.t)}` : '<span>Último passo</span>Depois é só concluir'}</p>
      <div class="cook-nav">
        <button class="prev" data-act="prev" ${idx===0 ? 'disabled' : ''}>${ICON.back}Anterior</button>
        <button class="next" data-act="next">${last ? 'Concluir' : 'Próximo passo'}</button>
      </div>
    </div>`;
}
function openStepsSheet(){
  const {c, steps, idx} = COOK;
  const phases = [...new Set(steps.map(x=>x.ph))];
  openSheet(`<div class="sh-head"><h2>Passos</h2><button class="sh-done" data-close>Fechar</button></div>
    <div class="sh-body">${phases.map(ph=>`<p class="sh-sub">${esc(ph)}</p><div class="stl">${steps.map((x,i)=>x.ph!==ph ? '' : `<button class="st-row ${i < idx ? 'done' : i===idx ? 'cur' : ''}" data-jump="${i}">
        <span class="st-n num">${i < idx ? ICON.ok : i+1}</span><span class="st-t">${esc(x.t)}</span>${DB.timers[c.id + ':' + i] ? `<span class="st-tm num" data-clock="${c.id}:${i}">${mm(remain(DB.timers[c.id + ':' + i]))}</span>` : x.timer ? `<span class="st-d">${durLabel(x.timer)}</span>` : ''}</button>`).join('')}</div>`).join('')}
      <button class="btn ghost block danger-t" data-drop style="margin-top:18px">Abandonar preparo</button></div>`, el=>{
    el.addEventListener('click', e=>{
      const j = e.target.closest('[data-jump]'); if(j){ closeSheet(true); go(+j.dataset.jump); return }
      if(e.target.closest('[data-drop]')){ closeSheet(true); const cc = COOK.c; abandonCook(cc); location.hash = '#/r/' + cc.id }
    });
  }, {label:'Passos'});
}
function minimizeCook(){
  if(!COOK) return;
  const c = COOK.c, st = S(c); st.cookAt = COOK.idx; st.cookTs = Date.now(); save();
  const back = LAST_LIST && !LAST_LIST.startsWith('#/r/' + c.id + '/preparo') ? LAST_LIST : '#/r/' + c.id;
  location.hash = back;
}
function timerBlock(key, s){
  const T = DB.timers[key], r = T ? remain(T) : s.timer, done = T && !T.paused && r <= 0;
  const state = !T ? 'idle' : T.paused ? 'paused' : done ? 'done' : 'run';
  const add = s.bake ? 5 : 1, viaClock = DB.prefs.alarm && s.timer >= ALARM_MIN;
  return `<div class="timer ${done ? 'done' : ''}">
    <div class="lbl">${s.bake ? 'Forno: confira no mínimo do tempo' : 'Timer'}</div>
    <div class="clock" data-clock="${key}">${mm(r)}</div>
    <div class="trow">
      ${state==='idle' ? `<button class="tb main" data-act="tstart">Iniciar ${durLabel(s.timer)}</button>` : ''}
      ${state==='run' ? `<button class="tb main" data-act="tpause">Pausar</button><button class="tb" data-act="tadd">+${add} min</button>` : ''}
      ${state==='paused' ? `<button class="tb main" data-act="tresume">Continuar</button><button class="tb" data-act="treset">Zerar</button>` : ''}
      ${state==='done' ? `<button class="tb main" data-act="tadd">+${add} min</button><button class="tb" data-act="treset">Zerar</button>` : ''}
      ${s.bake && (state==='run' || state==='paused') ? `<button class="tb" data-act="tready" style="flex-basis:100%">Já está pronto</button>` : ''}
    </div>
    ${viaClock ? `<p class="via">Também toca no Relógio do iPhone.</p>` : ''}
  </div>`;
}
function cookClick(e){
  const b = e.target.closest('button'); if(!b || !COOK) return;
  if(b.dataset.actn!=null){ COOK.done = COOK.done || {}; const k = COOK.idx + ':' + b.dataset.actn; COOK.done[k] = !COOK.done[k]; drawCook(); return }
  const {c, steps} = COOK, key = c.id + ':' + COOK.idx, s = steps[COOK.idx], st = S(c);
  if(ingClick(b, c)) return drawCook();
  if(b.dataset.go!=null) return go(+b.dataset.go);
  const T = DB.timers[key];
  switch(b.dataset.act){
    case 'min': minimizeCook(); break;
    case 'steps': openStepsSheet(); break;
    case 'ings': openIngSheet(); break;
    case 'prev': go(COOK.idx - 1); break;
    case 'next': COOK.idx===steps.length - 1 ? openFinish() : go(COOK.idx + 1); break;
    case 'tstart':
      unlockAudio();
      DB.timers[key] = {end:Date.now() + s.timer*1000, start:Date.now(), total:s.timer, label:s.t, cake:c.id, idx:COOK.idx, bake:!!s.bake};
      save(); drawCook(); tick(); clockAlarm(s.timer); break;
    case 'tpause': T.paused = true; T.left = remain(T); save(); drawCook(); if(DB.prefs.alarm && T.total >= ALARM_MIN) toast('O timer do Relógio continua: pause lá também'); break;
    case 'tresume': T.paused = false; T.end = Date.now() + T.left*1000; T.rung = false; save(); drawCook(); tick(); break;
    case 'tadd': { const add = (s.bake ? 5 : 1)*60; T.end = Math.max(Date.now(), T.end) + add*1000; T.total += add; T.rung = false; T.paused = false; save(); drawCook(); tick(); clockAlarm(remain(T)); break }
    case 'treset': delete DB.timers[key]; save(); drawCook(); break;
    case 'tready': st.lastBake = Math.max(1, Math.round((Date.now() - T.start)/60000)); delete DB.timers[key]; save(); drawCook(); toast(`Tempo registrado: ${st.lastBake} min`); break;
  }
}
function openExitSheet(){
  const {c, idx, steps} = COOK;
  openSheet(`<div class="sh-head"><h2>Sair do preparo</h2><button class="sh-done" data-close>Voltar</button></div>
    <div class="sh-body"><p class="cap" style="margin-top:0">Você está no passo ${idx+1} de ${steps.length}.</p>
      <button class="btn primary block" data-ex="pause">Pausar e continuar depois</button>
      <button class="btn ghost block danger-t" data-ex="drop">Abandonar preparo</button>
      <p class="cap">Abandonar zera os passos, os timers e os itens marcados. A receita continua no cardápio e a despensa não muda.</p></div>`, el=>{
    el.addEventListener('click', e=>{
      const b = e.target.closest('[data-ex]'); if(!b) return;
      const st = S(c); closeSheet(true);
      if(b.dataset.ex==='pause'){ st.cookAt = COOK.idx; save() } else abandonCook(c);
      location.hash = '#/r/' + c.id;
    });
  }, {label:'Sair do preparo'});
}
function abandonCook(c){
  if(!c) return;
  const st = S(c), keys = Object.keys(DB.timers).filter(k=>k.startsWith(c.id + ':'));
  const snap = {cookAt:st.cookAt, checks:Object.assign({}, st.checks), planId:st.planId, lastBake:st.lastBake, timers:Object.fromEntries(keys.map(k=>[k, DB.timers[k]]))};
  st.cookAt = null; st.checks = {}; st.planId = null; st.lastBake = null; keys.forEach(k=>delete DB.timers[k]); save();
  toast('Preparo abandonado. A despensa não mudou.', {label:'Desfazer', fn:()=>{
    Object.assign(st, {cookAt:snap.cookAt, cookTs:Date.now(), checks:snap.checks, planId:snap.planId, lastBake:snap.lastBake});
    Object.assign(DB.timers, snap.timers); save(); if(keys.length) tick(); refresh();
  }});
}
function go(i){
  if(!COOK) return;
  COOK.idx = Math.min(Math.max(0, i), COOK.steps.length - 1);
  history.replaceState(null, '', `#/r/${COOK.c.id}/preparo/${COOK.idx}`);
  const st = S(COOK.c); st.cookAt = COOK.idx; st.cookTs = Date.now(); save(); drawCook();
  const body = $('#cook .cook-body'); if(body) body.scrollTop = 0;
}
function openIngSheet(){
  const {c, cc, top} = COOK;
  openSheet(`<div class="sh-head"><h2>Ingredientes</h2><button class="sh-done" data-close>Pronto</button></div><div class="sh-body"></div>`, el=>{
    const draw = () => { el.querySelector('.sh-body').innerHTML = `<p class="cap">${c.scale==='forma' ? 'Forma ' + lowerFirst(cc.pan.n) : servesTxt(c, cc.serves) + (cc.mold ? `, forma de ${moldTxt(cc.mold)}` : '')}.</p>` + ingList(c, cc, top, S(c)) };
    draw();
    el.addEventListener('click', e=>{ const b = e.target.closest('button'); if(b && ingClick(b, c)) draw() });
  }, {label:'Ingredientes', onClose:()=>{ if(COOK) drawCook() }});
}
/* Fotos do histórico: ficam no IndexedDB (o localStorage tem uns 5 MB), uma por registro, pela id. */
const PH = (()=>{
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej)=>{
    const r = indexedDB.open('receitas-fotos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('fotos');
    r.onsuccess = () => res(r.result); r.onerror = () => { dbp = null; rej(r.error) };
  }));
  const run = (mode, fn) => db().then(d=>new Promise((res, rej)=>{
    const t = d.transaction('fotos', mode), q = fn(t.objectStore('fotos'));
    t.oncomplete = () => res(q.result); t.onerror = () => rej(t.error);
  }));
  return {put:(k, b)=>run('readwrite', s=>s.put(b, k)), get:k=>run('readonly', s=>s.get(k)),
    del:k=>run('readwrite', s=>s.delete(k)), clear:()=>run('readwrite', s=>s.clear())};
})();
/* Reduz para no máximo 1600 px no lado maior, em JPEG: uma foto do iPhone cai de ~3 MB para ~300 KB. */
async function shrinkPhoto(file){
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width*k); cv.height = Math.round(bmp.height*k);
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height); bmp.close && bmp.close();
  return new Promise((res, rej)=>cv.toBlob(b=>b ? res(b) : rej(new Error('foto')), 'image/jpeg', .82));
}
let PH_URLS = [];
function loadPhotos(){
  PH_URLS.forEach(u=>URL.revokeObjectURL(u)); PH_URLS = [];
  document.querySelectorAll('img[data-ph]').forEach(im=>{
    PH.get(im.dataset.ph).then(b=>{
      if(!b){ const w = im.closest('.h-ph'); if(w) w.remove(); return }
      const u = URL.createObjectURL(b); PH_URLS.push(u); im.src = u;
    }).catch(()=>{});
  });
}
function viewPhoto(src){
  const v = document.createElement('div'); v.className = 'ph-view'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Foto');
  v.innerHTML = `<img src="${src}" alt=""><button class="icon-btn" aria-label="Fechar">${ICON.close}</button>`;
  v.onclick = () => v.remove();
  document.body.appendChild(v);
}
function openFinish(){
  const {c, cc, top} = COOK, st = S(c);
  let rating = 0, photo = null, photoUrl = null;
  openSheet(`<div class="sh-head"><h2>Pronto</h2><button class="sh-done" data-close>Fechar</button></div>
    <div class="sh-body fin">
      <p class="sh-q">Como ficou?</p>
      <div class="stars" role="radiogroup" aria-label="Nota">${[1,2,3,4,5].map(n=>`<button class="star" role="radio" aria-checked="false" data-star="${n}" aria-label="${n} de 5">${ICON.star}</button>`).join('')}</div>
      ${cc.time ? `<label><span>Tempo real de forno</span><span class="amt"><input id="fin-t" inputmode="numeric" value="${st.lastBake || ''}" placeholder="${cc.time[0]}–${cc.time[1]}"><span>min</span></span></label>` : ''}
      <label><span>Observação <em>opcional</em></span><textarea id="fin-n" placeholder="Ex.: ficou ótimo; da próxima vez, menos sal."></textarea></label>
      <div class="fin-ph"><span class="ttl">Foto <em>opcional</em></span>
        <label class="ph-pick"><input id="fin-p" type="file" accept="image/*" aria-label="Adicionar foto"><span class="ph-empty">${ICON.camera}<span>Adicionar foto</span></span><img alt="Foto do preparo" hidden></label>
        <button class="link" data-ph-rm hidden>Remover foto</button></div>
      <p class="cap">O que você usou sai da despensa. Itens sem quantidade continuam marcados.</p>
      <div class="actions">
        <button class="btn primary block" data-fin="save">Salvar e concluir</button>
        <button class="btn ghost block" data-fin="skip">Concluir sem registrar</button>
      </div>
    </div>`, el=>{
    const inp = el.querySelector('#fin-p'), pick = el.querySelector('.ph-pick'), img = pick.querySelector('img'), rm = el.querySelector('[data-ph-rm]');
    const showPhoto = b => {
      if(photoUrl) URL.revokeObjectURL(photoUrl);
      photo = b; photoUrl = b ? URL.createObjectURL(b) : null;
      img.hidden = !b; if(b) img.src = photoUrl; else img.removeAttribute('src');
      pick.classList.toggle('has', !!b); rm.hidden = !b; inp.value = '';
    };
    inp.onchange = async ()=>{
      const f = inp.files && inp.files[0]; if(!f) return;
      try{ showPhoto(await shrinkPhoto(f)) }catch(err){ toast('Não deu para abrir essa foto') }
    };
    el.addEventListener('click', e=>{
      if(e.target.closest('[data-ph-rm]')){ showPhoto(null); return }
      const s = e.target.closest('[data-star]');
      if(s){ rating = +s.dataset.star; el.querySelectorAll('[data-star]').forEach(x=>x.setAttribute('aria-checked', +x.dataset.star <= rating)); return }
      const f = e.target.closest('[data-fin]'); if(!f) return;
      if(f.dataset.fin==='skip') return finishCook(null);
      const ti = el.querySelector('#fin-t'), actual = ti ? Math.round(num(ti.value)) : 0, id = 'h' + uid();
      if(photo){ PH.put(id, photo).catch(()=>toast('A foto não foi salva')); if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(()=>{}) }
      finishCook({id, photo: !!photo || undefined, at:Date.now(), cake:c.id, name:c.name, pan: cc.pan ? cc.pan.id : null, serves: cc.serves || null, mold: cc.mold || undefined, top: top ? top.id : null, f:+cc.f.toFixed(3),
        rating, note:el.querySelector('#fin-n').value.trim(), exp: cc.time ? [cc.time[0], cc.time[1]] : null, actual: actual > 0 ? actual : null});
    });
  }, {label:'Pronto'});
}
function finishCook(entry){
  const {c, cc, top} = COOK, st = S(c);
  const {snap, gone} = deduct(c, cc, top);
  if(st.planId) DB.plan = DB.plan.filter(p=>p.id!==st.planId);
  st.cookAt = null; st.lastBake = null; st.checks = {}; st.planId = null;
  Object.keys(DB.timers).filter(k=>k.startsWith(c.id + ':')).forEach(k=>delete DB.timers[k]);
  if(entry) DB.history.push(entry);
  save(); closeSheet(true);
  location.hash = '#/r/' + c.id;
  const msg = gone.length ? `Despensa atualizada. Acabou: ${join(gone.map(p=>lowerFirst(pname(p))))}.` : 'Despensa atualizada.';
  setTimeout(()=>{
    toast(msg, {label:'Desfazer', fn:()=>{ DB.pantry = snap; save(); refresh(); toast('Despensa restaurada') }});
    const sg = entry && ovenSuggestion(); if(sg) setTimeout(()=>suggestSheet(sg), 600);
  }, 50);
}
function suggestSheet(sg){
  openSheet(`<div class="sh-head"><h2>Ajustar o forno?</h2></div>
    <div class="sh-body"><p>Nas duas últimas vezes, o forno levou ${Math.abs(sg)} min ${sg > 0 ? 'a mais' : 'a menos'} que o previsto. Quer ${sg > 0 ? 'somar' : 'tirar'} ${Math.abs(sg)} min em todos os tempos de forno?</p>
      <p class="cap">Dá para mudar depois em Ajustes.</p>
      <button class="btn primary block" data-sg="ok">Ajustar ${sg > 0 ? '+' : '−'}${Math.abs(sg)} min</button>
      <button class="btn ghost block" data-sg="no">Agora não</button></div>`, el=>{
    el.addEventListener('click', e=>{
      const b = e.target.closest('[data-sg]'); if(!b) return;
      if(b.dataset.sg==='ok'){ applyOvenTime(DB.prefs.oven.time + sg); toast('Tempo de forno ajustado') }
      else { DB.prefs.oven.changedAt = Date.now(); save() }
      closeSheet(true); refresh();
    });
  }, {label:'Ajustar o forno'});
}
const remain = T => T.paused ? T.left : (T.end - Date.now())/1000;

(function(){
  const el = $('#cook'); let sx = 0, sy = 0, ok = false;
  el.addEventListener('click', cookClick);
  el.addEventListener('touchstart', e=>{ ok = !e.target.closest('input,textarea,.timer,.mini'); sx = e.touches[0].clientX; sy = e.touches[0].clientY }, {passive:true});
  el.addEventListener('touchend', e=>{
    if(!ok || !COOK) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if(Math.abs(dx) > 60 && Math.abs(dy) < 50){ if(dx < 0){ if(COOK.idx < COOK.steps.length - 1) go(COOK.idx + 1) } else if(COOK.idx > 0) go(COOK.idx - 1) }
  }, {passive:true});
})();

let ticking = null;
function tick(){
  if(ticking) return;
  ticking = setInterval(()=>{
    const live = Object.entries(DB.timers).filter(([,T])=>!T.paused);
    if(!live.length && !ringing){ clearInterval(ticking); ticking = null; return }
    for(const [k,T] of live){
      const r = remain(T);
      document.querySelectorAll(`[data-clock="${k}"]`).forEach(el=>el.textContent = mm(r));
      if(r <= 0 && !T.rung){
        T.rung = true;
        const c = REC(T.cake); if(T.bake && c) S(c).lastBake = Math.round(T.total/60);
        save(); ring(k, T); if(COOK) drawCook();
      }
    }
  }, 250);
}
let ac = null, ringing = null;
/* 'ambient' toca o alarme por cima da música de outros apps. 'playback' faria o iPhone parar a música.
   Em troca, no modo silencioso o alarme não tem som: ficam a vibração e o aviso na tela. */
function unlockAudio(){
  try{
    if(navigator.audioSession) navigator.audioSession.type = 'ambient';
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if(ac.state==='suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(); g.gain.value = 0; o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .01);
  }catch(e){}
}
function beep(){
  if(!ac) return; const t = ac.currentTime;
  [0,.22,.44].forEach(d=>{ const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = 880;
    g.gain.setValueAtTime(0, t+d); g.gain.linearRampToValueAtTime(.35, t+d+.02); g.gain.exponentialRampToValueAtTime(.001, t+d+.18);
    o.connect(g).connect(ac.destination); o.start(t+d); o.stop(t+d+.2) });
}
/* Vibração. O Safari do iPhone não tem navigator.vibrate; no iOS 18 ou mais novo, alternar um
   <input switch> gera um toque do motor de vibração. Em versões antigas não faz nada. */
let hapticEl = null;
function haptic(n){
  n = n || 1;
  if(navigator.vibrate){ navigator.vibrate([].concat(...Array(n).fill([220,140]))); return }
  try{
    if(!hapticEl){
      hapticEl = document.createElement('label'); hapticEl.setAttribute('aria-hidden', 'true');
      hapticEl.style.cssText = 'position:fixed;left:-200px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
      hapticEl.innerHTML = '<input type="checkbox" switch tabindex="-1">';
      document.body.appendChild(hapticEl);
    }
    for(let i = 0; i < n; i++) setTimeout(()=>hapticEl.click(), i*180);
  }catch(e){}
}
function ring(k, T){
  const c = REC(T.cake), el = $('#ring');
  el.innerHTML = `${c ? swatch(c,'lg') : ''}<h2>${esc(T.label)}</h2><p>Tempo esgotado. ${T.bake ? 'Confira o ponto.' : 'Siga para o próximo passo.'}</p>
    <button data-r="ok">Ok</button>${T.bake ? '<button data-r="add">Mais 5 minutos</button>' : ''}`;
  el.hidden = false; beep(); haptic(3); clearInterval(ringing); let n = 0;
  ringing = setInterval(()=>{ beep(); haptic(3); if(++n > 40) stopRing() }, 1500);
  el.onclick = e=>{ const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.r==='add'){ T.end = Date.now() + 300e3; T.total += 300; T.rung = false; save(); tick(); clockAlarm(300) }
    stopRing(); if(COOK) drawCook() };
}
function stopRing(){ clearInterval(ringing); ringing = null; $('#ring').hidden = true }
async function requestWake(){
  try{
    if(!('wakeLock' in navigator)) throw new Error('sem wakeLock');
    if(!wakeLock){ wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', ()=>{ wakeLock = null }) }
  }catch(e){ wakeLock = null; wakeHint() }
}
/* Sem como manter a tela acesa (iOS antigo ou recusa do sistema): avisa uma vez por sessão. */
const WAKE_TIP = 'desligue o Bloqueio Automático em Ajustes > Tela e Brilho';
let WAKE_HINTED = false;
function wakeHint(){
  if(WAKE_HINTED || !COOK || document.visibilityState!=='visible') return;
  WAKE_HINTED = true;
  toast(`A tela pode apagar durante o preparo. Para evitar, ${WAKE_TIP}.`, null, 7000);
}
function releaseWake(){ if(wakeLock){ wakeLock.release().catch(()=>{}); wakeLock = null } }
document.addEventListener('visibilitychange', ()=>{
  if(document.visibilityState==='visible'){
    if(COOK && DB.prefs.wake && !wakeLock) requestWake();
    if(Object.keys(DB.timers).length) tick();
  }
});

/* sem zoom: pinça e toque duplo */
['gesturestart','gesturechange','gestureend'].forEach(ev=>document.addEventListener(ev, e=>e.preventDefault(), {passive:false}));

/* início */
if('serviceWorker' in navigator && location.protocol==='https:'){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
  // O app abre pela cópia salva; quando o servidor tem versão nova, o sw.js avisa aqui.
  navigator.serviceWorker.addEventListener('message', e=>{
    if(e.data && e.data.type==='update') toast('Nova versão do app', {label:'Atualizar', fn:()=>location.reload()}, 12000);
  });
}
if(Object.keys(DB.timers).length) tick();
route();
