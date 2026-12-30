// Dados de exemplo das capturas da loja. Nada é gravado nem marca alarme.
NATIVO.salvar = () => {};
const dia = n => shiftIso(todayIso(), n);
DB.pantry = {}; SEED.forEach(p=>{ DB.pantry[p] = {q:null, at:Date.now()} });
['arroz', 'azeite', 'alho', 'cebola', 'ovo'].forEach(p=>{ if(CAT[p]) DB.pantry[p] = {q:null, at:Date.now()} });
Object.values(DB.cakes).forEach(s=>{ s.cookAt = null }); DB.timers = {}; DB.extras = []; DB.bought = [];
DB.favs = ['moqueca', 'risoto-cogumelos', 'cenoura'];
DB.plan = [];
[['moqueca', 0], ['frango-assado', 1], ['risoto-cogumelos', 2], ['tacos-carne', 3], ['salmao-brocolis', 4], ['lasanha', 5], ['sopa-capeletti', 6]].forEach(([id, n])=>planNew(REC(id), dia(n)));
const hoje = REC('moqueca');
for(const e of needs(hoje, calc(hoje), topOf(hoje)).values()) DB.pantry[e.p] = {q:null, at:Date.now()};
