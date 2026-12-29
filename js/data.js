'use strict';
/* =========================================================
   DADOS
   Todas as receitas de bolo estão calibradas para a forma
   retangular 20×30 cm (fator 1). Coberturas também.
   u: g | ml | un | cc (colher de chá) | pitada
   s: texto curto usado dentro dos passos
   cup: g por xícara de 240 ml · sp: g por colher de sopa
   each: peso de uma unidade para a dica "≈ 2 cenouras"
   ========================================================= */
const PANS = [
  {id:'r2030', n:'Retangular 20×30 cm', shape:'ret',  vol:1,    area:1,    dt:0},
  {id:'r2233', n:'Retangular 22×33 cm', shape:'ret',  vol:1.21, area:1.21, dt:0},
  {id:'r2535', n:'Retangular 25×35 cm', shape:'ret',  vol:1.46, area:1.46, dt:0},
  {id:'q2020', n:'Quadrada 20×20 cm',   shape:'ret',  vol:.67,  area:.67,  dt:0},
  {id:'c20',   n:'Redonda 20 cm',       shape:'round',vol:.52,  area:.52,  dt:0},
  {id:'c24',   n:'Redonda 24 cm',       shape:'round',vol:.75,  area:.75,  dt:0},
  {id:'f22',   n:'Com furo 22 cm',      shape:'tube', vol:.8,   area:.6,   dt:5},
  {id:'f24',   n:'Com furo 24 cm',      shape:'tube', vol:1,    area:.72,  dt:5},
  {id:'f26',   n:'Com furo 26 cm',      shape:'tube', vol:1.2,  area:.85,  dt:8},
  {id:'ing',   n:'Bolo inglês 26×11 cm',shape:'loaf', vol:.55,  area:.48,  dt:12}
];
/* Formas de panetone, em cm. A massa crua sai do volume: 0,4 g por ml, média entre as
   forminhas de papel vendidas como 250 g (9×9) e 500 g (13,4×9,5). */
const MOLDS = [
  {d:11,   h:10,  n:'11 × 10 cm'},
  {d:13.4, h:9.5, n:'Papel de 500 g'},
  {d:9,    h:9,   n:'Papel de 250 g'}
];
const MOLD_G_ML = .4;
const OVOS = {id:'ovos', n:'Ovos', u:'un', s:'ovos', s1:'ovo', egg:true};
const SAL = {id:'sal', n:'Sal', q:1, u:'pitada', s:'de sal'};
const FERM = q => ({id:'fermento', n:'Fermento químico em pó', q, u:'g', s:'de fermento', sp:12});
const FAR = q => ({id:'farinha', n:'Farinha de trigo', q, u:'g', s:'de farinha de trigo', cup:120});
const ACU = (q,n) => ({id:'acucar', n:n||'Açúcar refinado', q, u:'g', s:'de açúcar', cup:180});
const OLEO = q => ({id:'oleo', n:'Óleo (girassol ou canola)', q, u:'ml', s:'de óleo'});
const LEITE = (q,s) => ({id:'leite', n:'Leite integral', q, u:'ml', s:s||'de leite'});

const CAKES = [
{ id:'cenoura', name:'Bolo de cenoura', tone:'#E07B2E', top2:'#4A2C1E', toneInk:'#fff',
  desc:'Massa laranja e fofa de liquidificador, com casquinha de chocolate.',
  temp:180, bake:[30,40], key:'cenoura', tops:['casquinha','brigadeiro','ganache'],
  ing:[{id:'cenoura', n:'Cenoura descascada e picada', q:250, u:'g', s:'de cenoura', each:{g:125,one:'cenoura grande',many:'cenouras grandes'}},
       {...OVOS,q:3.3}, OLEO(170), ACU(275), FAR(250), FERM(12), SAL],
  steps:[
    {t:'Bata a base', d:'No liquidificador, bata {cenoura}, {ovos} e {oleo} até virar um creme liso, sem nenhum pedaço de cenoura.', timer:180},
    {t:'Misture os secos', d:'Numa tigela grande, misture {acucar}, {farinha} e {sal}.'},
    {t:'Junte tudo', d:'Despeje o creme na tigela e misture com fouet só até não ver mais farinha seca. Não bata demais: o bolo fica borrachudo.'},
    {t:'Fermento', d:'Junte {fermento} e mexa delicadamente. Despeje na forma.'}],
  tips:['Pedaços de cenoura afundam e pesam a massa: bata até ficar realmente liso.','A farinha vai à mão, não no liquidificador.','Cobertura quente sobre bolo quente é o que forma a casquinha.']},

{ id:'banana', name:'Bolo de banana', tone:'#E3B23C', toneInk:'#2A2108',
  desc:'Mesma base do de cenoura, com banana bem madura. Menos açúcar, mais aroma.',
  temp:180, bake:[35,45], key:'banana', tops:['casquinha','acucar-canela','ganache'],
  ing:[{id:'banana', n:'Banana nanica bem madura, sem casca', q:300, u:'g', s:'de banana', each:{g:100,one:'banana nanica',many:'bananas nanicas'}},
       {...OVOS,q:3}, OLEO(150), ACU(200), FAR(250), FERM(12), SAL,
       {id:'canela', n:'Canela em pó', q:1, u:'cc', s:'de canela', opt:true}],
  steps:[
    {t:'Bata a base', d:'No liquidificador, bata {banana}, {ovos} e {oleo} até ficar um creme liso.', timer:120},
    {t:'Misture os secos', d:'Numa tigela, misture {acucar}, {farinha}, {sal} e {canela}.'},
    {t:'Junte tudo', d:'Despeje o creme na tigela e misture com fouet só até incorporar.'},
    {t:'Fermento', d:'Junte {fermento}, mexa delicadamente e despeje na forma.'}],
  tips:['Use bananas com a casca cheia de pintas pretas: são mais doces e perfumadas.','A massa é densa; faça o teste do palito bem no centro.']},

{ id:'milho', name:'Bolo de milho verde', tone:'#F2C230', toneInk:'#2A2208',
  desc:'Bolo de milho de liquidificador, úmido e com sabor marcado de milho.',
  temp:180, bake:[40,50], key:'milho', tops:['nenhuma','acucar-canela','goiabada'],
  ing:[{id:'milho', n:'Milho verde escorrido (lata ou espiga)', q:340, u:'g', s:'de milho verde', each:{g:170,one:'lata escorrida',many:'latas escorridas'}},
       LEITE(120), {...OVOS,q:4}, OLEO(100), ACU(250),
       {id:'fuba', n:'Fubá mimoso', q:150, u:'g', s:'de fubá', cup:160}, FAR(120), FERM(14), SAL],
  steps:[
    {t:'Bata o milho', d:'No liquidificador, bata {milho} com {leite} até virar um creme bem fino.', timer:180},
    {t:'Complete a base', d:'Junte {ovos}, {oleo} e {acucar} e bata mais 1 minuto.', timer:60},
    {t:'Misture os secos', d:'Numa tigela, misture {fuba}, {farinha} e {sal}.'},
    {t:'Junte tudo', d:'Despeje o creme na tigela e misture com fouet até ficar homogêneo.'},
    {t:'Fermento', d:'Junte {fermento}, mexa delicadamente e despeje na forma.'}],
  tips:['Com milho de espiga, use os grãos crus cortados rente ao sabugo (3 a 4 espigas).','Para textura mais lisa, passe o creme de milho pela peneira antes de juntar os ovos.']},

{ id:'fuba', name:'Bolo de fubá', tone:'#D9A441', toneInk:'#2A1E08',
  desc:'O bolo de vó: fofo, perfumado, perfeito com café.',
  temp:180, bake:[40,45], key:'fuba', tops:['nenhuma','goiabada','acucar-canela'],
  ing:[{id:'fuba', n:'Fubá mimoso', q:250, u:'g', s:'de fubá', cup:160}, FAR(190), ACU(220), {...OVOS,q:3},
       OLEO(190), LEITE(380), FERM(14), SAL,
       {id:'erva', n:'Erva-doce em grão', q:1, u:'cc', s:'de erva-doce', opt:true}],
  steps:[
    {t:'Bata os líquidos', d:'No liquidificador, bata {ovos}, {leite}, {oleo} e {acucar}.', timer:120},
    {t:'Misture os secos', d:'Numa tigela, misture {fuba}, {farinha}, {sal} e {erva}.'},
    {t:'Junte tudo', d:'Despeje os líquidos na tigela e misture com fouet até ficar liso.'},
    {t:'Fermento', d:'Junte {fermento}, mexa delicadamente e despeje na forma.'}],
  tips:['Fubá mimoso (o mais fino) deixa o bolo macio; o comum deixa arenoso.','A massa é líquida mesmo. Não corrija com mais farinha.']},

{ id:'chocolate', name:'Bolo de chocolate', tone:'#5A3324', toneInk:'#fff',
  desc:'Fofo e escuro, com leite quente para abrir o sabor do chocolate.',
  temp:180, bake:[35,40], key:'farinha', tops:['brigadeiro','ganache','casquinha'],
  ing:[{id:'choc', n:'Chocolate em pó 50%', q:80, u:'g', s:'de chocolate em pó', cup:90, sp:7},
       FAR(240), ACU(250), {...OVOS,q:3}, OLEO(120), LEITE(240,'de leite quente'), FERM(12), SAL],
  steps:[
    {t:'Bata a base', d:'No liquidificador, bata {ovos}, {oleo} e {acucar} até clarear.', timer:120},
    {t:'Misture os secos', d:'Numa tigela, peneire {farinha}, {choc} e {sal}.'},
    {t:'Junte tudo', d:'Despeje a base na tigela e junte {leite} aos poucos, misturando com fouet até ficar liso e brilhante.'},
    {t:'Fermento', d:'Junte {fermento}, mexa delicadamente e despeje na forma.'}],
  tips:['Leite quente (ou metade café) dissolve o cacau e intensifica o sabor.','Peneirar o chocolate evita grumos secos na massa.']},

{ id:'laranja', name:'Bolo de laranja com casca', tone:'#F08A24', toneInk:'#fff',
  desc:'A laranja inteira vai ao liquidificador. Perfume intenso, com calda.',
  temp:180, bake:[35,40], key:'laranja', tops:['calda-laranja','casquinha','nenhuma'],
  ing:[{id:'laranja', n:'Laranja-pera com casca, sem miolo branco e sementes', q:200, u:'g', s:'de laranja', each:{g:200,one:'laranja grande',many:'laranjas grandes'}},
       {...OVOS,q:4}, OLEO(180), ACU(300), FAR(280), FERM(14), SAL],
  steps:[
    {t:'Prepare a laranja', d:'Lave bem {laranja}, corte em 8 gomos e retire o miolo branco do centro e todas as sementes. Eles amargam o bolo.'},
    {t:'Bata a base', d:'No liquidificador, bata a laranja com {ovos}, {oleo} e {acucar} até não ver pedaços de casca.', timer:180},
    {t:'Misture os secos', d:'Numa tigela, misture {farinha} e {sal}.'},
    {t:'Junte tudo', d:'Despeje o creme na tigela e misture com fouet só até incorporar.'},
    {t:'Fermento', d:'Junte {fermento}, mexa delicadamente e despeje na forma.'}],
  tips:['Laranja de casca fina amarga menos. Laranja-lima não serve: falta acidez.','Se for a primeira vez, use só metade da casca para conhecer o amargor.']},

{ id:'limao', name:'Bolo de limão', tone:'#9DBF3B', toneInk:'#1C2408',
  desc:'Massa úmida de iogurte com raspas de limão e glacê ácido.',
  temp:180, bake:[35,40], key:'iogurte', tops:['glace-limao','nenhuma'],
  ing:[{id:'limoes', n:'Limão-taiti (raspas)', q:2, u:'un', s:'limões', s1:'limão', r:1},
       ACU(250), {id:'iogurte', n:'Iogurte natural integral', q:170, u:'g', s:'de iogurte', each:{g:170,one:'pote',many:'potes'}},
       {...OVOS,q:3}, OLEO(120), {id:'suco', n:'Suco de limão', q:60, u:'ml', s:'de suco de limão'}, FAR(260), FERM(12), SAL],
  steps:[
    {t:'Perfume o açúcar', d:'Rale a casca de {limoes} direto sobre {acucar} (só a parte verde). Esfregue com os dedos por 1 minuto: o óleo da casca passa para o açúcar.'},
    {t:'Bata a base', d:'No liquidificador, bata o açúcar perfumado com {iogurte}, {ovos}, {oleo} e {suco}.', timer:90},
    {t:'Misture os secos', d:'Numa tigela, misture {farinha} e {sal}.'},
    {t:'Junte tudo', d:'Despeje o creme na tigela e misture com fouet só até incorporar.'},
    {t:'Fermento', d:'Junte {fermento}, mexa delicadamente e despeje na forma.'}],
  tips:['A parte branca da casca amarga; rale só a verde.','Esprema o suco depois de ralar: limão inteiro é mais fácil de ralar.']},

{ id:'coco', name:'Bolo de coco', tone:'#C9B79C', toneInk:'#2A2216',
  desc:'Fofo, com coco na massa e calda molhadinha de leite de coco.',
  temp:180, bake:[35,40], key:'coco', tops:['calda-coco','nenhuma','brigadeiro'],
  ing:[{id:'coco', n:'Coco ralado sem açúcar', q:100, u:'g', s:'de coco ralado', cup:80},
       {...OVOS,q:4}, {id:'lcoco', n:'Leite de coco', q:200, u:'ml', s:'de leite de coco', each:{g:200,one:'vidro',many:'vidros'}},
       LEITE(100), OLEO(100), ACU(250), FAR(250), FERM(14), SAL],
  steps:[
    {t:'Hidrate o coco', d:'Misture {coco} com {leite} e deixe 10 minutos. O coco amacia e não fica seco no bolo.', timer:600},
    {t:'Bata a base', d:'No liquidificador, bata {ovos}, {lcoco}, {oleo} e {acucar}.', timer:90},
    {t:'Misture os secos', d:'Numa tigela, misture {farinha} e {sal}.'},
    {t:'Junte tudo', d:'Despeje a base e o coco hidratado na tigela e misture com fouet só até incorporar.'},
    {t:'Fermento', d:'Junte {fermento}, mexa delicadamente e despeje na forma.'}],
  tips:['Coco fresco ralado fica ainda melhor: use o dobro do peso e pule a hidratação.']},

{ id:'aipim', name:'Bolo de aipim', tone:'#B98B4E', toneInk:'#fff',
  desc:'Sem farinha: cremoso por dentro, bem dourado por fora.',
  temp:200, bake:[45,55], key:'aipim', tops:['nenhuma','acucar-canela'], noLeaven:true,
  done:'Está pronto quando a superfície estiver bem dourada e firme. O centro fica cremoso: o palito sai úmido, mas sem massa líquida.',
  cool:{t:'Deixe esfriar por completo', d:'Bolo de aipim firma ao esfriar. Cortado quente, desmancha. Espere pelo menos 1 hora antes de desenformar e cortar.', timer:3600},
  ing:[{id:'aipim', n:'Aipim cru ralado fino, sem o fio central', q:500, u:'g', s:'de aipim ralado'},
       {...OVOS,q:3}, ACU(220), {id:'lcoco', n:'Leite de coco', q:200, u:'ml', s:'de leite de coco', each:{g:200,one:'vidro',many:'vidros'}},
       LEITE(200), {id:'manteiga', n:'Manteiga derretida', q:40, u:'g', s:'de manteiga derretida', sp:15},
       {id:'coco', n:'Coco ralado sem açúcar', q:50, u:'g', s:'de coco ralado', cup:80},
       {id:'queijo', n:'Queijo parmesão ralado', q:30, u:'g', s:'de parmesão', sp:6, opt:true}, SAL],
  steps:[
    {t:'Rale o aipim', d:'Descasque o aipim, corte ao meio no comprimento, retire o fio duro do centro e rale no ralo fino até ter {aipim}.'},
    {t:'Bata os líquidos', d:'No liquidificador, bata {ovos}, {acucar}, {lcoco}, {leite}, {manteiga} e {sal}.', timer:60},
    {t:'Junte tudo', d:'Numa tigela, misture o aipim, os líquidos, {coco} e {queijo} até ficar homogêneo. Despeje na forma.'}],
  tips:['O bolo é baixinho e denso por natureza: não leva fermento.','Aipim congelado já descascado funciona; descongele e escorra antes de ralar.']},

{ id:'formigueiro', name:'Bolo formigueiro', tone:'#E9DCC6', toneInk:'#2A2216',
  desc:'Massa amanteigada de baunilha pontilhada de chocolate granulado.',
  temp:180, bake:[35,40], key:'farinha', tops:['brigadeiro','ganache','nenhuma'],
  ing:[{...OVOS,q:3}, ACU(220), LEITE(200), OLEO(120),
       {id:'baunilha', n:'Extrato de baunilha', q:1, u:'cc', s:'de baunilha'},
       FAR(260), SAL, {id:'granulado', n:'Chocolate granulado', q:100, u:'g', s:'de granulado', sp:12}, FERM(12)],
  steps:[
    {t:'Bata a base', d:'No liquidificador, bata {ovos}, {acucar}, {leite}, {oleo} e {baunilha}.', timer:90},
    {t:'Misture os secos', d:'Numa tigela, misture {farinha} e {sal}. Separe 1 colher de sopa dessa mistura.'},
    {t:'Junte tudo', d:'Despeje a base na tigela e misture com fouet só até incorporar.'},
    {t:'Granulado e fermento', d:'Passe {granulado} na colher de farinha separada (assim ele não afunda). Junte à massa com {fermento} e misture delicadamente. Despeje na forma.'}],
  tips:['Granulado de chocolate de verdade (não o sabor chocolate) derrete menos e marca melhor.']},

{ id:'maca', name:'Bolo de maçã com canela', tone:'#B8432F', toneInk:'#fff',
  desc:'Massa de canela e mascavo com cubinhos de maçã por todo o bolo.',
  temp:180, bake:[40,45], key:'maca', tops:['acucar-canela','nenhuma','calda-laranja'],
  ing:[{id:'maca', n:'Maçã em cubinhos, com casca', q:300, u:'g', s:'de maçã', each:{g:150,one:'maçã média',many:'maçãs médias'}},
       {...OVOS,q:3}, {id:'mascavo', n:'Açúcar mascavo', q:100, u:'g', s:'de açúcar mascavo', cup:160}, ACU(100),
       OLEO(140), LEITE(100), FAR(250), {id:'canela', n:'Canela em pó', q:2, u:'cc', s:'de canela'}, FERM(12), SAL],
  steps:[
    {t:'Prepare a maçã', d:'Corte {maca} em cubos de 1 cm. Polvilhe 1 colher de sopa de farinha (tirada da receita) e misture: os cubos não afundam.'},
    {t:'Bata a base', d:'No liquidificador, bata {ovos}, {mascavo}, {acucar}, {oleo} e {leite}.', timer:120},
    {t:'Misture os secos', d:'Numa tigela, misture o resto de {farinha}, {canela} e {sal}.'},
    {t:'Junte tudo', d:'Despeje a base na tigela e misture com fouet só até incorporar.'},
    {t:'Maçã e fermento', d:'Junte {fermento} e a maçã e misture delicadamente com espátula. Despeje na forma.'}],
  tips:['Maçã fuji ou gala mantém a forma; evite as muito farinhentas.']}
];

/* when: quente (cobre o bolo quente) | morno | frio | none */
const TOPS = [
  {id:'nenhuma', name:'Sem cobertura', when:'none', desc:'Só o bolo. Polvilhe açúcar de confeiteiro se quiser.', ing:[], prep:[]},
  {id:'casquinha', name:'Casquinha de chocolate', when:'quente', desc:'A clássica do bolo de cenoura: fina e firme por cima.',
   ing:[{id:'tacucar', n:'Açúcar refinado', q:150, u:'g', s:'de açúcar', cup:180},
        {id:'tchoc', n:'Chocolate em pó 50%', q:35, u:'g', s:'de chocolate em pó', sp:7},
        {id:'tmant', n:'Manteiga', q:15, u:'g', s:'de manteiga', sp:15},
        {id:'tleite', n:'Leite', q:85, u:'ml', s:'de leite'}],
   prep:[{t:'Comece a cobertura', d:'Numa panela, junte {tacucar}, {tchoc}, {tmant} e {tleite}.'},
         {t:'Ferva a cobertura', d:'Leve ao fogo médio mexendo sempre. Conte o tempo a partir da fervura, até engrossar levemente. Mais 1 a 2 minutos deixam a casquinha mais dura.', timer:240}],
   apply:'Fure o bolo quente com um garfo e espalhe a cobertura ainda quente. Deixe esfriar para a casquinha firmar.', applyTimer:1800},
  {id:'brigadeiro', name:'Brigadeiro', when:'morno', desc:'Cremoso, de colher. Fica mole mesmo depois de frio.',
   ing:[{id:'tlc', n:'Leite condensado', q:395, u:'g', s:'de leite condensado', each:{g:395,one:'lata',many:'latas'}},
        {id:'tchoc', n:'Chocolate em pó 50%', q:28, u:'g', s:'de chocolate em pó', sp:7},
        {id:'tmant', n:'Manteiga', q:15, u:'g', s:'de manteiga', sp:15},
        {id:'tcreme', n:'Creme de leite', q:100, u:'g', s:'de creme de leite', each:{g:200,one:'caixinha',many:'caixinhas'}}],
   prep:[{t:'Cozinhe o brigadeiro', d:'Numa panela, junte {tlc}, {tchoc} e {tmant}. Cozinhe em fogo baixo mexendo sempre, até engrossar e começar a soltar do fundo.', timer:480},
         {t:'Deixe cremoso', d:'Desligue o fogo e misture {tcreme}. Reserve.'}],
   apply:'Espalhe o brigadeiro sobre o bolo morno.'},
  {id:'ganache', name:'Ganache', when:'frio', desc:'Chocolate meio amargo e creme de leite. Brilhante e menos doce.',
   ing:[{id:'tmeio', n:'Chocolate meio amargo picado', q:200, u:'g', s:'de chocolate meio amargo'},
        {id:'tcreme', n:'Creme de leite', q:200, u:'g', s:'de creme de leite', each:{g:200,one:'caixinha',many:'caixinhas'}}],
   prep:[{t:'Aqueça o creme', d:'Aqueça {tcreme} até as bordas borbulharem. Não deixe ferver.'},
         {t:'Derreta o chocolate', d:'Despeje o creme sobre {tmeio} e espere 2 minutos sem mexer.', timer:120},
         {t:'Emulsione', d:'Misture do centro para fora até ficar liso e brilhante. Deixe engrossar 10 minutos.', timer:600}],
   apply:'Espalhe a ganache sobre o bolo frio.'},
  {id:'calda-laranja', name:'Calda de laranja', when:'quente', desc:'Fina, ácida, penetra na massa.',
   ing:[{id:'tsuco', n:'Suco de laranja', q:150, u:'ml', s:'de suco de laranja'},
        {id:'tacucar', n:'Açúcar refinado', q:120, u:'g', s:'de açúcar', cup:180}],
   prep:[{t:'Faça a calda', d:'Numa panela, ferva {tsuco} com {tacucar} até virar uma calda rala.', timer:180}],
   apply:'Fure o bolo quente com um garfo e regue a calda quente devagar.'},
  {id:'glace-limao', name:'Glacê de limão', when:'frio', desc:'Branco, ácido e firme ao secar.',
   ing:[{id:'tconf', n:'Açúcar de confeiteiro', q:160, u:'g', s:'de açúcar de confeiteiro', cup:120},
        {id:'tsuco', n:'Suco de limão', q:35, u:'ml', s:'de suco de limão'}],
   prep:[{t:'Faça o glacê', d:'Misture {tconf} com {tsuco}, adicionando o suco aos poucos, até formar uma pasta grossa que escorre devagar da colher.'}],
   apply:'Espalhe o glacê sobre o bolo frio e espere secar 20 minutos.', applyTimer:1200},
  {id:'calda-coco', name:'Calda de coco', when:'morno', desc:'Deixa o bolo molhadinho, estilo bolo gelado.',
   ing:[{id:'tlc', n:'Leite condensado', q:395, u:'g', s:'de leite condensado', each:{g:395,one:'lata',many:'latas'}},
        {id:'tlcoco', n:'Leite de coco', q:200, u:'ml', s:'de leite de coco', each:{g:200,one:'vidro',many:'vidros'}},
        {id:'tleite', n:'Leite', q:150, u:'ml', s:'de leite'},
        {id:'tcoco', n:'Coco ralado para finalizar', q:30, u:'g', s:'de coco ralado', cup:80}],
   prep:[{t:'Aqueça a calda', d:'Numa panela, aqueça {tlc}, {tlcoco} e {tleite} mexendo, só até levantar fervura.', timer:300}],
   apply:'Fure o bolo morno com um garfo, regue a calda devagar e polvilhe {tcoco}. Fica ainda melhor gelado.'},
  {id:'acucar-canela', name:'Açúcar e canela', when:'morno', desc:'Crosta doce e perfumada, sem panela.',
   ing:[{id:'tmant', n:'Manteiga derretida', q:25, u:'g', s:'de manteiga derretida', sp:15},
        {id:'tacucar', n:'Açúcar refinado', q:40, u:'g', s:'de açúcar', sp:12},
        {id:'tcanela', n:'Canela em pó', q:1, u:'cc', s:'de canela'}],
   prep:[{t:'Misture o açúcar', d:'Misture {tacucar} com {tcanela}.'}],
   apply:'Pincele {tmant} sobre o bolo morno e polvilhe o açúcar com canela por cima.'},
  {id:'goiabada', name:'Calda de goiabada', when:'morno', desc:'Goiabada derretida, combina com fubá e milho.',
   ing:[{id:'tgoia', n:'Goiabada cascão picada', q:200, u:'g', s:'de goiabada'},
        {id:'tagua', n:'Água', q:60, u:'ml', s:'de água'}],
   prep:[{t:'Derreta a goiabada', d:'Numa panela, derreta {tgoia} com {tagua} em fogo baixo, mexendo e amassando até virar uma calda lisa.', timer:300}],
   apply:'Espalhe a calda de goiabada sobre o bolo morno.'}
];
const TOP = id => TOPS.find(t=>t.id===id) || TOPS[0];
const PAN = id => PANS.find(p=>p.id===id) || PANS[0];


/* =========================================================
   CATÁLOGO DE INGREDIENTES (seções do mercado)
   u: unidade da despensa · track:false = só "tem/não tem"
   ========================================================= */
const SECS = [['hort','Hortifrúti'],['lat','Ovos e laticínios'],['carn','Carnes, aves e peixes'],['mer','Mercearia'],['tem','Temperos e condimentos']];
const CAT = {};
function I(id, n, sec, u, o){ CAT[id] = Object.assign({id, n, sec, u}, o || {}) }
I('cenoura','Cenoura','hort','g',{each:{g:125,one:'cenoura grande',many:'cenouras grandes'}, hint:'1 grande ≈ 125 g'});
I('banana','Banana','hort','g',{each:{g:100,one:'banana nanica',many:'bananas nanicas'}, hint:'1 nanica ≈ 100 g'});
I('laranja','Laranja','hort','g',{each:{g:200,one:'laranja grande',many:'laranjas grandes'}, hint:'1 grande ≈ 200 g'});
I('limoes','Limão','hort','un',{s:'limões', s1:'limão', r:.5});
I('maca','Maçã','hort','g',{each:{g:150,one:'maçã média',many:'maçãs médias'}, hint:'1 média ≈ 150 g'});
I('aipim','Aipim','hort','g');
I('milho','Milho verde','hort','g',{each:{g:170,one:'lata escorrida',many:'latas escorridas'}, hint:'lata escorrida ≈ 170 g'});
I('cebola','Cebola','hort','un',{s:'cebolas', s1:'cebola', r:.5});
I('alho','Alho','hort','un',{s:'dentes de alho', s1:'dente de alho', track:false});
I('tomate','Tomate','hort','un',{s:'tomates', s1:'tomate', r:.5});
I('batata','Batata','hort','g',{each:{g:200,one:'batata média',many:'batatas médias'}, hint:'1 média ≈ 200 g'});
I('abobora','Abóbora cabotiá','hort','g');
I('abobrinha','Abobrinha','hort','g',{each:{g:250,one:'abobrinha',many:'abobrinhas'}});
I('pimentao','Pimentão','hort','un',{s:'pimentões', s1:'pimentão', r:.5});
I('couve','Couve','hort','g',{each:{g:200,one:'maço',many:'maços'}});
I('alface','Alface','hort','un',{s:'folhas de alface', s1:'folha de alface', track:false});
I('cheiro','Cheiro-verde','hort','cs',{track:false});
I('hortela','Hortelã','hort','cs',{track:false});
I('ovos','Ovos','lat','un',{s:'ovos', s1:'ovo', egg:true, hint:'dúzia = 12'});
I('leite','Leite','lat','ml',{hint:'caixa = 1 litro'});
I('manteiga','Manteiga','lat','g',{sp:15, hint:'tablete = 200 g'});
I('creme','Creme de leite','lat','g',{each:{g:200,one:'caixinha',many:'caixinhas'}, hint:'caixinha = 200 g'});
I('lc','Leite condensado','lat','g',{each:{g:395,one:'lata',many:'latas'}, hint:'lata = 395 g'});
I('iogurte','Iogurte natural','lat','g',{each:{g:170,one:'pote',many:'potes'}, hint:'pote = 170 g'});
I('requeijao','Requeijão','lat','g',{sp:15, hint:'copo = 200 g'});
I('queijo','Queijo muçarela','lat','g');
I('minas','Queijo meia cura','lat','g');
I('parmesao','Queijo parmesão ralado','lat','g',{sp:6, hint:'pacote = 50 g'});
I('presunto','Presunto','lat','g');
I('carne_moida','Carne moída','carn','g');
I('bife','Bife de alcatra ou contrafilé','carn','g');
I('carne_tiras','Alcatra em tiras','carn','g');
I('carne_panela','Acém ou músculo','carn','g');
I('charque','Charque','carn','g');
I('frango_peito','Peito de frango','carn','g');
I('frango_coxa','Coxa e sobrecoxa de frango','carn','g');
I('peixe','Filé de peixe branco','carn','g');
I('calabresa','Linguiça calabresa','carn','g');
I('farinha','Farinha de trigo','mer','g',{cup:120, hint:'pacote = 1 kg'});
I('acucar','Açúcar','mer','g',{cup:180, hint:'pacote = 1 kg'});
I('mascavo','Açúcar mascavo','mer','g',{cup:160});
I('conf','Açúcar de confeiteiro','mer','g',{cup:120});
I('fermento','Fermento químico','mer','g',{sp:12, hint:'lata = 100 g'});
I('oleo','Óleo','mer','ml',{hint:'garrafa = 900 ml'});
I('azeite','Azeite','mer','ml',{hint:'garrafa = 500 ml'});
I('arroz','Arroz','mer','g',{cup:200, hint:'pacote = 1 kg'});
I('sobra_arroz','Arroz cozido (sobra)','mer','g',{noBuy:true});
I('feijao','Feijão carioca','mer','g',{hint:'pacote = 1 kg'});
I('ervilha_seca','Ervilha seca','mer','g');
I('esp','Espaguete','mer','g',{hint:'pacote = 500 g'});
I('massa_lasanha','Massa de lasanha','mer','g');
I('macarrao_sopa','Macarrão para sopa','mer','g');
I('passata','Molho de tomate','mer','g',{each:{g:340,one:'sachê',many:'sachês'}, hint:'sachê = 340 g'});
I('champignon','Champignon fatiado','mer','g',{each:{g:100,one:'vidro pequeno',many:'vidros pequenos'}});
I('batata_palha','Batata palha','mer','g');
I('farinha_mandioca','Farinha de mandioca','mer','g',{cup:150});
I('farinha_rosca','Farinha de rosca','mer','g',{cup:110});
I('trigo_quibe','Trigo para quibe','mer','g');
I('polvilho_doce','Polvilho doce','mer','g',{hint:'pacote = 500 g'});
I('polvilho_azedo','Polvilho azedo','mer','g',{hint:'pacote = 500 g'});
I('goma','Goma de tapioca','mer','g',{sp:15});
I('flocao','Flocão de milho','mer','g',{hint:'pacote = 500 g'});
I('aveia','Aveia em flocos','mer','g',{sp:8});
I('fuba','Fubá mimoso','mer','g',{cup:160});
I('choc','Chocolate em pó','mer','g',{cup:90, sp:7});
I('meio','Chocolate meio amargo','mer','g');
I('coco','Coco ralado','mer','g',{cup:80});
I('lcoco','Leite de coco','mer','ml',{each:{g:200,one:'vidro',many:'vidros'}, hint:'vidro = 200 ml'});
I('granulado','Chocolate granulado','mer','g',{sp:12});
I('goiabada','Goiabada','mer','g');
I('maracuja','Suco de maracujá concentrado','mer','ml');
I('amendoim','Amendoim torrado','mer','g');
I('amido','Amido de milho','mer','g',{sp:10});
I('maionese','Maionese','mer','g',{sp:15});
I('pao_forma','Pão de forma','mer','un',{s:'fatias de pão de forma', s1:'fatia de pão de forma', hint:'pacote ≈ 20 fatias'});
I('pao_hamb','Pão de hambúrguer','mer','un',{s:'pães de hambúrguer', s1:'pão de hambúrguer'});
I('sal','Sal','tem','cc',{track:false});
I('pimenta','Pimenta-do-reino','tem','cc',{track:false});
I('oregano','Orégano','tem','cc',{track:false});
I('colorau','Colorau','tem','cc',{track:false});
I('louro','Folha de louro','tem','un',{s:'folhas de louro', s1:'folha de louro', track:false});
I('noz','Noz-moscada','tem','cc',{track:false});
I('canela','Canela em pó','tem','cc',{track:false});
I('baunilha','Extrato de baunilha','tem','cc',{track:false});
I('erva','Erva-doce','tem','cc',{track:false});
I('shoyu','Shoyu','tem','ml',{track:false});
I('vinagre','Vinagre','tem','ml',{track:false});
I('ketchup','Ketchup','tem','cs',{track:false});
I('mostarda','Mostarda','tem','cs',{track:false});
I('couve_flor','Couve-flor','hort','g',{each:{g:600,one:'cabeça média',many:'cabeças médias'}, hint:'1 cabeça média ≈ 600 g'});
I('brocolis','Brócolis','hort','g',{each:{g:400,one:'maço',many:'maços'}, hint:'1 maço ≈ 400 g'});
I('berinjela','Berinjela','hort','g',{each:{g:250,one:'berinjela',many:'berinjelas'}});
I('pepino','Pepino','hort','g',{each:{g:200,one:'pepino',many:'pepinos'}});
I('radicci','Radicci (radite)','hort','g',{each:{g:200,one:'maço',many:'maços'}});
I('gengibre','Gengibre','hort','cc',{track:false});
I('alecrim','Alecrim','hort','cs',{track:false});
I('salvia','Sálvia','hort','un',{s:'folhas de sálvia', s1:'folha de sálvia', track:false});
I('galeto','Galeto','carn','g',{each:{g:600,one:'galeto',many:'galetos'}, hint:'1 galeto ≈ 600 g'});
I('salmao','Salmão','carn','g');
I('tainha','Tainha','carn','g');
I('camarao','Camarão limpo','carn','g');
I('atum','Atum em lata','mer','g',{each:{g:120,one:'lata escorrida',many:'latas escorridas'}, hint:'lata escorrida ≈ 120 g'});
I('grao','Grão-de-bico cozido','mer','g',{each:{g:240,one:'lata escorrida',many:'latas escorridas'}, hint:'lata escorrida ≈ 240 g'});
I('lentilha','Lentilha','mer','g',{hint:'pacote = 500 g'});
I('tahine','Tahine','mer','g',{sp:15});
I('capeletti','Capeletti','mer','g',{hint:'pacote = 500 g'});
I('sagu','Sagu','mer','g',{hint:'pacote = 500 g'});
I('suco_uva','Suco de uva integral','mer','ml',{hint:'garrafa = 1 litro'});
I('vinho_branco','Vinho branco seco','mer','ml');
I('chia','Chia','mer','g',{sp:10});
I('mel','Mel','mer','g',{sp:20});
I('fermento_biologico','Fermento biológico seco','mer','g',{sp:10, hint:'sachê = 10 g'});
I('frutas_cristalizadas','Frutas cristalizadas','mer','g',{hint:'pacote = 200 g'});
I('uvas_passas','Uvas-passas','mer','g',{hint:'pacote = 100 g'});
I('raspas_laranja','Raspas de laranja','hort','un',{s:'laranjas', s1:'laranja', track:false, noBuy:true});
I('curry','Curry em pó','tem','cc',{track:false});
I('paprica','Páprica defumada','tem','cc',{track:false});
I('cominho','Cominho','tem','cc',{track:false});
I('calabresa_seca','Pimenta calabresa','tem','cc',{track:false});
I('cravo','Cravo-da-índia','tem','un',{s:'cravos', s1:'cravo', track:false});
I('batata_doce','Batata-doce','hort','g',{each:{g:250,one:'batata-doce média',many:'batatas-doces médias'}, hint:'1 média ≈ 250 g'});
I('abacate','Abacate','hort','g',{each:{g:500,one:'abacate',many:'abacates'}, hint:'1 abacate ≈ 500 g'});
I('espinafre','Espinafre','hort','g',{each:{g:200,one:'maço',many:'maços'}, hint:'1 maço ≈ 200 g de folhas'});
I('cogumelo','Cogumelo paris fresco','hort','g',{hint:'bandeja = 200 g'});
I('repolho','Repolho','hort','g');
I('coentro','Coentro','hort','cs',{track:false});
I('manjericao','Manjericão','hort','g',{track:false});
I('frutas_vermelhas','Frutas vermelhas congeladas','hort','g',{hint:'pacote = 300 g'});
I('pinhao','Pinhão','hort','g');
I('ricota','Ricota fresca','lat','g');
I('pao_fermentacao','Pão de fermentação natural','mer','un',{s:'fatias de pão de fermentação natural', s1:'fatia de pão de fermentação natural'});
I('tortilla','Tortilha de trigo','mer','un',{s:'tortilhas de trigo', s1:'tortilha de trigo'});
I('cuscuz_marroquino','Cuscuz marroquino','mer','g',{hint:'pacote = 500 g'});
I('arboreo','Arroz arbóreo','mer','g',{hint:'pacote = 1 kg'});
I('macarrao_integral','Penne integral','mer','g',{hint:'pacote = 500 g'});
I('macarrao_yakisoba','Macarrão para yakisoba','mer','g');
I('castanha','Castanha-de-caju','mer','g');
I('nozes','Nozes','mer','g');
I('gergelim','Gergelim','mer','g',{sp:9});
I('pasta_amendoim','Pasta de amendoim integral','mer','g',{sp:16});
I('cacau','Cacau em pó 100%','mer','g',{sp:6});
I('dende','Azeite de dendê','mer','ml');
I('quinoa','Quinoa','mer','g',{hint:'pacote = 250 g'});
I('feta','Queijo feta','lat','g');
I('queijo_coalho','Queijo coalho','lat','g');
I('alho_poro','Alho-poró','hort','g',{each:{g:250,one:'talo',many:'talos'}});
I('quiabo','Quiabo','hort','g');
I('manga','Manga','hort','g',{each:{g:400,one:'manga',many:'mangas'}});
I('pessego','Pêssego','hort','g',{each:{g:150,one:'pêssego',many:'pêssegos'}});
I('tomate_cereja','Tomate-cereja','hort','g',{hint:'bandeja ≈ 250 g'});
I('carne_sol','Carne de sol','carn','g');
I('feijao_corda','Feijão-de-corda','mer','g',{hint:'pacote = 500 g'});
I('arroz_integral','Arroz integral','mer','g',{hint:'pacote = 1 kg'});
I('grao_seco','Grão-de-bico seco','mer','g',{hint:'pacote = 500 g'});
I('agua','Água',null,'ml',{skip:true});
const SEED = ['sal','pimenta','oleo','acucar'];

/* Proteína e carboidrato por 100 g (ou ml), valores aproximados da TACO/USDA.
   3º número: gramas por unidade, para ingredientes contados (un). */
const NUT = {
  cenoura:[1,8], banana:[1.3,24], laranja:[1,11], limoes:[.4,7,40], maca:[.3,14], aipim:[1.4,36], milho:[2.5,17],
  cebola:[1.7,9,150], alho:[7,24,5], tomate:[1.1,3.1,120], batata:[1.8,14], abobora:[1.4,10], abobrinha:[1.1,3],
  pimentao:[1,5,150], couve:[2.9,4.3], alface:[1.3,2,10], cheiro:[3,6], hortela:[3,8],
  couve_flor:[1.9,4.5], brocolis:[3.6,4], berinjela:[1.2,6], pepino:[.7,3], radicci:[1.7,4],
  ovos:[13,1,50], leite:[3.2,4.7], manteiga:[.4,0], creme:[2.2,4.5], lc:[7.7,57], iogurte:[4,5], requeijao:[9.6,2.4],
  queijo:[22,3], minas:[21,1.5], parmesao:[36,2], presunto:[14,2],
  carne_moida:[21,0], bife:[21,0], carne_tiras:[21,0], carne_panela:[20,0], charque:[23,0], frango_peito:[23,0],
  frango_coxa:[13,0], peixe:[19,0], calabresa:[15,2], galeto:[13,0], salmao:[20,0], tainha:[13,0], camarao:[19,0],
  farinha:[10,76], acucar:[0,100], mascavo:[.4,95], conf:[0,100], arroz:[7,78], sobra_arroz:[2.5,28], feijao:[20,61],
  ervilha_seca:[21,60], esp:[12,75], massa_lasanha:[12,74], macarrao_sopa:[12,75], passata:[1.4,7], champignon:[2,3],
  batata_palha:[6,50], farinha_mandioca:[1.5,88], farinha_rosca:[11,75], trigo_quibe:[12,75], polvilho_doce:[.3,87],
  polvilho_azedo:[.3,87], goma:[0,55], flocao:[7,79], aveia:[14,66], fuba:[7,79], choc:[7,70], meio:[5,55], coco:[5,20],
  lcoco:[1.5,3], granulado:[4,70], goiabada:[.3,75], maracuja:[1,13], amendoim:[27,20], amido:[.3,88], maionese:[1,4],
  pao_forma:[10,49,25], pao_hamb:[9,50,60], atum:[26,0], grao:[8,27], lentilha:[23,60], tahine:[17,21], capeletti:[12,55],
  sagu:[.5,86], suco_uva:[.2,15], vinho_branco:[.1,2.6], chia:[17,42], mel:[.4,82], fermento_biologico:[40,40], frutas_cristalizadas:[.5,80], uvas_passas:[2.5,75], raspas_laranja:[1.5,25,5], batata_doce:[1.3,20], abacate:[1.5,2], espinafre:[2.9,3.6], cogumelo:[3,3], repolho:[1.3,5], manjericao:[3,3], frutas_vermelhas:[1,10], pinhao:[3,44],
  ricota:[11,3], pao_fermentacao:[9,50,50], tortilla:[8,50,40], cuscuz_marroquino:[13,72], arboreo:[7,79], macarrao_integral:[13,65], macarrao_yakisoba:[11,70],
  castanha:[18,30], nozes:[15,14], gergelim:[18,12], pasta_amendoim:[25,20], cacau:[20,40], dende:[0,0], coentro:[2,4],
  quinoa:[14,64], feta:[14,4], queijo_coalho:[23,2], alho_poro:[1.5,14], quiabo:[2,6], manga:[.5,15], pessego:[.9,10], tomate_cereja:[1,4],
  carne_sol:[26,0], feijao_corda:[23,60], arroz_integral:[7,77], grao_seco:[19,61],
  mostarda:[4,6], ketchup:[1,25], shoyu:[8,8], oleo:[0,0], azeite:[0,0], fermento:[0,0], vinagre:[0,0]
};
const CS_G = {cs:15, cc:5, pitada:0};
/* Gordura por 100 g, para estimar calorias (4 kcal/g proteína e carboidrato, 9 kcal/g gordura). */
const FAT = {cenoura:.2, banana:.3, laranja:.1, limoes:.1, maca:.2, aipim:.3, milho:1.2, cebola:.1, alho:.5, tomate:.2, batata:.1, abobora:.2, abobrinha:.2,
  pimentao:.2, couve:.5, alface:.2, cheiro:.5, hortela:.7, couve_flor:.3, brocolis:.4, berinjela:.2, pepino:.1, radicci:.3, ovos:10, leite:3.2, manteiga:82,
  creme:20, lc:8, iogurte:3.3, requeijao:23, queijo:25, minas:20, parmesao:28, presunto:3, carne_moida:7, bife:10, carne_tiras:8, carne_panela:10, charque:15,
  frango_peito:2.5, frango_coxa:9, peixe:2, calabresa:28, galeto:9, salmao:12, tainha:5, camarao:1, farinha:1.2, arroz:.5, sobra_arroz:.3, feijao:1.3,
  ervilha_seca:1.5, esp:1.5, massa_lasanha:1.5, macarrao_sopa:1.5, passata:.3, champignon:.3, batata_palha:35, farinha_mandioca:.3, farinha_rosca:5,
  trigo_quibe:1.5, flocao:1.5, aveia:7, fuba:1.9, choc:10, meio:40, coco:60, lcoco:18, granulado:15, maracuja:.3, amendoim:49, maionese:60, pao_forma:3,
  pao_hamb:5, atum:5, grao:2.6, lentilha:1, tahine:54, capeletti:8, chia:31, mostarda:4, oleo:100, azeite:100, batata_doce:.1, abacate:8, espinafre:.4,
  cogumelo:.3, repolho:.1, manjericao:.6, frutas_vermelhas:.3, pinhao:1.3, ricota:8, pao_fermentacao:1.5, tortilla:7, cuscuz_marroquino:1, arboreo:.6,
  macarrao_integral:2.5, macarrao_yakisoba:1.5, castanha:46, nozes:65, gergelim:50, pasta_amendoim:50, cacau:12, dende:100, coentro:.5, quinoa:6, feta:21,
  queijo_coalho:22, alho_poro:.3, quiabo:.2, manga:.3, pessego:.1, tomate_cereja:.3, carne_sol:12, feijao_corda:2, arroz_integral:2.5, grao_seco:6,
  fermento_biologico:5, frutas_cristalizadas:.1, uvas_passas:.5, raspas_laranja:.2};
const CAKE_SLICES = 15; // forma de referência 20×30 cm

/* Estimativa por porção da receita base. null para bolos (escala por forma). */
const _nut = new Map();
function nutri(c){
  if(!c) return null;
  if(!c.custom && _nut.has(c.id)) return _nut.get(c.id);
  const forma = c.scale==='forma';
  let p = 0, k = 0, f = 0, known = 0, total = 0;
  const add = (list, top) => { for(const i of list){
    const id = forma ? pid(i, top) : (i.opt ? null : i.p);
    if(!id) continue;
    const N = NUT[id]; total++;
    if(!N){ if(CAT[id] && CAT[id].track===false) known++; continue }
    known++;
    let g = i.u==='g' || i.u==='ml' ? i.q : i.u==='un' ? i.q * (N[2] || 0) : i.q * (CS_G[i.u] || 0);
    if(/fritar/i.test(i.n || '')) g *= .15; // só uma parte do óleo de fritura fica no alimento
    p += g * N[0] / 100; k += g * N[1] / 100; f += g * (FAT[id] || 0) / 100;
  } };
  add(c.ing);
  if(forma){ const t = TOP((c.tops || ['nenhuma'])[0]); if(t && t.ing && t.ing.length) add(t.ing, t.id) }
  let out = null;
  if(total && known >= total * .8){
    const s = forma ? CAKE_SLICES : (c.nutriServes || c.serves || 1);
    out = {p: Math.round(p / s), c: Math.round(k / s), kcal: Math.round((4*p + 4*k + 9*f) / s / 10) * 10, per: forma ? 'fatia' : (c.nutriLabel || 'porção')};
  }
  if(!c.custom) _nut.set(c.id, out);
  return out;
}
const SEL_PROT = 25, SEL_CARB = 15;
const FDESC = {rap:'Até 30 minutos no total', prot:'25 g de proteína ou mais por porção', low:'Até 15 g de carboidrato por porção', sf:'Fogão, panela ou nada', pan:'Uma panela ou assadeira do começo ao fim', marm:'Aguentam 3 a 4 dias na geladeira e reaquecem bem', veg:'Sem carne, frango ou peixe'};
/* Tags: as calculadas saem dos dados; "uma panela" e "marmita" são editoriais. */
const TAGDEF = [['prot','Proteica','Proteicas'],['low','Pouco carbo','Pouco carbo'],['rap','Rápida','Rápidas'],['marm','Marmita','Boas para marmita'],['pan','Uma panela','Uma panela só'],['sf','Sem forno','Sem forno'],['veg','Vegetariana','Vegetarianas']];
const ONE_POT = new Set('carne-panela almondegas strogonoff-carne carreteiro frango-ensopado strogonoff-frango frango-xadrez canja sopa-legumes caldo-verde creme-abobora sopa-ervilha peixe-assado frango-assado galeto sobrecoxa-limao frango-curry strogonoff-leve parmegiana-assada puchero carne-moida-abobrinha tainha-assada peixe-ensopado tilapia-parmesao salmao-brocolis camarao-alho sopa-capeletti sopa-lentilha frango-batata-doce picadinho-abobora moqueca curry-grao entrevero vaca-atolada shakshuka-verde peixe-papelote frango-tikka risoto-cogumelos ovos-tomate'.split(' '));
const MARMITA = new Set('tortilla-espanhola ovos-recheados carne-panela almondegas strogonoff-carne carreteiro frango-ensopado fricasse frango-xadrez escondidinho torta-frango panqueca quibe canja sopa-legumes sopa-ervilha caldo-verde creme-abobora lasanha bolonhesa puchero carne-moida-abobrinha escondidinho-couve-flor abobrinha-recheada lasanha-abobrinha frango-curry polenta-ragu sopa-lentilha salada-atum-grao frango-batata-doce picadinho-abobora kafta frango-cuscuz-marroquino curry-grao entrevero massa-frango-brocolis vaca-atolada baiao-de-dois frango-quiabo pimentao-recheado berinjela-recheada tabule-quinoa salada-lentilha frango-tikka muffin-espinafre omelete-forno falafel quiche-alho-poro pacoca-pinhao sobrecoxa-limao'.split(' '));
const NOT_QUICK = new Set(['overnight-oats','pudim-chia','ovos-shoyu','sagu-uva']);
const _tags = new Map();
function tagsOf(c){
  if(!c || c.scale==='forma') return [];
  const key = c.id + ':' + (c.custom ? c.ver || '' : '');
  if(!c.custom && _tags.has(key)) return _tags.get(key);
  const n = nutri(c), on = new Set();
  if(n && n.p >= SEL_PROT) on.add('prot');
  if(n && n.c <= SEL_CARB) on.add('low');
  if(c.time <= 30 && !NOT_QUICK.has(c.id)) on.add('rap');
  if(MARMITA.has(c.id) || (c.from && MARMITA.has(c.from))) on.add('marm');
  if(ONE_POT.has(c.id) || (c.from && ONE_POT.has(c.from))) on.add('pan');
  if(!c.oven) on.add('sf');
  if(!c.ing.some(i=>i.p && CAT[i.p] && (CAT[i.p].sec==='carn' || i.p==='atum'))) on.add('veg');
  const out = TAGDEF.filter(([k])=>on.has(k)).map(([k,l])=>[k,l]);
  if(!c.custom) _tags.set(key, out);
  return out;
}
const hasTag = (c, k) => tagsOf(c).some(t=>t[0]===k);
/* No máximo 3 selos por receita, na ordem de TAGDEF. */
function selos(c){ return tagsOf(c).slice(0,3) }


/* =========================================================
   CATEGORIAS E REFEIÇÕES
   ========================================================= */
const CATS = [
  {id:'ovos', n:'Ovos', tone:'#E3B23C'},
  {id:'peixe', n:'Peixes e frutos do mar', tone:'#5E86C9'},
  {id:'carne', n:'Carne', tone:'#C0412F'},
  {id:'leves', n:'Saladas e leguminosas', tone:'#5F9E45'},
  {id:'sopas', n:'Sopas e caldos', tone:'#3FA3A3'},
  {id:'frango', n:'Frango', tone:'#EE8A2E'},
  {id:'forno', n:'Forno', tone:'#7F8A99'},
  {id:'massas', n:'Massas e risotos', tone:'#8C7BC9'},
  {id:'cafe', n:'Café da manhã', tone:'#9C6B4A'},
  {id:'lanches', n:'Lanches', tone:'#E8664A'},
  {id:'doces', n:'Sobremesas', tone:'#B35FA6'},
  {id:'bolos', n:'Bolos', tone:'#6B3F2A'}
];
const MEALS = [['cafe','Café da manhã'],['almoco','Almoço'],['lanche','Lanche'],['janta','Jantar']];
const MEAL_SHORT = {cafe:'Café', almoco:'Almoço', lanche:'Lanche', janta:'Jantar'};
/* Tipos de receita: refeição (café, almoço, jantar), lanche e sobremesa. */
const KINDS = [['ref','Refeições','Refeição'],['lan','Lanches','Lanche'],['sob','Sobremesas','Sobremesa']];
const KIND_OVR = {'wrap-ovo':['lan'], 'crepe-aveia':['lan'], 'ovos-tomate':['ref','lan']};
function kindsOf(c){
  if(c.kinds && c.kinds.length) return c.kinds;
  if(KIND_OVR[c.id]) return KIND_OVR[c.id];
  if(c.cat==='doces') return ['sob'];
  if(c.cat==='bolos') return ['lan','sob'];
  const m = c.meals || [], out = [];
  // Refeição = prato de almoço ou jantar. Café da manhã e lanche contam como lanche.
  if(c.cat!=='lanches' && m.some(x=>x==='almoco' || x==='janta')) out.push('ref');
  if(c.cat==='lanches' || m.some(x=>x==='cafe' || x==='lanche')) out.push('lan');
  return out.length ? out : ['ref'];
}
const isKind = (c, k) => k==='all' || kindsOf(c).includes(k);

/* Ingrediente compacto: [catálogo, quantidade, unidade?, nota?, id local?]
   Nota começando com "?" = opcional. */
const RECIPES = [];
function R(o){
  const ing = o.ing.map(t=>{
    const [cid, q, u, note, lid] = t, c = CAT[cid];
    if(!c) throw new Error('Ingrediente desconhecido: ' + cid);
    const opt = !!note && note[0]==='?', nt = note ? note.replace(/^\?/,'') : '', uu = u || c.u;
    return {id:lid || cid, p:c.skip ? null : cid, n:c.n + (nt ? ', ' + nt : ''), q, u:uu, opt,
      s: uu==='un' ? (c.s || c.n.toLowerCase()) : 'de ' + c.n.charAt(0).toLowerCase() + c.n.slice(1),
      s1:c.s1, r:c.r, cup:uu===c.u ? c.cup : undefined, sp:uu===c.u ? c.sp : undefined, each:uu===c.u ? c.each : undefined, egg:c.egg};
  });
  RECIPES.push(Object.assign({scale:'porcao', tops:['nenhuma'], tips:[], after:[]}, o, {ing, tone:o.tone || CATS.find(x=>x.id===o.cat).tone}));
}

/* ---------- Café da manhã ---------- */
R({id:'pao-de-queijo', cat:'cafe', meals:['cafe','lanche'], name:'Pão de queijo', desc:'Escaldado, com casquinha e miolo puxa-puxa. Rende cerca de 30.', serves:6, time:60,
  oven:{temp:180, bake:[25,30], pre:2},
  ing:[['polvilho_doce',250],['polvilho_azedo',250],['leite',250],['oleo',125],['sal',1.5,'cc'],['ovos',3],['minas',200,null,'ralado']],
  steps:[
    {t:'Escalde o polvilho', d:'Ferva {leite}, {oleo} e {sal}. Despeje de uma vez sobre {polvilho_doce} e {polvilho_azedo} numa tigela e misture com uma colher até virar uma farofa empelotada.'},
    {t:'Deixe amornar', d:'Espere a massa amornar para não cozinhar os ovos.', timer:600},
    {t:'Ovos e queijo', d:'Junte {ovos} um a um, sovando com as mãos até a massa ficar lisa e soltar das mãos. Misture {minas}.'},
    {t:'Modele', d:'Com as mãos untadas, faça bolinhas de 3 cm e arrume numa assadeira untada, com 3 cm entre elas.'}],
  done:'Está pronto quando dourar por baixo e ficar firme por fora.',
  tips:['Para congelar, congele as bolinhas cruas numa assadeira e depois guarde em saco. Asse direto do congelador, com 10 minutos a mais.','Queijo meia cura dá o sabor clássico. Parmesão deixa mais salgado e seco.']});

/* Panetone: uma massa, dois recheios */
const PANETONE_BASE_ING = [
  ['farinha',150,null,'para a esponja','farinha_esp'],['leite',100,'ml','morno, para a esponja','leite_esp'],
  ['fermento_biologico',10,null,'sachê de 10 g'],['acucar',10,null,'para a esponja','acucar_esp'],
  ['farinha',350,null,'de preferência para pães','farinha_massa'],['leite',100,'ml','morno, para a massa','leite_massa'],
  ['acucar',90],['ovos',3,null,'em temperatura ambiente'],['manteiga',120,null,'em temperatura ambiente, em cubos'],
  ['mel',20,null,'?de sabor suave'],['baunilha',1,'cc'],['raspas_laranja',1,null,'?'],['sal',1,'cc']
];
const PANETONE_BASE_TIPS = [
  'A receita usa fermento biológico seco e fermentação longa no lugar do lievito madre italiano: é a versão caseira que funciona na cozinha brasileira.',
  'Farinha para pães, com mais proteína, deixa a massa mais firme e o miolo mais alto. Farinha comum também funciona, mas a massa fica mais mole.',
  'Fermento biológico seco: 10 g é 1 sachê. Se usar fresco, use o triplo do peso.',
  'Massa de panetone é grudenta de propósito. Unte as mãos e a bancada; farinha extra deixa o miolo seco.',
  'Esfriar de cabeça para baixo é o que mantém o miolo alto. Sem palitos, deixe esfriar deitado numa grade, virando a cada 30 minutos.',
  'No dia seguinte o panetone está no ponto: guarde em saco fechado e aqueça 5 minutos no forno baixo antes de servir.'
];
function panetone(o){
  R({
    id:o.id, cat:'bolos', meals:['cafe','lanche'], kinds:['lan','sob'], name:o.name, desc:o.desc, serves:3, time:1440,
    unit:'panetone', nutriServes:18, nutriLabel:'fatia de 70 g',
    oven:{temp:180, bake:[35,45], pre:8},
    ing:[...PANETONE_BASE_ING, ...o.fill],
    steps:[
      {t:'Esponja', d:'Misture {farinha_esp}, {leite_esp}, {fermento_biologico} e {acucar_esp} numa tigela grande. Cubra e deixe na geladeira de um dia para o outro, até borbulhar e dobrar de volume. Em temperatura ambiente, 2 horas bastam.', timer:43200},
      o.prep,
      {t:'Massa', d:'Bata {ovos} com {acucar}, {mel}, {baunilha} e as raspas de {raspas_laranja}. Junte a esponja, {farinha_massa}, {leite_massa} e {sal} e misture até formar uma massa. Sove na bancada ou na batedeira com gancho por 10 a 15 minutos, até ficar lisa. Junte {manteiga} aos poucos, sovando até incorporar: a massa fica elástica e ainda um pouco grudenta.', timer:1200},
      {t:'Recheio', d:o.mix},
      {t:'Primeira fermentação', d:'Cubra a tigela e deixe crescer até dobrar de volume. A massa de panetone é lenta: 2 a 3 horas em lugar morno. Para mais sabor, deixe 12 horas na geladeira e tire 1 hora antes de modelar.', timer:7200},
      {t:'Modele', d:'{divisao}. Com as mãos untadas, boleie cada parte e coloque na forma com a emenda para baixo. A massa crua ocupa menos da metade da altura. Se a forma for de metal, unte e forre com papel-manteiga antes.'},
      {t:'Segunda fermentação', d:'Cubra sem apertar e deixe crescer até a massa chegar a 2 cm da borda, cerca de 2 a 3 horas. Se a cozinha estiver fria, use o forno desligado com a luz acesa.', timer:9000},
      {t:'Prepare para assar', d:'Com uma tesoura ou lâmina molhada, faça uma cruz rasa no topo de cada panetone. Isso ajuda a massa a abrir por igual no forno.'}
    ],
    done:'Está pronto quando estiver bem dourado e firme; o palito no centro sai sem massa crua e o miolo marca 93 a 95 °C.',
    after:[
      {t:'Vire para esfriar', d:'Espete dois palitos longos de churrasco atravessando a base da forminha e apoie as pontas entre duas panelas altas, de cabeça para baixo. O panetone precisa esfriar assim para não afundar no centro.', timer:10800},
      {t:'Guarde', d:'Depois de frio por completo, embale em saco ou filme. No dia seguinte fica mais macio. Dura 5 dias fora da geladeira; fatias congelam bem.'},
      {t:'Sirva', d:'Corte em fatias grossas, com faca de serra, e sirva com café ou um pouco de manteiga.'}
    ],
    tips:[...PANETONE_BASE_TIPS, ...o.tips]
  });
  RECIPES[RECIPES.length-1].ing.find(i=>i.egg).byG = true;
}
panetone({
  id:'panetone-frutas-cristalizadas',
  name:'Panetone de frutas cristalizadas',
  desc:'O clássico de fermentação longa: frutas cristalizadas e uvas-passas, sem chocolate.',
  fill:[['frutas_cristalizadas',200,null,'em cubos de 1 cm'],['uvas_passas',100,null,'?a gosto']],
  prep:{t:'Hidrate as frutas', d:'Pique {frutas_cristalizadas} em cubos de 1 cm, junte {uvas_passas} e cubra com água morna. Deixe 20 minutos, escorra e seque bem com papel-toalha. Fruta molhada afunda e deixa o miolo pesado.', timer:1200},
  mix:'Incorpore as frutas escorridas com as mãos untadas, só até distribuir. Não sove demais, para não machucar as frutas.',
  tips:['Tradicionalmente as frutas são hidratadas em rum. Aqui, água morna resolve; se quiser, troque metade da água por cachaça.','Uvas-passas são opcionais; sem elas, some metade do peso delas às frutas cristalizadas.']
});
panetone({
  id:'panetone-chocolate',
  name:'Panetone de chocolate',
  desc:'A mesma massa tradicional, com gotas de chocolate meio amargo no lugar das frutas.',
  fill:[['meio',200,null,'em gotas ou picado']],
  prep:{t:'Prepare o chocolate', d:'Pique {meio} em pedaços de 1 cm ou use gotas. Deixe em temperatura ambiente: chocolate muito gelado derrete de forma desigual na massa.'},
  mix:'Incorpore {meio} com as mãos untadas, só até distribuir. Não sove demais, para não amassar os pedaços.',
  tips:['Chocolate meio amargo em gotas ou picado segura melhor o formato. Ao leite derrete demais e adoça.','Para um panetone mais escuro, troque 30 g de cada 500 g de farinha por chocolate em pó 50%.']
});

/* Banana bread em forma de mini muffin (4,5 a 5 cm no topo): 25 g de massa crua por cavidade.
   step: de quanto em quanto a quantidade muda, aqui uma forma de 12. */
R({id:'banana-bread', cat:'bolos', meals:['cafe','lanche'], kinds:['lan','sob'], name:'Banana bread com gotas de chocolate', desc:'Em formas de mini muffin, com chocolate meio amargo. Úmido, feito numa tigela, sem batedeira.', serves:36, step:12, time:45,
  unit:'mini muffin', nutriServes:9, nutriLabel:'porção de 4 mini muffins',
  oven:{temp:180, bake:[11,14], pre:0},
  ing:[['banana',300,null,'bem madura, sem casca'],['manteiga',90,null,'derretida'],['mascavo',120],['ovos',2],['baunilha',1,'cc'],['farinha',200],['fermento',10],['canela',1,'cc'],['sal',.5,'cc'],['meio',120,null,'em gotas pequenas']],
  steps:[
    {t:'Prepare as formas', d:'Forre a forma de mini muffin com forminhas de papel ou unte cada cavidade com manteiga.'},
    {t:'Amasse a banana', d:'Numa tigela grande, amasse {banana} com um garfo até virar um purê com poucos pedaços.'},
    {t:'Misture os úmidos', d:'Junte {manteiga}, já morna, {mascavo}, {ovos} e {baunilha}. Mexa com um batedor de mão até ficar uniforme.'},
    {t:'Junte os secos', d:'Acrescente {farinha}, {fermento}, {canela} e {sal}. Mexa com uma espátula só até a farinha sumir.'},
    {t:'Gotas de chocolate', d:'Guarde um punhado das gotas para o topo. Misture o resto de {meio} na massa, com poucas voltas.'},
    {t:'Encha as formas', d:'Ponha cerca de 25 g de massa em cada cavidade, até uns 3/4 da altura, e espalhe por cima as gotas separadas.'}],
  done:'Estão prontos quando o topo dourar e voltar ao toque. O palito no centro sai sem massa crua; chocolate derretido não conta.',
  after:[
    {t:'Deixe firmar', d:'Espere 5 minutos na forma. Saindo do forno, eles ainda quebram.', timer:300},
    {t:'Esfrie', d:'Passe para uma grade e deixe amornar. Na forma, o vapor umedece o fundo.', timer:900}],
  tips:['Use bananas com a casca cheia de pintas pretas: são mais doces e perfumadas.','Mexer demais depois da farinha deixa o muffin borrachudo.','Sem gotas pequenas, pique uma barra de chocolate meio amargo em pedaços de até 5 mm.','Se a massa não couber de uma vez, asse em levas e deixe a forma esfriar antes de encher de novo.','Em forma de muffin comum, com 7 cm no topo: 80 g de massa em cada, 20 a 25 minutos. A receita para 36 mini rende 12.','Duram 3 dias em pote fechado. Congelam por até 3 meses; aqueça 30 segundos no micro-ondas.']});

/* ---------- Básicos ---------- */
/* ---------- Carne ---------- */
R({id:'carne-panela', cat:'carne', meals:['almoco','janta'], name:'Carne de panela', desc:'Na pressão, macia, com batata e cenoura.', serves:6, time:80,
  ing:[['carne_panela',1000,null,'em cubos grandes'],['sal',2,'cc'],['pimenta',.5,'cc'],['oleo',30],['cebola',1,null,'picada'],['alho',4,null,'picados'],['tomate',2,null,'picados'],['colorau',1,'cc'],['louro',2],['agua',500,null,'quente'],['batata',500,null,'em pedaços'],['cenoura',250,null,'em rodelas']],
  steps:[
    {t:'Tempere', d:'Tempere {carne_panela} com {sal} e {pimenta}.'},
    {t:'Doure a carne', d:'Na panela de pressão aberta, aqueça {oleo} e doure a carne em levas, sem amontoar. Reserve.', timer:600},
    {t:'Refogue', d:'Na mesma panela, refogue {cebola}, {alho} e {tomate}, raspando o fundo.', timer:300},
    {t:'Cozinhe na pressão', d:'Volte a carne com {colorau}, {louro} e {agua}. Feche e conte a partir da pressão. Desligue e espere a pressão sair.', timer:2100},
    {t:'Legumes', d:'Junte {batata} e {cenoura} e cozinhe sem pressão, com tampa, até ficarem macios.', timer:900}]});

R({id:'almondegas', cat:'carne', meals:['almoco','janta'], name:'Almôndegas ao molho', desc:'Douradas e cozidas no molho de tomate.', serves:4, time:50,
  ing:[['carne_moida',500],['ovos',1],['farinha_rosca',40],['cebola',.5,null,'ralada'],['alho',2,null,'amassados'],['cheiro',2,null,'picado'],['sal',1.5,'cc'],['oleo',30],['passata',680]],
  steps:[
    {t:'Misture', d:'Misture {carne_moida}, {ovos}, {farinha_rosca}, {cebola}, {alho}, {cheiro} e {sal} só até ficar homogêneo.'},
    {t:'Modele', d:'Com as mãos úmidas, faça bolinhas de 4 cm.'},
    {t:'Doure', d:'Doure em {oleo}, em levas, virando para dourar por igual. Não precisam cozinhar por dentro.', timer:480},
    {t:'Cozinhe no molho', d:'Aqueça {passata}, junte as almôndegas, tampe e cozinhe em fogo baixo.', timer:1200}],
  tips:['Misturar demais deixa a almôndega dura.']});

R({id:'strogonoff-carne', cat:'carne', meals:['almoco','janta'], name:'Strogonoff de carne', desc:'Clássico de domingo, com arroz e batata palha.', serves:4, time:35,
  ing:[['carne_tiras',600],['sal',1.5,'cc'],['pimenta',.25,'cc'],['manteiga',20],['cebola',1,null,'picada'],['alho',2,null,'picados'],['ketchup',2],['mostarda',1],['champignon',100,null,'?'],['creme',200],['batata_palha',100,null,'?para servir']],
  steps:[
    {t:'Sele a carne', d:'Tempere {carne_tiras} com {sal} e {pimenta}. Sele em {manteiga} bem quente, em levas, até dourar. Reserve.', timer:180},
    {t:'Refogue', d:'Na mesma panela, refogue {cebola} e {alho}, raspando o fundo.', timer:180},
    {t:'Junte o molho', d:'Volte a carne com {ketchup}, {mostarda} e {champignon} e cozinhe em fogo baixo.', timer:300},
    {t:'Finalize', d:'Desligue o fogo e misture {creme}. Sirva com arroz e {batata_palha}.'}],
  tips:['Creme de leite fervido talha: junte com o fogo desligado.']});

R({id:'carreteiro', cat:'carne', meals:['almoco','janta'], name:'Arroz carreteiro', desc:'Arroz de charque, prato tropeiro do Sul.', serves:4, time:60,
  ing:[['charque',400,null,'em cubos'],['oleo',30],['cebola',1,null,'picada'],['alho',3,null,'picados'],['tomate',1,null,'picado'],['arroz',300],['agua',700,null,'fervente'],['cheiro',3,null,'picado']],
  steps:[
    {t:'Dessalgue', d:'Cubra {charque} com água, ferva e escorra. Repita 3 vezes. Deve ficar só levemente salgado.', timer:600},
    {t:'Frite o charque', d:'Aqueça {oleo} e frite o charque até dourar bem.', timer:600},
    {t:'Refogue', d:'Junte {cebola}, {alho} e {tomate} e refogue. Junte {arroz} e mexa por 2 minutos.', timer:300},
    {t:'Cozinhe', d:'Junte {agua}, tampe e cozinhe em fogo baixo até secar. Prove antes de pôr sal. Finalize com {cheiro}.', timer:1080}],
  tips:['Com tempo, dessalgue de molho na geladeira por 12 horas, trocando a água 3 vezes.','Sobra de churrasco picada funciona no lugar do charque, sem dessalgar.']});

/* ---------- Frango ---------- */
R({id:'frango-assado', cat:'frango', meals:['almoco','janta'], name:'Frango assado com batatas', desc:'Pele dourada, batatas no caldo do frango.', serves:4, time:100,
  oven:{temp:200, bake:[50,60], pre:1},
  ing:[['frango_coxa',1200],['alho',4,null,'amassados'],['limoes',1],['sal',2,'cc'],['colorau',1,'cc'],['pimenta',.5,'cc'],['oregano',1,'cc'],['batata',600,null,'em gomos'],['cebola',1,null,'em pétalas'],['azeite',45]],
  steps:[
    {t:'Tempere', d:'Tempere {frango_coxa} com {alho}, o suco de {limoes}, {sal}, {colorau}, {pimenta} e {oregano}.', timer:1800},
    {t:'Monte a assadeira', d:'Espalhe {batata} e {cebola} numa assadeira, regue com {azeite} e uma pitada de sal. Coloque o frango por cima, com a pele para cima, e cubra com papel-alumínio.'}],
  done:'Asse os primeiros 30 minutos coberto. Tire o papel e asse até a pele dourar e o caldo sair transparente ao furar a coxa.'});

R({id:'strogonoff-frango', cat:'frango', meals:['almoco','janta'], name:'Strogonoff de frango', desc:'Rápido e cremoso.', serves:4, time:30,
  ing:[['frango_peito',600,null,'em cubos'],['sal',1.5,'cc'],['pimenta',.25,'cc'],['manteiga',20],['cebola',1,null,'picada'],['alho',2,null,'picados'],['ketchup',2],['mostarda',1],['champignon',100,null,'?'],['creme',200],['batata_palha',100,null,'?para servir']],
  steps:[
    {t:'Doure o frango', d:'Tempere {frango_peito} com {sal} e {pimenta} e doure em {manteiga} bem quente, em levas.', timer:360},
    {t:'Refogue', d:'Na mesma panela, refogue {cebola} e {alho}, raspando o fundo.', timer:180},
    {t:'Junte o molho', d:'Volte o frango com {ketchup}, {mostarda} e {champignon} e cozinhe em fogo baixo.', timer:300},
    {t:'Finalize', d:'Desligue o fogo e misture {creme}. Sirva com arroz e {batata_palha}.'}]});

R({id:'fricasse', cat:'frango', meals:['almoco','janta'], name:'Fricassê de frango', desc:'Frango cremoso com milho, gratinado e com batata palha.', serves:6, time:60,
  oven:{temp:200, bake:[15,20], pre:1},
  ing:[['frango_peito',500],['oleo',15],['cebola',.5,null,'picada'],['alho',2,null,'picados'],['milho',170],['sal',1.5,'cc'],['requeijao',200],['creme',200],['queijo',150,null,'ralado'],['batata_palha',100]],
  steps:[
    {t:'Cozinhe o frango', d:'Cozinhe {frango_peito} em água com sal até ficar macio. Desfie.', timer:1200},
    {t:'Refogue', d:'Aqueça {oleo}, refogue {cebola} e {alho} e junte o frango, {milho} e {sal}.', timer:300},
    {t:'Deixe cremoso', d:'Desligue o fogo e misture {requeijao} e {creme}. Passe para um refratário médio e cubra com {queijo}.'}],
  done:'Está pronto quando o queijo derreter e dourar nas bordas.',
  after:[{t:'Finalize', d:'Cubra com {batata_palha} na hora de servir, para ficar crocante.'}]});

R({id:'frango-xadrez', cat:'frango', meals:['almoco','janta'], name:'Frango xadrez', desc:'Agridoce, com pimentão crocante e amendoim.', serves:4, time:35,
  ing:[['frango_peito',600,null,'em cubos'],['shoyu',60],['oleo',30],['alho',2,null,'picados'],['cebola',1,null,'em cubos'],['pimentao',2,null,'verde e vermelho, em cubos'],['amido',15],['agua',150],['acucar',5],['amendoim',50]],
  steps:[
    {t:'Tempere', d:'Misture {frango_peito} com metade de {shoyu}.', timer:600},
    {t:'Doure o frango', d:'Aqueça bem {oleo} e doure o frango em levas. Reserve.', timer:360},
    {t:'Salteie', d:'Na mesma panela, em fogo alto, salteie {alho}, {cebola} e {pimentao}. Devem continuar crocantes.', timer:180},
    {t:'Engrosse', d:'Dissolva {amido} em {agua} com o resto do shoyu e {acucar}. Volte o frango, junte o líquido e mexa até engrossar e brilhar.', timer:120},
    {t:'Finalize', d:'Desligue e junte {amendoim}.'}]});

R({id:'frango-ensopado', cat:'frango', meals:['almoco','janta'], name:'Frango ensopado com batata', desc:'Com bastante molho para o arroz.', serves:4, time:60,
  ing:[['frango_coxa',1000],['sal',2,'cc'],['pimenta',.25,'cc'],['oleo',30],['cebola',1,null,'picada'],['alho',3,null,'picados'],['tomate',2,null,'picados'],['colorau',1,'cc'],['agua',400,null,'quente'],['batata',400,null,'em cubos'],['cheiro',2,null,'?picado']],
  steps:[
    {t:'Tempere e doure', d:'Tempere {frango_coxa} com {sal} e {pimenta} e doure em {oleo}, em levas, começando pela pele.', timer:600},
    {t:'Refogue', d:'Na mesma panela, refogue {cebola}, {alho} e {tomate}.', timer:240},
    {t:'Ensope', d:'Volte o frango com {colorau} e {agua}. Tampe e cozinhe em fogo baixo.', timer:1500},
    {t:'Batatas', d:'Junte {batata} e cozinhe até ficarem macias e o caldo engrossar. Finalize com {cheiro}.', timer:900}]});

/* ---------- Peixes ---------- */
R({id:'peixe-assado', cat:'peixe', meals:['almoco','janta'], name:'Peixe assado com legumes', desc:'Tudo no mesmo refratário.', serves:4, time:50,
  oven:{temp:200, bake:[20,25], pre:1},
  ing:[['peixe',600],['limoes',1],['sal',1.5,'cc'],['pimenta',.25,'cc'],['batata',500,null,'em rodelas de 1 cm'],['tomate',2,null,'em rodelas'],['cebola',1,null,'em rodelas'],['pimentao',.5,null,'em tiras'],['azeite',45],['cheiro',2,null,'?picado']],
  steps:[
    {t:'Tempere', d:'Tempere {peixe} com o suco de {limoes}, {sal} e {pimenta}.', timer:900},
    {t:'Pré-cozinhe a batata', d:'Cozinhe {batata} em água com sal até começar a amaciar. Escorra.', timer:480},
    {t:'Monte', d:'Num refratário untado, faça uma camada de batata, coloque o peixe e cubra com {tomate}, {cebola} e {pimentao}. Regue com {azeite} e cubra com papel-alumínio.'}],
  done:'Tire o papel nos últimos 5 minutos. Está pronto quando o peixe lascar fácil com um garfo.',
  after:[{t:'Finalize', d:'Polvilhe {cheiro} e sirva.'}]});

R({id:'peixe-empanado', cat:'peixe', meals:['almoco','janta'], name:'Filé de peixe empanado', desc:'Crocante por fora, macio por dentro.', serves:4, time:35,
  ing:[['peixe',600],['limoes',.5],['sal',1.5,'cc'],['farinha',60],['ovos',2,null,'batidos'],['farinha_rosca',100],['oleo',400,null,'para fritar']],
  steps:[
    {t:'Tempere', d:'Tempere {peixe} com o suco de {limoes} e {sal}. Seque com papel-toalha.', timer:600},
    {t:'Empane', d:'Passe cada filé em {farinha}, depois em {ovos} e por último em {farinha_rosca}, apertando bem.'},
    {t:'Frite', d:'Aqueça {oleo} a 170 °C: um pedacinho de pão deve dourar em 30 segundos. Frite em levas até dourar, virando na metade, e escorra em papel-toalha.', timer:360}],
  tips:['Na air fryer: borrife óleo e asse a 200 °C por 12 minutos, virando na metade.']});

R({id:'ovos-tomate', cat:'ovos', meals:['almoco','janta'], name:'Ovos ao molho de tomate', desc:'Ovos cozidos no molho, gema mole.', serves:2, time:20,
  ing:[['azeite',15],['cebola',.5,null,'picada'],['tomate',3,null,'picados'],['sal',.5,'cc'],['ovos',4],['cheiro',2,null,'?picado']],
  steps:[
    {t:'Faça o molho', d:'Aqueça {azeite} e refogue {cebola}. Junte {tomate} e {sal} e cozinhe até soltar caldo e encorpar.', timer:360},
    {t:'Cozinhe os ovos', d:'Abra um espaço no molho para cada ovo e quebre {ovos}. Tampe e cozinhe em fogo baixo até a clara firmar e a gema continuar mole.', timer:300},
    {t:'Sirva', d:'Polvilhe {cheiro} e sirva com pão ou arroz.'}]});

/* ---------- Massas ---------- */
R({id:'bolonhesa', cat:'massas', meals:['almoco','janta'], name:'Espaguete à bolonhesa', desc:'Molho de carne cozido devagar.', serves:4, time:50,
  ing:[['oleo',15],['cebola',1,null,'picada'],['alho',3,null,'picados'],['cenoura',100,null,'ralada'],['carne_moida',400],['passata',680],['sal',1.5,'cc'],['oregano',.5,'cc'],['esp',500],['parmesao',40,null,'?']],
  steps:[
    {t:'Refogue', d:'Aqueça {oleo} e refogue {cebola}, {alho} e {cenoura}.', timer:180},
    {t:'Doure a carne', d:'Aumente o fogo, junte {carne_moida} e mexa até a água evaporar e a carne dourar.', timer:600},
    {t:'Apure o molho', d:'Junte {passata}, {sal} e {oregano}. Cozinhe em fogo baixo com a tampa entreaberta.', timer:1200},
    {t:'Cozinhe a massa', d:'Cozinhe {esp} em bastante água com sal até ficar al dente. Escorra, misture ao molho e sirva com {parmesao}.', timer:540}]});

R({id:'lasanha', cat:'massas', meals:['almoco','janta'], name:'Lasanha de carne', desc:'Bolonhesa, presunto, queijo e molho branco.', serves:6, time:100,
  oven:{temp:200, bake:[30,35], pre:2},
  ing:[['oleo',15],['cebola',1,null,'picada'],['alho',3,null,'picados'],['carne_moida',500],['passata',1020],['agua',200],['sal',2,'cc'],['manteiga',30],['farinha',30],['leite',500],['noz',1,'pitada'],['massa_lasanha',500,null,'direto ao forno'],['presunto',250],['queijo',400,null,'fatiado']],
  steps:[
    {t:'Molho de carne', d:'Refogue {cebola} e {alho} em {oleo}. Doure {carne_moida}, junte {passata}, {agua} e metade de {sal} e cozinhe em fogo baixo. A água a mais é absorvida pela massa no forno.', timer:900},
    {t:'Molho branco', d:'Derreta {manteiga}, junte {farinha} e mexa por 1 minuto. Junte {leite} aos poucos, mexendo sem parar, até engrossar. Tempere com o resto do sal e {noz}.', timer:300},
    {t:'Monte', d:'Num refratário de 20×30 cm, faça camadas de molho de carne, {massa_lasanha}, {presunto}, {queijo} e molho branco. Termine com molhos e queijo e cubra com papel-alumínio.'}],
  done:'Asse 20 minutos coberta. Tire o papel e asse até gratinar.',
  after:[{t:'Descanse', d:'Espere antes de cortar: as camadas firmam e não desmancham.', timer:600}]});

R({id:'nhoque', cat:'massas', meals:['almoco','janta'], name:'Nhoque de batata', desc:'Leve, com molho de tomate.', serves:4, time:90,
  ing:[['batata',1000,null,'com casca'],['ovos',1],['sal',1,'cc'],['farinha',200],['passata',680],['parmesao',40,null,'?']],
  steps:[
    {t:'Cozinhe as batatas', d:'Cozinhe {batata} inteiras e com casca até ficarem macias.', timer:1500},
    {t:'Esprema', d:'Descasque ainda quentes, passe pelo espremedor e espalhe numa superfície para soltar o vapor.', timer:600},
    {t:'Faça a massa', d:'Junte {ovos} e {sal} e vá acrescentando {farinha} só até a massa desgrudar das mãos. Talvez não use toda.'},
    {t:'Modele', d:'Faça rolinhos de 2 cm de espessura e corte em pedaços de 2 cm.'},
    {t:'Cozinhe', d:'Cozinhe em água fervente com sal, em levas. Retire com escumadeira 1 minuto depois que subirem.'},
    {t:'Sirva', d:'Aqueça {passata}, misture o nhoque e sirva com {parmesao}.'}],
  tips:['Farinha demais deixa o nhoque pesado. Batata asterix, mais seca, pede menos farinha.']});

/* ---------- Forno ---------- */
R({id:'escondidinho', cat:'forno', meals:['almoco','janta'], name:'Escondidinho de carne moída', desc:'Purê de aipim por cima, gratinado.', serves:6, time:70,
  oven:{temp:200, bake:[20,25], pre:2},
  ing:[['aipim',1000],['manteiga',40],['leite',200],['sal',2,'cc'],['oleo',15],['cebola',1,null,'picada'],['alho',3,null,'picados'],['carne_moida',500],['tomate',2,null,'picados'],['queijo',200,null,'ralado']],
  steps:[
    {t:'Cozinhe o aipim', d:'Cozinhe {aipim} na pressão, com água e um pouco de sal, até ficar bem macio.', timer:900},
    {t:'Faça o purê', d:'Tire os fios do centro e amasse o aipim quente com {manteiga}, {leite} e metade de {sal}.'},
    {t:'Refogue a carne', d:'Refogue {cebola} e {alho} em {oleo}, doure {carne_moida} e junte {tomate} e o resto do sal.', timer:900},
    {t:'Monte', d:'Num refratário, espalhe a carne, cubra com o purê e polvilhe {queijo}.'}],
  done:'Está pronto quando o queijo dourar.'});

R({id:'torta-frango', cat:'forno', meals:['almoco','janta','lanche'], name:'Torta de frango de liquidificador', desc:'Massa batida e recheio cremoso.', serves:8, time:80,
  oven:{temp:180, bake:[40,45], pre:2},
  ing:[['frango_peito',400],['oleo',15,null,'para o recheio','oleo2'],['cebola',.5,null,'picada'],['alho',2,null,'picados'],['tomate',1,null,'picado'],['milho',170],['cheiro',2,null,'?picado'],['ovos',3],['leite',240],['oleo',120],['parmesao',30],['sal',1,'cc'],['farinha',240],['fermento',12]],
  steps:[
    {t:'Cozinhe o frango', d:'Cozinhe {frango_peito} em água com sal até ficar macio. Desfie.', timer:1200},
    {t:'Recheio', d:'Aqueça {oleo2} e refogue {cebola}, {alho} e {tomate}. Junte o frango e {milho} e cozinhe até secar. Misture {cheiro} e deixe esfriar.', timer:300},
    {t:'Massa', d:'Bata no liquidificador {ovos}, {leite}, {oleo}, {parmesao}, {sal} e {farinha} até ficar lisa. Misture {fermento} à mão.', timer:120},
    {t:'Monte', d:'Numa forma de 20×30 cm untada, despeje metade da massa, espalhe o recheio e cubra com o resto da massa.'}],
  done:'Está pronta quando dourar e um palito no centro sair limpo.'});

R({id:'panqueca', cat:'forno', meals:['almoco','janta'], name:'Panqueca de carne', desc:'Enrolada, com molho e queijo gratinado.', serves:4, time:60,
  oven:{temp:200, bake:[15,20], pre:3},
  ing:[['farinha',150],['leite',300],['ovos',2],['oleo',15],['sal',1,'cc'],['cebola',.5,null,'picada'],['alho',2,null,'picados'],['carne_moida',400],['passata',340],['queijo',150,null,'ralado']],
  steps:[
    {t:'Bata a massa', d:'Bata no liquidificador {farinha}, {leite}, {ovos}, {oleo} e metade de {sal}. Deixe descansar.', timer:600},
    {t:'Recheio', d:'Refogue {cebola} e {alho}, doure {carne_moida} e tempere com o resto do sal.', timer:600},
    {t:'Frite as panquecas', d:'Unte e aqueça uma frigideira média. Despeje uma concha rasa, gire para cobrir o fundo e cozinhe até soltar. Vire por 30 segundos. Rende cerca de 2 por porção.'},
    {t:'Monte', d:'Recheie e enrole as panquecas, arrume num refratário e cubra com {passata} e {queijo}.'}],
  done:'Está pronto quando o queijo derreter e borbulhar.'});

R({id:'quibe', cat:'forno', meals:['almoco','janta','lanche'], name:'Quibe assado', desc:'Trigo e carne com hortelã, dourado em losangos.', serves:6, time:80,
  oven:{temp:200, bake:[30,35], pre:1},
  ing:[['trigo_quibe',250],['carne_moida',500,null,'patinho'],['cebola',1,null,'ralada'],['hortela',3,null,'picada'],['sal',2,'cc'],['pimenta',.5,'cc'],['azeite',45]],
  steps:[
    {t:'Hidrate o trigo', d:'Cubra {trigo_quibe} com água quente e deixe hidratar.', timer:1800},
    {t:'Misture', d:'Esprema o trigo até sair toda a água e misture com {carne_moida}, {cebola}, {hortela}, {sal} e {pimenta}. Sove até ficar homogêneo.', timer:180},
    {t:'Monte', d:'Espalhe numa assadeira untada de 20×30 cm, alise, risque losangos com uma faca e regue com {azeite}.'}],
  done:'Está pronto quando dourar por cima e soltar das bordas.',
  tips:['Recheie com requeijão entre duas camadas de massa.']});

/* ---------- Sopas ---------- */
R({id:'canja', cat:'sopas', meals:['janta','almoco'], name:'Canja de galinha', desc:'Leve e reconfortante.', serves:4, time:50,
  ing:[['oleo',15],['cebola',.5,null,'picada'],['alho',2,null,'picados'],['frango_peito',400,null,'em cubos'],['agua',2000],['sal',2,'cc'],['arroz',100],['cenoura',150,null,'em cubinhos'],['cheiro',3,null,'picado']],
  steps:[
    {t:'Refogue', d:'Aqueça {oleo}, refogue {cebola} e {alho} e doure levemente {frango_peito}.', timer:300},
    {t:'Cozinhe o frango', d:'Junte {agua} e {sal} e ferva com tampa.', timer:900},
    {t:'Arroz e cenoura', d:'Junte {arroz} e {cenoura} e cozinhe até o arroz abrir e engrossar o caldo.', timer:1200},
    {t:'Sirva', d:'Finalize com {cheiro}.'}]});

R({id:'sopa-legumes', cat:'sopas', meals:['janta'], name:'Sopa de legumes', desc:'Com macarrãozinho, para aproveitar a feira.', serves:4, time:45,
  ing:[['oleo',15],['cebola',1,null,'picada'],['alho',2,null,'picados'],['tomate',1,null,'picado'],['batata',400,null,'em cubos'],['cenoura',200,null,'em cubos'],['agua',1500],['sal',2,'cc'],['abobrinha',300,null,'em cubos'],['macarrao_sopa',80,null,'?'],['cheiro',2,null,'?picado']],
  steps:[
    {t:'Refogue', d:'Aqueça {oleo} e refogue {cebola}, {alho} e {tomate}.', timer:240},
    {t:'Cozinhe', d:'Junte {batata}, {cenoura}, {agua} e {sal} e cozinhe com tampa.', timer:900},
    {t:'Finalize', d:'Junte {abobrinha} e {macarrao_sopa} e cozinhe até ficarem macios. Finalize com {cheiro}.', timer:600}]});

R({id:'caldo-verde', cat:'sopas', meals:['janta'], name:'Caldo verde', desc:'Creme de batata, calabresa e couve fininha.', serves:4, time:45,
  ing:[['batata',800,null,'em pedaços'],['cebola',1,null,'picada'],['alho',3],['agua',1500],['sal',2,'cc'],['azeite',30],['calabresa',200,null,'em rodelas finas'],['couve',150,null,'em tiras finíssimas']],
  steps:[
    {t:'Cozinhe a batata', d:'Cozinhe {batata}, {cebola} e {alho} em {agua} com {sal} até a batata desmanchar.', timer:1200},
    {t:'Bata', d:'Bata no liquidificador até virar um creme liso. Bata em partes, com a tampa entreaberta e coberta por um pano, por causa do vapor.'},
    {t:'Doure a calabresa', d:'Doure {calabresa} em {azeite}, junte ao creme e ferva.', timer:300},
    {t:'Couve', d:'Junte {couve} e cozinhe só até murchar. Mais tempo escurece a couve.', timer:120}]});

R({id:'creme-abobora', cat:'sopas', meals:['janta'], name:'Creme de abóbora', desc:'Aveludado, com noz-moscada.', serves:4, time:40,
  ing:[['azeite',30],['cebola',1,null,'picada'],['alho',2,null,'picados'],['abobora',1000,null,'em cubos'],['agua',800],['sal',1.5,'cc'],['noz',1,'pitada'],['creme',100,null,'?para finalizar']],
  steps:[
    {t:'Refogue', d:'Aqueça {azeite} e refogue {cebola} e {alho}.', timer:180},
    {t:'Cozinhe', d:'Junte {abobora}, {agua} e {sal} e cozinhe com tampa até a abóbora desmanchar.', timer:1200},
    {t:'Bata', d:'Bata no liquidificador até ficar liso, em partes e com cuidado com o vapor.'},
    {t:'Finalize', d:'Volte ao fogo, tempere com {noz} e misture {creme}.'}]});

R({id:'sopa-ervilha', cat:'sopas', meals:['janta'], name:'Sopa de ervilha', desc:'Encorpada, com calabresa.', serves:6, time:60,
  ing:[['ervilha_seca',500],['oleo',15],['calabresa',200,null,'em cubos'],['cebola',1,null,'picada'],['alho',3,null,'picados'],['cenoura',150,null,'em cubos'],['louro',2],['agua',2000],['sal',2,'cc']],
  steps:[
    {t:'Lave', d:'Lave {ervilha_seca} e escorra. Não precisa deixar de molho.'},
    {t:'Refogue', d:'Na panela de pressão aberta, doure {calabresa} em {oleo}. Junte {cebola} e {alho} e refogue.', timer:300},
    {t:'Cozinhe na pressão', d:'Junte a ervilha, {cenoura}, {louro} e {agua}. Feche, conte a partir da pressão e espere a pressão sair.', timer:1200},
    {t:'Acerte', d:'Tire o louro, tempere com {sal} e ferva sem tampa até encorpar. Para mais cremosa, bata metade e devolva.', timer:300}]});

/* ---------- Lanches ---------- */
R({id:'sanduiche-natural', cat:'lanches', meals:['lanche','janta'], name:'Sanduíche natural de frango', desc:'Frango, cenoura e milho com requeijão.', serves:4, time:35,
  ing:[['frango_peito',300],['cenoura',100,null,'ralada'],['milho',85],['maionese',60],['requeijao',60],['sal',.5,'cc'],['cheiro',2,null,'?picado'],['pao_forma',8],['alface',4]],
  steps:[
    {t:'Cozinhe o frango', d:'Cozinhe {frango_peito} em água com sal até ficar macio. Desfie fino e deixe esfriar.', timer:1200},
    {t:'Recheio', d:'Misture o frango com {cenoura}, {milho}, {maionese}, {requeijao}, {sal} e {cheiro}.'},
    {t:'Monte', d:'Recheie {pao_forma} com o recheio e {alface}. Corte na diagonal.'}],
  tips:['Embrulhado em filme, dura 1 dia na geladeira.']});

R({id:'hamburguer', cat:'lanches', meals:['janta','lanche'], name:'Hambúrguer caseiro', desc:'Carne suculenta, selada na chapa.', serves:4, time:30,
  ing:[['carne_moida',600,null,'acém com 20% de gordura'],['sal',1.5,'cc'],['pimenta',.5,'cc'],['queijo',80,null,'fatiado'],['pao_hamb',4],['alface',4],['tomate',1,null,'em rodelas'],['cebola',.5,null,'?em rodelas']],
  steps:[
    {t:'Modele', d:'Divida {carne_moida} em porções de 150 g. Achate em discos de 1,5 cm, um pouco mais largos que o pão, sem apertar demais. Faça uma leve depressão no centro.'},
    {t:'Grelhe', d:'Aqueça bem uma frigideira ou chapa. Tempere com {sal} e {pimenta} só agora e grelhe sem mexer.', timer:180},
    {t:'Vire e derreta o queijo', d:'Vire, cubra com {queijo} e tampe até derreter.', timer:180},
    {t:'Monte', d:'Toste {pao_hamb} na mesma frigideira e monte com {alface}, {tomate} e {cebola}.'}],
  tips:['Sal misturado na carne antes de modelar deixa o hambúrguer com textura de salsicha.']});

R({id:'bolinho-arroz', cat:'lanches', meals:['lanche'], name:'Bolinho de arroz', desc:'Aproveita a sobra de arroz. Rende cerca de 20.', serves:4, time:40,
  ing:[['sobra_arroz',400],['ovos',2],['farinha',60],['parmesao',40],['cheiro',2,null,'picado'],['sal',1,'cc'],['fermento',.5,'cc'],['oleo',500,null,'para fritar']],
  steps:[
    {t:'Misture', d:'Misture {sobra_arroz}, {ovos}, {farinha}, {parmesao}, {cheiro}, {sal} e {fermento}. A massa precisa dar para moldar com colher; se estiver mole, junte mais farinha.'},
    {t:'Frite', d:'Aqueça {oleo} a 170 °C. Modele bolinhos com 2 colheres e frite em levas até dourar.', timer:240},
    {t:'Escorra', d:'Escorra em papel-toalha e sirva quente.'}]});

R({id:'batata-recheada', cat:'lanches', meals:['janta','almoco'], name:'Batata recheada com calabresa', desc:'Assada inteira e gratinada.', serves:4, time:90,
  oven:{temp:200, bake:[50,60], pre:0},
  ing:[['batata',1000,null,'4 grandes'],['oleo',15],['calabresa',200,null,'picada'],['cebola',.5,null,'picada'],['requeijao',150],['cheiro',2,null,'?picado'],['queijo',120,null,'ralado']],
  steps:[{t:'Prepare as batatas', d:'Lave bem {batata}, fure com um garfo e embrulhe cada uma em papel-alumínio.'}],
  done:'Está pronta quando um palito entrar fácil até o centro.',
  after:[
    {t:'Esvazie', d:'Corte uma tampa no comprimento e tire o miolo com uma colher, deixando 1 cm de parede.'},
    {t:'Recheio', d:'Doure {calabresa} em {oleo}, junte {cebola} e refogue. Misture o miolo amassado, {requeijao} e {cheiro}.', timer:300},
    {t:'Gratine', d:'Recheie as batatas, cubra com {queijo} e volte ao forno até derreter.', timer:600}]});

/* ---------- Sobremesas ---------- */
R({id:'pudim', cat:'doces', meals:['lanche','almoco'], name:'Pudim de leite', desc:'Liso, sem furinhos, com calda de caramelo.', serves:8, time:330,
  oven:{temp:180, bake:[60,70], pre:1},
  ing:[['acucar',150,null,'para a calda'],['lc',395],['leite',395],['ovos',3]],
  steps:[
    {t:'Calda', d:'Derreta {acucar} em fogo médio sem mexer, só girando a panela, até virar um caramelo âmbar. Espalhe numa forma de pudim com furo de 20 cm, cobrindo as laterais.', timer:480},
    {t:'Creme', d:'Bata no liquidificador {lc}, {leite} e {ovos} só para misturar. Bater mais faz furinhos.', timer:60},
    {t:'Banho-maria', d:'Despeje na forma, cubra com papel-alumínio e coloque dentro de uma assadeira maior com água quente até a metade da forma.'}],
  done:'Está pronto quando firme nas bordas e levemente trêmulo no centro.',
  after:[{t:'Gele', d:'Deixe esfriar e leve à geladeira. Para desenformar, passe uma faca nas bordas e aqueça o fundo da forma por alguns segundos.', timer:14400}]});

R({id:'brigadeiro', cat:'doces', meals:['lanche'], name:'Brigadeiro', desc:'De enrolar, com granulado. Rende cerca de 25.', serves:6, time:90,
  ing:[['lc',395],['choc',30],['manteiga',15],['granulado',100]],
  steps:[
    {t:'Cozinhe', d:'Junte {lc}, {choc} e {manteiga} numa panela e cozinhe em fogo baixo, mexendo sempre, até desgrudar do fundo.', timer:600},
    {t:'Esfrie', d:'Passe para um prato untado e deixe esfriar.', timer:3600},
    {t:'Enrole', d:'Com as mãos untadas, enrole bolinhas e passe em {granulado}.'}]});

R({id:'mousse-maracuja', cat:'doces', meals:['lanche','almoco'], name:'Mousse de maracujá', desc:'Três ingredientes, no liquidificador.', serves:6, time:200,
  ing:[['lc',395],['creme',200],['maracuja',200]],
  steps:[
    {t:'Bata', d:'Bata no liquidificador {lc}, {creme} e {maracuja} até encorpar.', timer:180},
    {t:'Gele', d:'Distribua em taças ou numa travessa e leve à geladeira até firmar.', timer:10800}],
  tips:['Com a fruta: bata a polpa de 4 maracujás com 100 ml de água no modo pulsar, coe e use no lugar do suco concentrado.']});

R({id:'arroz-doce', cat:'doces', meals:['lanche'], name:'Arroz-doce', desc:'Cremoso, com canela.', serves:6, time:50,
  ing:[['arroz',150],['agua',400],['leite',1000],['acucar',150],['canela',1,null,'?para polvilhar']],
  steps:[
    {t:'Cozinhe o arroz', d:'Cozinhe {arroz} em {agua} até a água secar.', timer:600},
    {t:'Cozinhe no leite', d:'Junte {leite} e {acucar} e cozinhe em fogo baixo, mexendo de vez em quando, até ficar cremoso.', timer:1800},
    {t:'Sirva', d:'Sirva morno ou gelado, com {canela}. Engrossa ao esfriar.'}]});

R({id:'caramel-slice', cat:'doces', meals:['lanche'], name:'Caramel slice', desc:'Base crocante de amendoim, caramelo de leite condensado com mel e cobertura de chocolate. Para duas formas redondas, de 25 e 20 cm.', serves:16, time:200,
  oven:{temp:180, bake:[14,18], pre:0},
  ing:[['manteiga',160,null,'para a base','mbase'],['mascavo',160,null,'para a base','abase'],['farinha',240],['amendoim',120,null,'sem sal, triturado fino'],
       ['manteiga',200,null,'para o caramelo','mcar'],['mascavo',130,null,'para o caramelo','acar'],['mel',80,null,'de sabor suave'],['lc',790],
       ['meio',290,null,'ou ao leite'],['manteiga',25,null,'para a cobertura','mcob']],
  steps:[
    {t:'Formas', d:'Unte as formas redondas de 25 cm e 20 cm e forre com papel manteiga. Se não tiverem fundo removível, deixe duas tiras de papel cruzadas sobrando para fora, como alças.'},
    {t:'Base', d:'Derreta {mbase} com {abase} em fogo médio até o açúcar dissolver. Tire do fogo e misture {farinha} e {amendoim}.'},
    {t:'Asse a base', d:'Divida pesando direto na forma: {g415} na de 25 cm e {g265} na de 20 cm. Aperte bem com o fundo de um copo, para não esfarelar. Asse até dourar nas bordas.', timer:900},
    {t:'Caramelo', d:'Enquanto a base assa, derreta {mcar}, {acar} e {mel} numa panela de fundo grosso em fogo médio-baixo, até ferver de leve. O mel queima mais rápido que o golden syrup: não se afaste.'},
    {t:'Engrosse', d:'Junte {lc} e mexa sem parar até surgirem bolhas grandes. Depois cozinhe mais 1 minuto.', timer:300},
    {t:'Monte', d:'Despeje o caramelo sobre as bases: {g730} na forma de 25 cm e {g470} na de 20 cm.'}],
  done:'Está pronto quando o caramelo dourar por cima.',
  after:[
    {t:'Esfrie', d:'Deixe esfriar em temperatura ambiente.', timer:1800},
    {t:'Gele', d:'Leve à geladeira.', timer:1800},
    {t:'Cobertura', d:'Derreta {meio} com {mcob} no micro-ondas em potência média-baixa, de 30 em 30 segundos, mexendo entre cada vez, até ficar liso. Espalhe sobre o caramelo: {g190} na forma de 25 cm e {g125} na de 20 cm.'},
    {t:'Gele até firmar', d:'Leve à geladeira por 45 a 60 minutos.', timer:2700},
    {t:'Corte', d:'Tire da geladeira 10 minutos antes, para o chocolate não rachar. Corte com faca aquecida em água quente e seca a cada corte.', timer:600}],
  tips:['Use mel de sabor suave, como laranjeira ou silvestre claro, para não dominar o sabor. Xarope de glucose (Karo) ou melado de cana ficam mais perto do golden syrup original.',
        'Se o mascavo ficar forte demais, use metade mascavo e metade açúcar refinado.',
        'Sem fermento, a base fica densa e crocante, como um biscoito amanteigado.',
        'Adaptada da Caramel Slice da Chelsea (Nova Zelândia): 1,6 vez a receita, com caramelo para 2 latas inteiras.']});

/* ---------- Novas (v5): gaúchas, proteicas e leves ---------- */

/* Frango */
R({id:'galeto', cat:'frango', meals:['almoco','janta'], name:'Galeto ao primo canto', desc:'O das galeterias da Serra: marinado no vinho branco com sálvia e alecrim.', serves:4, time:120,
  oven:{temp:220, bake:[40,50], pre:1},
  ing:[['galeto',1200,null,'aberto ao meio'],['vinho_branco',200],['alho',6,null,'amassados'],['salvia',6,null,'picadas'],['alecrim',1,null,'picado'],['sal',2,'cc'],['pimenta',.5,'cc'],['azeite',30]],
  steps:[
    {t:'Marine', d:'Misture {vinho_branco}, {alho}, {salvia}, {alecrim}, {sal} e {pimenta}. Cubra {galeto} com a marinada e deixe na geladeira. Quanto mais tempo, mais sabor: de 1 hora até a noite toda.', timer:3600},
    {t:'Arrume na assadeira', d:'Escorra o galeto e guarde a marinada. Arrume com a pele para cima, aberto e sem sobrepor, e pincele {azeite}.'}],
  done:'Na metade do tempo, regue com um pouco da marinada. Está pronto quando a pele estiver dourada e o caldo sair transparente ao furar a coxa.',
  tips:['Na Serra, vem acompanhado de polenta frita, radicci e sopa de capeletti.','Sem vinho: use 150 ml de água com o suco de 1 limão.']});

R({id:'sobrecoxa-limao', cat:'frango', meals:['almoco','janta'], name:'Sobrecoxa assada com limão e alho', desc:'Pele crocante, carne suculenta. Sem trabalho.', serves:4, time:70,
  oven:{temp:220, bake:[35,40], pre:1},
  ing:[['frango_coxa',1000,null,'sobrecoxas com pele'],['limoes',2],['alho',5,null,'amassados'],['paprica',1,'cc'],['alecrim',1,null,'?picado'],['sal',2,'cc'],['pimenta',.5,'cc'],['azeite',15]],
  steps:[
    {t:'Tempere', d:'Misture o suco de {limoes}, {alho}, {paprica}, {alecrim}, {sal}, {pimenta} e {azeite}. Esfregue em {frango_coxa}, inclusive embaixo da pele.', timer:1800},
    {t:'Arrume', d:'Coloque numa assadeira com a pele para cima, sem sobrepor e sem cobrir.'}],
  done:'Está pronto quando a pele estiver dourada e crocante e o caldo sair transparente.',
  tips:['Na airfryer: 200 °C por 25 minutos, virando na metade e terminando com a pele para cima.']});

R({id:'frango-curry', cat:'frango', meals:['almoco','janta'], name:'Frango ao curry com leite de coco', desc:'Cremoso e perfumado, em uma panela só.', serves:4, time:35,
  ing:[['frango_peito',700,null,'em cubos'],['sal',1.5,'cc'],['azeite',15],['cebola',1,null,'picada'],['alho',3,null,'picados'],['gengibre',1,null,'ralado'],['curry',2,'cc'],['tomate',1,null,'picado'],['lcoco',200],['cheiro',2,null,'?picado']],
  steps:[
    {t:'Doure o frango', d:'Tempere {frango_peito} com {sal}. Aqueça {azeite} e doure em duas levas, sem amontoar. Reserve.', timer:360},
    {t:'Refogue', d:'Na mesma panela, refogue {cebola}, {alho} e {gengibre}. Junte {curry} e mexa por 1 minuto para soltar o aroma.', timer:240},
    {t:'Cozinhe no molho', d:'Junte {tomate}, o frango e {lcoco}. Cozinhe em fogo baixo até o molho encorpar. Finalize com {cheiro}.', timer:600}],
  tips:['Com arroz de couve-flor fica com pouco carboidrato.']});

R({id:'strogonoff-leve', cat:'frango', meals:['almoco','janta'], name:'Strogonoff leve de frango', desc:'Com iogurte no lugar do creme de leite.', serves:4, time:30,
  ing:[['frango_peito',600,null,'em cubos'],['sal',1.5,'cc'],['pimenta',.25,'cc'],['azeite',15],['cebola',1,null,'picada'],['alho',2,null,'picados'],['champignon',100,null,'?'],['passata',150],['mostarda',1],['iogurte',340,null,'integral']],
  steps:[
    {t:'Doure o frango', d:'Tempere {frango_peito} com {sal} e {pimenta}. Doure em {azeite} em fogo alto.', timer:360},
    {t:'Refogue', d:'Junte {cebola} e {alho} e refogue até murchar.', timer:180},
    {t:'Molho', d:'Junte {passata}, {mostarda} e {champignon} e cozinhe por 5 minutos.', timer:300},
    {t:'Iogurte fora do fogo', d:'Desligue o fogo, espere 1 minuto e misture {iogurte}. Não deixe ferver depois, ou o iogurte talha.'}],
  tips:['Sirva com arroz de couve-flor ou legumes.','Iogurte integral é mais cremoso e talha menos que o desnatado.']});

R({id:'parmegiana-assada', cat:'frango', meals:['almoco','janta'], name:'Parmegiana de frango assada', desc:'Empanada no parmesão e assada, sem fritura.', serves:4, time:45,
  oven:{temp:200, bake:[25,30], pre:0},
  ing:[['frango_peito',600,null,'em 4 filés'],['sal',1,'cc'],['pimenta',.25,'cc'],['ovos',1,null,'batido'],['parmesao',60],['farinha_rosca',30],['passata',340],['oregano',1,'cc'],['queijo',150,null,'fatiado']],
  steps:[
    {t:'Abra os filés', d:'Abra {frango_peito} em filés de 1 cm, batendo com o fundo de uma panela entre dois plásticos. Tempere com {sal} e {pimenta}.'},
    {t:'Empane', d:'Misture {parmesao} e {farinha_rosca}. Passe cada filé em {ovos} e depois na mistura, apertando bem.'},
    {t:'Primeira assada', d:'Arrume numa assadeira untada.'}],
  done:'Asse 15 minutos, cubra com {passata}, {oregano} e {queijo} e volte ao forno até o queijo derreter.',
  tips:['Dá para fazer na airfryer: 15 minutos a 190 °C, depois molho e queijo por mais 5.']});

/* Carne */
R({id:'puchero', cat:'carne', meals:['almoco','janta'], name:'Puchero gaúcho', desc:'Cozido de carne com legumes e caldo, para dia frio.', serves:6, time:90,
  ing:[['carne_panela',1000,null,'músculo ou ossobuco'],['agua',2000],['cebola',1,null,'em quartos'],['alho',3],['louro',2],['sal',2.5,'cc'],['pimenta',.5,'cc'],['aipim',400,null,'em pedaços'],['cenoura',250,null,'em pedaços'],['abobora',400,null,'em pedaços grandes'],['couve',200,null,'em tiras largas']],
  steps:[
    {t:'Carne na pressão', d:'Coloque {carne_panela}, {agua}, {cebola}, {alho}, {louro}, {sal} e {pimenta} na panela de pressão. Conte o tempo depois que pegar pressão.', timer:2100},
    {t:'Aipim e cenoura', d:'Tire a pressão, abra e junte {aipim} e {cenoura}. Cozinhe com a panela aberta.', timer:900},
    {t:'Abóbora e couve', d:'Junte {abobora} e {couve} e cozinhe até tudo ficar macio, sem desmanchar.', timer:600},
    {t:'Sirva', d:'Sirva a carne e os legumes numa travessa e o caldo à parte, em tigelas.'}],
  tips:['Com pirão do próprio caldo fica completo: engrosse uma concha com farinha de mandioca, mexendo.','Batata-doce e milho verde também vão bem.']});

R({id:'carne-moida-abobrinha', cat:'carne', meals:['almoco','janta'], name:'Carne moída com abobrinha', desc:'Refogado rápido, muita proteína e pouco carboidrato.', serves:4, time:30,
  ing:[['carne_moida',500,null,'patinho'],['azeite',15],['cebola',1,null,'picada'],['alho',3,null,'picados'],['tomate',2,null,'picados'],['sal',1.5,'cc'],['pimenta',.25,'cc'],['abobrinha',500,null,'em cubos'],['cheiro',2,null,'?picado']],
  steps:[
    {t:'Doure a carne', d:'Aqueça {azeite} em fogo alto e doure {carne_moida}, mexendo pouco para formar crosta.', timer:480},
    {t:'Refogue', d:'Junte {cebola} e {alho}, depois {tomate}, {sal} e {pimenta}.', timer:300},
    {t:'Abobrinha', d:'Junte {abobrinha} e cozinhe sem tampa, só até ficar macia por fora e firme por dentro. Finalize com {cheiro}.', timer:360}],
  tips:['Sem tampa a abobrinha não solta água demais.']});

/* Forno */
R({id:'escondidinho-couve-flor', cat:'forno', meals:['almoco','janta'], name:'Escondidinho de couve-flor', desc:'Purê de couve-flor por cima da carne, gratinado.', serves:5, time:60,
  oven:{temp:200, bake:[20,25], pre:2},
  ing:[['couve_flor',1000,null,'em floretes'],['requeijao',100],['sal',2,'cc'],['noz',1,'pitada','?'],['azeite',15],['cebola',1,null,'picada'],['alho',3,null,'picados'],['carne_moida',500],['tomate',2,null,'picados'],['queijo',150,null,'ralado']],
  steps:[
    {t:'Couve-flor no vapor', d:'Cozinhe {couve_flor} no vapor até ficar bem macia.', timer:720},
    {t:'Faça o purê', d:'Escorra muito bem e aperte num pano para tirar a água. Bata no processador com {requeijao}, metade de {sal} e {noz}.'},
    {t:'Refogue a carne', d:'Aqueça {azeite}, refogue {cebola} e {alho}, doure {carne_moida} e junte {tomate} e o resto do sal.', timer:900},
    {t:'Monte', d:'Num refratário, espalhe a carne, cubra com o purê e polvilhe {queijo}.'}],
  done:'Está pronto quando o queijo dourar.',
  tips:['O segredo é tirar bem a água da couve-flor. Purê aguado não firma.']});

R({id:'abobrinha-recheada', cat:'forno', meals:['almoco','janta'], name:'Abobrinha recheada com carne', desc:'Barquinhas de abobrinha com carne moída e queijo.', serves:4, time:50,
  oven:{temp:200, bake:[20,25], pre:1},
  ing:[['abobrinha',1000,null,'4 médias'],['azeite',15],['cebola',.5,null,'picada'],['alho',2,null,'picados'],['carne_moida',400],['tomate',1,null,'picado'],['sal',1.5,'cc'],['pimenta',.25,'cc'],['queijo',100,null,'ralado']],
  steps:[
    {t:'Faça as barquinhas', d:'Corte {abobrinha} ao meio no comprimento e tire o miolo com uma colher, deixando 1 cm de borda. Pique o miolo.'},
    {t:'Recheio', d:'Aqueça {azeite}, refogue {cebola} e {alho}, doure {carne_moida} e junte o miolo picado, {tomate}, {sal} e {pimenta}. Cozinhe até secar.', timer:600},
    {t:'Recheie', d:'Arrume as barquinhas num refratário, recheie e cubra com {queijo}.'}],
  done:'Está pronto quando a abobrinha estiver macia ao espetar e o queijo dourado.'});

R({id:'lasanha-abobrinha', cat:'forno', meals:['almoco','janta'], name:'Lasanha de abobrinha', desc:'Fatias de abobrinha no lugar da massa.', serves:6, time:75,
  oven:{temp:200, bake:[30,35], pre:3},
  ing:[['abobrinha',750,null,'3 grandes'],['sal',2,'cc'],['azeite',15],['cebola',1,null,'picada'],['alho',3,null,'picados'],['carne_moida',500],['passata',340],['oregano',1,'cc'],['queijo',200,null,'fatiado'],['parmesao',30]],
  steps:[
    {t:'Fatie e salgue', d:'Fatie {abobrinha} no comprimento, com 3 mm. Espalhe sobre papel-toalha, polvilhe metade de {sal} e espere a água sair.', timer:900},
    {t:'Seque', d:'Seque as fatias com papel-toalha, apertando. Doure rapidamente numa frigideira quente, sem óleo, 1 minuto de cada lado.'},
    {t:'Molho', d:'Aqueça {azeite}, refogue {cebola} e {alho}, doure {carne_moida} e junte {passata}, {oregano} e o resto do sal.', timer:900},
    {t:'Monte', d:'Num refratário, alterne molho, abobrinha e {queijo}, terminando com molho. Polvilhe {parmesao}.'}],
  done:'Está pronto quando borbulhar nas bordas e dourar por cima.',
  after:[{t:'Descanse', d:'Deixe descansar antes de cortar, para firmar.', timer:600}]});

/* Peixes */
R({id:'tainha-assada', cat:'peixe', meals:['almoco','janta'], name:'Tainha assada com limão', desc:'Peixe do nosso litoral, assado com tomate e cebola.', serves:4, time:60,
  oven:{temp:200, bake:[30,35], pre:1},
  ing:[['tainha',1000,null,'aberta, com pele'],['limoes',2],['alho',4,null,'amassados'],['sal',2,'cc'],['pimenta',.5,'cc'],['cebola',1,null,'em rodelas'],['tomate',2,null,'em rodelas'],['azeite',30],['cheiro',2,null,'?picado']],
  steps:[
    {t:'Tempere', d:'Tempere {tainha} com o suco de {limoes}, {alho}, {sal} e {pimenta}, por dentro e por fora.', timer:1200},
    {t:'Monte', d:'Coloque numa assadeira com a pele para baixo, cubra com {cebola} e {tomate}, regue com {azeite} e cubra com papel-alumínio.'}],
  done:'Tire o papel nos últimos 10 minutos. Está pronta quando a carne lascar fácil com um garfo.',
  after:[{t:'Finalize', d:'Polvilhe {cheiro} e sirva.'}],
  tips:['A safra da tainha no litoral gaúcho vai do outono ao inverno. Fora dela, use anchova ou outro peixe de carne firme.','Tainha tem carne gorda e sabor marcante: limão e assado alto combinam com ela.']});

R({id:'peixe-ensopado', cat:'peixe', meals:['almoco','janta'], name:'Peixe ensopado do litoral', desc:'Em camadas com tomate e pimentão, cozido no próprio caldo.', serves:4, time:45,
  ing:[['peixe',800,null,'em postas grossas'],['limoes',1],['sal',2,'cc'],['azeite',30],['cebola',1,null,'em rodelas'],['alho',3,null,'picados'],['pimentao',1,null,'em tiras'],['tomate',3,null,'em rodelas'],['colorau',1,'cc'],['agua',150],['cheiro',3,null,'picado']],
  steps:[
    {t:'Tempere', d:'Tempere {peixe} com o suco de {limoes} e metade de {sal}.', timer:900},
    {t:'Base', d:'Numa panela larga, aqueça {azeite} e refogue {alho}, metade de {cebola} e metade de {pimentao}.', timer:180},
    {t:'Camadas', d:'Arrume o peixe por cima, cubra com {tomate}, o resto da cebola e do pimentão. Polvilhe {colorau} e o resto do sal e junte {agua}.'},
    {t:'Cozinhe sem mexer', d:'Tampe e cozinhe em fogo baixo. Não mexa: sacuda a panela de vez em quando para o peixe não desmanchar.', timer:900},
    {t:'Finalize', d:'Polvilhe {cheiro} e sirva com o caldo.'}],
  tips:['Para pirão: engrosse duas conchas do caldo com farinha de mandioca, mexendo sem parar.']});

R({id:'tilapia-parmesao', cat:'peixe', meals:['almoco','janta'], name:'Tilápia com crosta de parmesão', desc:'Assada, crocante por cima, pronta em 25 minutos.', serves:4, time:25,
  oven:{temp:200, bake:[15,18], pre:0},
  ing:[['peixe',600,null,'filés de tilápia'],['limoes',.5],['sal',1,'cc'],['pimenta',.25,'cc'],['parmesao',50],['cheiro',2,null,'picado'],['alho',1,null,'picado'],['azeite',15]],
  steps:[
    {t:'Tempere', d:'Seque {peixe} com papel-toalha e tempere com o suco de {limoes}, {sal} e {pimenta}.'},
    {t:'Crosta', d:'Misture {parmesao}, {cheiro}, {alho} e {azeite} até virar uma farofa úmida.'},
    {t:'Monte', d:'Arrume os filés numa assadeira untada e cubra cada um com a crosta, apertando.'}],
  done:'Está pronta quando a crosta dourar e o peixe lascar com um garfo.',
  tips:['Na airfryer: 180 °C por 12 minutos.']});

R({id:'salmao-brocolis', cat:'peixe', meals:['almoco','janta'], name:'Salmão com brócolis na assadeira', desc:'Proteína e legume juntos, uma assadeira só.', serves:4, time:30,
  oven:{temp:200, bake:[15,18], pre:0},
  ing:[['salmao',600,null,'4 postas'],['limoes',1],['sal',1.5,'cc'],['pimenta',.25,'cc'],['alho',2,null,'picados'],['brocolis',400,null,'em floretes'],['azeite',30]],
  steps:[
    {t:'Tempere o salmão', d:'Tempere {salmao} com o suco de metade de {limoes}, {alho}, metade de {sal} e {pimenta}.', timer:600},
    {t:'Monte', d:'Numa assadeira, misture {brocolis} com {azeite} e o resto do sal. Abra espaço e coloque o salmão com a pele para baixo.'}],
  done:'Está pronto quando o salmão estiver rosado só no centro e o brócolis com as pontas douradas. Regue com o resto do limão.',
  tips:['Salmão passado do ponto fica seco: tire do forno quando ainda estiver levemente rosado por dentro.']});

R({id:'camarao-alho', cat:'peixe', meals:['almoco','janta'], name:'Camarão no alho', desc:'Cinco minutos de panela.', serves:3, time:15,
  ing:[['camarao',500],['sal',1,'cc'],['azeite',30],['manteiga',15],['alho',5,null,'em lâminas'],['calabresa_seca',.25,null,'?'],['limoes',.5],['cheiro',2,null,'picado']],
  steps:[
    {t:'Seque e tempere', d:'Seque {camarao} com papel-toalha e tempere com {sal}.'},
    {t:'Perfume o óleo', d:'Aqueça {azeite} e {manteiga} em fogo médio e doure {alho} e {calabresa_seca} só até perfumar.', timer:60},
    {t:'Camarão', d:'Aumente o fogo, junte o camarão sem amontoar e cozinhe até ficar rosado dos dois lados.', timer:180},
    {t:'Finalize', d:'Desligue e finalize com o suco de {limoes} e {cheiro}.'}],
  tips:['Camarão em forma de C está no ponto. Em forma de O, passou.','Com abobrinha em tiras ou salada, fica com pouco carboidrato.']});

R({id:'omelete-forno', cat:'ovos', meals:['cafe','almoco','janta','lanche'], name:'Omelete de forno com legumes', desc:'Fatias prontas para a semana.', serves:4, time:45,
  oven:{temp:180, bake:[25,30], pre:0},
  ing:[['azeite',15],['cebola',.5,null,'picada'],['abobrinha',250,null,'em cubinhos'],['tomate',1,null,'picado'],['ovos',8],['leite',100],['sal',1,'cc'],['pimenta',.25,'cc'],['queijo',100,null,'ralado'],['cheiro',2,null,'?picado']],
  steps:[
    {t:'Refogue', d:'Aqueça {azeite} e refogue {cebola} e {abobrinha} até murchar.', timer:300},
    {t:'Bata', d:'Bata {ovos} com {leite}, {sal} e {pimenta}.'},
    {t:'Monte', d:'Num refratário untado, espalhe os legumes, {tomate}, {queijo} e {cheiro}. Despeje os ovos por cima.'}],
  done:'Está pronto quando estiver firme no centro e dourado nas bordas.',
  tips:['Guarde em quadrados na geladeira por 3 dias. Bom frio ou aquecido.']});

/* Sopas */
R({id:'sopa-capeletti', cat:'sopas', meals:['janta','almoco'], name:'Sopa de capeletti', desc:'O brodo da Serra: caldo de galinha com capeletti.', serves:6, time:70,
  ing:[['frango_coxa',600],['agua',2500],['cebola',1,null,'em quartos'],['cenoura',125],['alho',2],['louro',1],['sal',2,'cc'],['capeletti',300],['cheiro',2,null,'?picado'],['parmesao',30,null,'?para servir']],
  steps:[
    {t:'Caldo', d:'Ferva {frango_coxa} com {agua}, {cebola}, {cenoura}, {alho}, {louro} e {sal} em fogo baixo, com a tampa entreaberta. Tire a espuma do começo.', timer:2400},
    {t:'Coe e desfie', d:'Coe o caldo. Desfie o frango, sem pele e ossos, e devolva ao caldo.'},
    {t:'Capeletti', d:'Ferva o caldo e cozinhe {capeletti} pelo tempo do pacote.', timer:600},
    {t:'Sirva', d:'Finalize com {cheiro} e sirva com {parmesao}.'}],
  tips:['Na Serra, há quem pingue vinho tinto no prato, o "sopa de capeletti com vinho".','O caldo congela bem: faça o dobro e guarde metade.']});

R({id:'sopa-lentilha', cat:'sopas', meals:['janta','almoco'], name:'Sopa de lentilha', desc:'Encorpada, com cominho e páprica. Não precisa deixar de molho.', serves:5, time:45,
  ing:[['azeite',15],['cebola',1,null,'picada'],['alho',3,null,'picados'],['cenoura',150,null,'em cubinhos'],['tomate',1,null,'picado'],['cominho',1,'cc'],['paprica',1,'cc'],['lentilha',250,null,'lavada'],['agua',1500],['louro',1],['sal',2,'cc'],['couve',100,null,'?em tiras finas']],
  steps:[
    {t:'Refogue', d:'Aqueça {azeite} e refogue {cebola}, {alho} e {cenoura}. Junte {tomate}, {cominho} e {paprica}.', timer:300},
    {t:'Cozinhe', d:'Junte {lentilha}, {agua} e {louro}. Cozinhe tampado até a lentilha ficar macia.', timer:1500},
    {t:'Finalize', d:'Tempere com {sal}, junte {couve} e cozinhe mais 3 minutos.', timer:180}],
  tips:['Para mais proteína, junte frango desfiado no final.']});

/* Saladas e leguminosas */
R({id:'salada-completa', cat:'leves', meals:['almoco','janta'], name:'Salada completa com molho de iogurte', desc:'Folhas, legumes e ovo, com molho cremoso.', serves:4, time:20,
  ing:[['ovos',2],['alface',8],['tomate',2,null,'em gomos'],['pepino',200,null,'em rodelas'],['cenoura',125,null,'ralada'],['iogurte',170],['limoes',.5],['mostarda',1],['azeite',15],['sal',1,'cc']],
  steps:[
    {t:'Cozinhe os ovos', d:'Cozinhe {ovos} em água fervente, passe para água fria e descasque.', timer:600},
    {t:'Monte', d:'Lave e seque bem {alface}. Arrume com {tomate}, {pepino}, {cenoura} e os ovos em gomos.'},
    {t:'Molho', d:'Misture {iogurte}, o suco de {limoes}, {mostarda}, {azeite} e {sal}. Sirva à parte.'}],
  tips:['Para virar refeição, junte frango desfiado ou atum.']});

R({id:'salada-atum-grao', cat:'leves', meals:['almoco','janta','lanche'], name:'Salada de atum com grão-de-bico', desc:'Sem fogão, pronta em 15 minutos.', serves:3, time:15,
  ing:[['grao',240],['atum',240],['tomate',2,null,'em cubos'],['pepino',200,null,'em cubos'],['cebola',.5,null,'picada'],['cheiro',2,null,'picado'],['azeite',30],['limoes',1],['sal',1,'cc'],['pimenta',.25,'cc']],
  steps:[
    {t:'Escorra', d:'Escorra e lave {grao}. Escorra {atum}.'},
    {t:'Misture', d:'Junte {tomate}, {pepino}, {cebola} e {cheiro}.'},
    {t:'Tempere', d:'Tempere com {azeite}, o suco de {limoes}, {sal} e {pimenta}. Deixe pegar gosto antes de servir.', timer:600}],
  tips:['Prefira atum em água ou em azeite, sólido.','Leva bem na marmita: guarde o molho à parte.']});

R({id:'grao-crocante', cat:'leves', meals:['lanche'], name:'Grão-de-bico crocante', desc:'Petisco de forno com páprica.', serves:4, time:45,
  oven:{temp:200, bake:[30,35], pre:0},
  ing:[['grao',480],['azeite',15],['paprica',1,'cc'],['cominho',.5,'cc'],['sal',1,'cc']],
  steps:[
    {t:'Seque bem', d:'Escorra e lave {grao}. Seque muito bem com um pano, tirando as peles que soltarem. Grão úmido não fica crocante.'},
    {t:'Tempere', d:'Misture com {azeite}, {paprica}, {cominho} e {sal} e espalhe numa assadeira sem sobrepor.'}],
  done:'Sacuda a assadeira na metade. Ficam crocantes de vez ao esfriar.',
  tips:['Coma no mesmo dia: guardado, amolece.']});

R({id:'hummus', cat:'leves', meals:['lanche'], name:'Hummus', desc:'Pasta de grão-de-bico com tahine. Com palitos de legumes.', serves:6, time:15,
  ing:[['grao',240],['tahine',30],['limoes',1],['alho',1],['sal',1,'cc'],['agua',40,null,'gelada'],['azeite',30],['paprica',.5,'cc','?para servir']],
  steps:[
    {t:'Bata o grão', d:'Bata {grao} com {alho}, o suco de {limoes} e {sal} no processador até virar uma farofa.'},
    {t:'Deixe cremoso', d:'Junte {tahine} e {agua} e bata até ficar liso e claro.', timer:180},
    {t:'Sirva', d:'Espalhe num prato, faça um sulco com a colher, regue com {azeite} e polvilhe {paprica}.'}],
  tips:['Tirar a pelinha do grão deixa mais liso.','Com palitos de cenoura e pepino, é lanche com pouco carboidrato.']});

/* Básicos */
/* Café */
R({id:'panqueca-banana', cat:'cafe', meals:['cafe','lanche'], name:'Panqueca de banana e aveia', desc:'Três ingredientes, sem açúcar e sem farinha.', serves:1, time:10,
  ing:[['banana',100,null,'bem madura'],['ovos',2],['aveia',30],['canela',.5,'cc'],['manteiga',5,null,'para untar']],
  steps:[
    {t:'Misture', d:'Amasse {banana} com um garfo e misture {ovos}, {aveia} e {canela}.'},
    {t:'Doure', d:'Unte uma frigideira com {manteiga}, aqueça em fogo baixo e faça 3 panquecas. Vire quando aparecerem bolhas.', timer:240}],
  tips:['Sirva com iogurte natural e fruta para mais proteína.']});

R({id:'overnight-oats', cat:'cafe', meals:['cafe','lanche'], name:'Aveia de geladeira', desc:'Monte à noite, coma de manhã.', serves:1, time:5,
  ing:[['aveia',40],['iogurte',170],['leite',60],['chia',10],['mel',10,null,'?'],['banana',50,null,'?em rodelas']],
  steps:[
    {t:'Monte no pote', d:'Num pote com tampa, misture {aveia}, {iogurte}, {leite} e {chia}.'},
    {t:'Geladeira', d:'Tampe e deixe na geladeira por pelo menos 4 horas, ou a noite toda.'},
    {t:'Sirva', d:'Cubra com {banana} e {mel}.'}],
  tips:['Faça 3 potes de uma vez: duram 3 dias na geladeira.']});

/* Sobremesa */
R({id:'sagu-uva', cat:'doces', meals:['lanche','almoco'], name:'Sagu de suco de uva', desc:'O sagu gaúcho com suco de uva integral, sem álcool.', serves:6, time:40,
  ing:[['suco_uva',1000],['agua',500],['cravo',4],['canela',.5,'cc'],['sagu',150],['acucar',60,null,'?a gosto']],
  steps:[
    {t:'Ferva', d:'Ferva {suco_uva} com {agua}, {cravo} e {canela}.'},
    {t:'Cozinhe o sagu', d:'Junte {sagu} e cozinhe em fogo baixo, mexendo de vez em quando, até as bolinhas ficarem transparentes.', timer:1500},
    {t:'Adoce e esfrie', d:'Prove e adoce com {acucar}, se precisar. Esfrie e leve à geladeira.'}],
  tips:['A versão tradicional leva vinho tinto. O suco integral da Serra já é doce: muitas vezes dispensa o açúcar.','Sirva com creme de baunilha ou iogurte natural.']});

R({id:'polenta-ragu', cat:'frango', meals:['almoco','janta'], name:'Polenta mole com ragu de frango', desc:'Clássico da colônia italiana, para dia frio.', serves:5, time:70,
  ing:[['azeite',15],['frango_coxa',800],['sal',1.5,'cc'],['cebola',1,null,'picada'],['alho',3,null,'picados'],['passata',340],['agua',300],['louro',1],['agua',1200,null,'para a polenta','agua2'],['sal',1,'cc',null,'sal2'],['fuba',250],['manteiga',20],['parmesao',30]],
  steps:[
    {t:'Doure o frango', d:'Tempere {frango_coxa} com {sal} e doure em {azeite}, dos dois lados.', timer:600},
    {t:'Molho', d:'Junte {cebola} e {alho}, refogue, e junte {passata}, {agua} e {louro}. Cozinhe tampado em fogo baixo.', timer:2400},
    {t:'Polenta', d:'Ferva {agua2} com {sal2}. Junte {fuba} em chuva, mexendo com um fouet para não empelotar. Cozinhe em fogo baixo, mexendo sempre.', timer:1800},
    {t:'Finalize', d:'Misture {manteiga} e {parmesao} na polenta. Sirva com o frango e o molho por cima.'}],
  tips:['Sobrou polenta? Espalhe numa forma, deixe firmar e doure em fatias na frigideira ou no forno.']});

/* ---------- Leva 3: pratos completos, cafés e lanches ---------- */

/* Café da manhã */
R({id:'ovos-turcos', cat:'ovos', meals:['cafe','lanche'], name:'Ovos turcos com iogurte', desc:'Ovos pochê sobre iogurte com alho e manteiga de páprica.', serves:2, time:20,
  ing:[['iogurte',250,null,'integral, em temperatura ambiente'],['alho',1,null,'ralado'],['sal',.5,'cc'],['vinagre',15],['ovos',4,null,'bem frescos'],['manteiga',30],['paprica',1,'cc'],['calabresa_seca',.25,null,'?'],['cheiro',1,null,'?ou endro'],['pao_fermentacao',2,null,'?tostado, para servir']],
  steps:[
    {t:'Iogurte temperado', d:'Misture {iogurte}, {alho} e {sal}. Espalhe em dois pratos fundos.'},
    {t:'Água para o pochê', d:'Ferva água numa panela com {vinagre} e abaixe para fervura bem leve, só com bolhinhas no fundo.'},
    {t:'Pochê', d:'Quebre cada um de {ovos} numa xícara e deslize na água. Cozinhe até a clara firmar e a gema continuar mole. Tire com escumadeira.', timer:180},
    {t:'Manteiga de páprica', d:'Derreta {manteiga} até espumar, desligue e junte {paprica} e {calabresa_seca}.'},
    {t:'Monte', d:'Coloque os ovos sobre o iogurte, regue com a manteiga e finalize com {cheiro}. Sirva com {pao_fermentacao}.'}],
  tips:['Ovo fresco é o segredo do pochê: a clara fica firme e não espalha.']});

R({id:'panqueca-ricota', cat:'cafe', meals:['cafe','lanche'], name:'Panqueca de ricota e aveia', desc:'Fofinha, com frutas vermelhas e mel.', serves:2, time:20,
  ing:[['ricota',200],['ovos',2],['aveia',60],['fermento',4],['canela',.5,'cc'],['manteiga',10,null,'para untar'],['frutas_vermelhas',150],['mel',20]],
  steps:[
    {t:'Massa', d:'Amasse {ricota} com um garfo e misture {ovos}, {aveia}, {fermento} e {canela}. Deixe descansar 5 minutos.', timer:300},
    {t:'Doure', d:'Unte uma frigideira com {manteiga} em fogo baixo e faça panquecas pequenas, com 2 colheres de massa cada. Vire quando firmarem por baixo.', timer:240},
    {t:'Calda', d:'Aqueça {frutas_vermelhas} numa panelinha até soltarem o suco. Sirva sobre as panquecas com {mel}.', timer:180}],
  tips:['Ricota fresca de padaria ou laticínio dá textura bem melhor que a de pote.']});

R({id:'tosta-abacate', cat:'ovos', meals:['cafe','lanche'], name:'Tosta de abacate com ovo', desc:'Pão de fermentação natural, abacate temperado e ovo mole.', serves:2, time:15,
  ing:[['pao_fermentacao',2,null,'fatias grossas'],['abacate',200,null,'maduro'],['limoes',.5],['sal',.5,'cc'],['pimenta',.25,'cc'],['ovos',2],['azeite',10],['calabresa_seca',.25,null,'?'],['tomate',1,null,'?em cubinhos']],
  steps:[
    {t:'Ovos', d:'Cozinhe {ovos} em água fervente para gema mole, passe para água fria e descasque.', timer:390},
    {t:'Abacate', d:'Amasse {abacate} com o suco de {limoes}, {sal} e {pimenta}, deixando pedaços.'},
    {t:'Monte', d:'Toste {pao_fermentacao}, espalhe o abacate, cubra com {tomate} e o ovo cortado ao meio. Finalize com {azeite} e {calabresa_seca}.'}],
  tips:['Abacate brasileiro é grande e mais aguado: escolha um firme, que ceda só um pouco ao apertar.']});

R({id:'granola', cat:'cafe', meals:['cafe','lanche'], name:'Granola caseira com castanhas', desc:'Crocante, pouco doce. Rende um pote para a semana.', serves:10, time:40,
  oven:{temp:160, bake:[25,30], pre:0},
  ing:[['aveia',300,null,'em flocos grandes'],['castanha',100,null,'picadas'],['nozes',60,null,'picadas'],['coco',40,null,'em lascas ou ralado'],['canela',1,'cc'],['sal',1,'pitada'],['mel',90],['oleo',40,null,'de coco ou outro neutro']],
  steps:[
    {t:'Secos', d:'Misture {aveia}, {castanha}, {nozes}, {coco}, {canela} e {sal}.'},
    {t:'Úmidos', d:'Aqueça {mel} com {oleo} só até ficar fluido e despeje sobre os secos, mexendo até tudo brilhar por igual.'},
    {t:'Espalhe', d:'Espalhe numa assadeira grande com papel-manteiga, apertando com a espátula para formar placas.'}],
  done:'Mexa na metade. Está pronta quando estiver dourada; fica crocante ao esfriar.',
  after:[{t:'Esfrie e guarde', d:'Deixe esfriar na assadeira sem mexer, quebre em pedaços e guarde em pote fechado.'}],
  tips:['Sirva com iogurte natural e fruta. Dura 3 semanas em pote fechado.']});

R({id:'wrap-ovo', cat:'ovos', meals:['cafe','lanche','janta'], name:'Wrap de ovo com espinafre', desc:'O ovo vira a massa. Recheio de queijo e espinafre.', serves:1, time:10,
  ing:[['ovos',2],['sal',1,'pitada'],['manteiga',5],['espinafre',40,null,'folhas'],['minas',40,null,'em fatias'],['tomate',.5,null,'?em fatias']],
  steps:[
    {t:'Bata', d:'Bata {ovos} com {sal}.'},
    {t:'Faça o disco', d:'Derreta {manteiga} numa frigideira grande em fogo médio-baixo, despeje os ovos e gire para formar um disco fino. Tampe até firmar.', timer:120},
    {t:'Recheie e enrole', d:'Cubra com {espinafre}, {minas} e {tomate}. Tampe mais 1 minuto para o queijo amolecer, enrole e corte ao meio.', timer:60}]});

R({id:'mingau-proteico', cat:'cafe', meals:['cafe'], name:'Mingau de aveia com pasta de amendoim', desc:'Cremoso, com banana caramelizada.', serves:1, time:10,
  ing:[['leite',250],['aveia',45],['sal',1,'pitada'],['pasta_amendoim',20,null,'integral'],['banana',100],['canela',.25,'cc'],['manteiga',5]],
  steps:[
    {t:'Cozinhe', d:'Leve {leite}, {aveia} e {sal} ao fogo médio, mexendo, até engrossar.', timer:240},
    {t:'Banana', d:'Corte {banana} em rodelas e doure em {manteiga} numa frigideira com {canela}.', timer:180},
    {t:'Sirva', d:'Sirva o mingau com {pasta_amendoim} por cima e a banana.'}],
  tips:['Prefira pasta de amendoim só de amendoim, sem açúcar.']});

/* Pratos completos */
R({id:'frango-batata-doce', cat:'frango', meals:['almoco','janta'], name:'Frango com batata-doce e brócolis', desc:'Prato completo numa assadeira só.', serves:4, time:50,
  oven:{temp:210, bake:[25,30], pre:0},
  ing:[['batata_doce',600,null,'em cubos de 2 cm'],['cebola',1,null,'roxa, em pétalas'],['azeite',45],['sal',2,'cc'],['paprica',1,'cc'],['alho',3,null,'amassados'],['frango_peito',600,null,'em cubos grandes'],['limoes',1],['brocolis',400,null,'em floretes']],
  steps:[
    {t:'Tempere o frango', d:'Tempere {frango_peito} com {alho}, o suco de {limoes}, metade de {sal} e {paprica}.'},
    {t:'Batata na frente', d:'Numa assadeira grande, misture {batata_doce} e {cebola} com metade de {azeite} e o resto do sal. Leve ao forno 15 minutos antes do resto.', timer:900},
    {t:'Frango e brócolis', d:'Junte o frango e {brocolis} misturados com o resto do azeite, tudo em uma camada só.'}],
  done:'Está pronto quando o frango dourar e as pontas do brócolis tostarem.',
  tips:['Assadeira cheia demais cozinha no vapor. Se precisar, use duas.']});

R({id:'bowl-salmao', cat:'peixe', meals:['almoco','janta'], name:'Bowl de salmão grelhado', desc:'Arroz, salmão, pepino, abacate e molho de shoyu com gengibre.', serves:2, time:35,
  ing:[['arroz',150,null,'japonês ou agulhinha'],['salmao',300,null,'em postas'],['sal',.5,'cc'],['oleo',10],['pepino',150,null,'em fatias finas'],['abacate',150,null,'em fatias'],['cenoura',100,null,'ralada'],['shoyu',30],['mel',10],['gengibre',1,null,'ralado'],['limoes',.5],['gergelim',10]],
  steps:[
    {t:'Arroz', d:'Cozinhe {arroz} como de costume e deixe amornar.', timer:1080},
    {t:'Molho', d:'Misture {shoyu}, {mel}, {gengibre} e o suco de {limoes}.'},
    {t:'Grelhe o salmão', d:'Seque {salmao}, tempere com {sal} e grelhe em {oleo}, com a pele para baixo, até a pele ficar crocante. Vire e doure 1 minuto.', timer:300},
    {t:'Monte', d:'Em tigelas, arrume o arroz, o salmão em lascas, {pepino}, {abacate} e {cenoura}. Regue com o molho e polvilhe {gergelim}.'}]});

R({id:'picadinho-abobora', cat:'carne', meals:['almoco','janta'], name:'Picadinho de alcatra com abóbora', desc:'Carne macia em cubos com abóbora cabotiá, numa panela só.', serves:4, time:45,
  ing:[['carne_tiras',600,null,'alcatra em cubos'],['sal',2,'cc'],['pimenta',.5,'cc'],['azeite',20],['cebola',1,null,'picada'],['alho',3,null,'picados'],['tomate',2,null,'picados'],['agua',300,null,'quente'],['abobora',500,null,'em cubos de 3 cm'],['cheiro',3,null,'picado']],
  steps:[
    {t:'Sele a carne', d:'Seque {carne_tiras} e tempere com metade de {sal} e {pimenta}. Doure em {azeite} bem quente, em levas, sem amontoar.', timer:480},
    {t:'Refogue', d:'Na mesma panela, refogue {cebola} e {alho}. Junte {tomate} e raspe o fundo.', timer:240},
    {t:'Cozinhe', d:'Volte a carne, junte {agua} e cozinhe tampado em fogo baixo.', timer:900},
    {t:'Abóbora', d:'Junte {abobora} e o resto do sal e cozinhe até a abóbora ficar macia sem desmanchar. Finalize com {cheiro}.', timer:720}],
  tips:['Acompanha bem uma salada verde. Se quiser arroz, já está completo.']});

R({id:'kafta', cat:'carne', meals:['almoco','janta'], name:'Kafta com salada e coalhada', desc:'Espetinhos de carne temperada, salada de pepino e molho de iogurte.', serves:4, time:40,
  oven:{temp:220, bake:[15,18], pre:0},
  ing:[['carne_moida',600,null,'patinho'],['cebola',1,null,'ralada e espremida'],['cheiro',4,null,'salsinha bem picada'],['hortela',2,null,'picada'],['cominho',1,'cc'],['canela',.25,'cc'],['sal',2,'cc'],['pimenta',.5,'cc'],['pepino',300,null,'em cubos'],['tomate',2,null,'em cubos'],['limoes',1],['azeite',30],['iogurte',250],['alho',1,null,'ralado','alho2']],
  steps:[
    {t:'Massa da kafta', d:'Misture {carne_moida}, {cebola}, {cheiro}, {hortela}, {cominho}, {canela}, metade de {sal} e {pimenta}. Sove 2 minutos até dar liga.'},
    {t:'Modele', d:'Faça 8 rolinhos alongados, com as mãos molhadas, e arrume numa assadeira untada.'},
    {t:'Salada e molho', d:'Misture {pepino}, {tomate}, o suco de {limoes}, {azeite} e o resto do sal. À parte, misture {iogurte} com {alho2}.'}],
  done:'Vire na metade. Está pronta quando dourar por fora e ficar suculenta por dentro.',
  tips:['Pão sírio quente fecha o prato, se quiser.','Espremer a cebola evita que a kafta solte água e desmanche.']});

R({id:'frango-cuscuz-marroquino', cat:'frango', meals:['almoco','janta'], name:'Frango ao limão com cuscuz marroquino', desc:'Grão-de-bico, ervas e frango dourado. Pronto em 30 minutos.', serves:4, time:30,
  ing:[['frango_peito',600,null,'em filés'],['limoes',2],['alho',2,null,'amassados'],['cominho',1,'cc'],['sal',2,'cc'],['azeite',40],['cuscuz_marroquino',200],['agua',250,null,'fervente'],['grao',240],['tomate',2,null,'em cubos'],['cheiro',3,null,'picado'],['hortela',2,null,'picada']],
  steps:[
    {t:'Tempere', d:'Tempere {frango_peito} com o suco de um dos {limoes}, {alho}, {cominho} e metade de {sal}.', timer:600},
    {t:'Cuscuz', d:'Numa tigela, junte {cuscuz_marroquino}, metade de {azeite} e o resto do sal. Despeje {agua} fervente, tampe e espere. Solte com um garfo.', timer:300},
    {t:'Grelhe o frango', d:'Doure o frango numa frigideira com um fio do azeite, dos dois lados, e fatie.', timer:480},
    {t:'Monte', d:'Misture ao cuscuz {grao}, {tomate}, {cheiro}, {hortela}, o suco do outro limão e o resto do azeite. Sirva com o frango por cima.'}]});

R({id:'moqueca', cat:'peixe', meals:['almoco','janta'], name:'Moqueca de peixe e camarão', desc:'Com leite de coco, dendê e coentro.', serves:5, time:50,
  ing:[['peixe',700,null,'postas firmes, como robalo ou cação'],['camarao',300],['limoes',1],['sal',2,'cc'],['alho',3,null,'amassados'],['azeite',30],['cebola',2,null,'em rodelas'],['pimentao',2,null,'vermelho e amarelo, em rodelas'],['tomate',3,null,'em rodelas'],['lcoco',200],['dende',30],['coentro',4,null,'picado']],
  steps:[
    {t:'Tempere', d:'Tempere {peixe} e {camarao} com o suco de {limoes}, {alho} e {sal}.', timer:900},
    {t:'Camadas', d:'Numa panela larga, regue {azeite} e faça camadas: metade de {cebola}, {pimentao} e {tomate}, o peixe, e o resto dos legumes por cima.'},
    {t:'Cozinhe', d:'Junte {lcoco}, tampe e cozinhe em fogo médio, sem mexer, sacudindo a panela.', timer:900},
    {t:'Camarão e dendê', d:'Junte o camarão e {dende} e cozinhe só até o camarão ficar rosado. Finalize com {coentro}.', timer:240}],
  tips:['Sirva com arroz branco e pirão feito com uma concha do caldo e farinha de mandioca.','Quem não gosta de coentro pode usar cheiro-verde.']});

R({id:'risoto-cogumelos', cat:'massas', meals:['almoco','janta'], name:'Risoto de cogumelos com frango', desc:'Cremoso, com cogumelos dourados e parmesão.', serves:4, time:45,
  ing:[['frango_peito',400,null,'em cubos pequenos'],['cogumelo',300,null,'fatiados'],['sal',2,'cc'],['azeite',30],['manteiga',40],['cebola',1,null,'bem picada'],['arboreo',300],['vinho_branco',100],['agua',1200,null,'caldo de legumes ou de frango, quente'],['parmesao',60],['cheiro',2,null,'?picado']],
  steps:[
    {t:'Doure frango e cogumelos', d:'Doure {frango_peito} em metade de {azeite}, tempere com um pouco de {sal} e reserve. Na mesma panela, doure {cogumelo} em fogo alto, sem mexer muito, e reserve junto.', timer:600},
    {t:'Toste o arroz', d:'Derreta metade de {manteiga} com o resto do azeite, refogue {cebola} e junte {arboreo}. Mexa até os grãos ficarem translúcidos nas bordas. Junte {vinho_branco} e deixe evaporar.', timer:180},
    {t:'Caldo aos poucos', d:'Junte {agua} quente uma concha por vez, mexendo sempre e só pondo mais quando secar. Junte o resto do sal na metade.', timer:1080},
    {t:'Finalize', d:'Volte o frango e os cogumelos. Desligue, junte o resto da manteiga e {parmesao} e mexa com força. Finalize com {cheiro} e sirva na hora.'}],
  tips:['O risoto fica pronto al dente e meio "mole", escorrendo devagar no prato. Ele firma em minutos.']});

R({id:'curry-grao', cat:'leves', meals:['almoco','janta'], name:'Curry de grão-de-bico e espinafre', desc:'Vegetariano, com leite de coco. Bom com arroz.', serves:4, time:30,
  ing:[['azeite',20],['cebola',1,null,'picada'],['alho',3,null,'picados'],['gengibre',2,null,'ralado'],['curry',2,'cc'],['cominho',1,'cc'],['tomate',3,null,'picados'],['grao',480],['lcoco',200],['sal',1.5,'cc'],['espinafre',150],['limoes',.5],['iogurte',120,null,'?para servir']],
  steps:[
    {t:'Base', d:'Refogue {cebola} em {azeite} até dourar. Junte {alho}, {gengibre}, {curry} e {cominho} e mexa 1 minuto.', timer:420},
    {t:'Tomate', d:'Junte {tomate} e cozinhe até desmanchar.', timer:300},
    {t:'Grão e coco', d:'Junte {grao}, {lcoco} e {sal} e cozinhe até encorpar, amassando alguns grãos.', timer:600},
    {t:'Finalize', d:'Junte {espinafre} até murchar e o suco de {limoes}. Sirva com {iogurte}.'}],
  tips:['Com ovo cozido ou frango desfiado por cima, fica bem mais proteico.']});

R({id:'tacos-carne', cat:'carne', meals:['almoco','janta'], name:'Tacos de carne com guacamole', desc:'Carne moída temperada, repolho crocante e guacamole.', serves:4, time:35,
  ing:[['azeite',15],['cebola',1,null,'picada'],['alho',2,null,'picados'],['carne_moida',500],['cominho',1,'cc'],['paprica',2,'cc'],['oregano',1,'cc'],['sal',2,'cc'],['tomate',1,null,'picado'],['abacate',300],['limoes',2],['coentro',3,null,'picado'],['repolho',200,null,'roxo, bem fino'],['tortilla',8]],
  steps:[
    {t:'Carne', d:'Refogue {cebola} e {alho} em {azeite}, junte {carne_moida} e doure. Tempere com {cominho}, {paprica}, {oregano}, metade de {sal} e {tomate}. Cozinhe até secar.', timer:720},
    {t:'Guacamole', d:'Amasse {abacate} com o suco de um dos {limoes}, metade de {coentro} e um pouco do sal.'},
    {t:'Repolho', d:'Tempere {repolho} com o suco do outro limão e o resto do sal.'},
    {t:'Monte', d:'Aqueça {tortilla} numa frigideira seca e recheie com carne, repolho e guacamole. Finalize com o resto do coentro.'}]});

R({id:'bife-chimichurri', cat:'carne', meals:['almoco','janta'], name:'Bife com chimichurri e batatas rústicas', desc:'Bife alto, batatas no forno e chimichurri fresco.', serves:4, time:55,
  oven:{temp:220, bake:[35,40], pre:0},
  ing:[['batata',800,null,'com casca, em gomos'],['azeite',30],['alecrim',1,null,'picado'],['sal',2.5,'cc'],['bife',800,null,'4 bifes de 2 cm'],['pimenta',.5,'cc'],['oleo',10],['cheiro',4,null,'picado'],['oregano',1,'cc'],['alho',2,null,'bem picados'],['vinagre',20],['azeite',60,null,'para o chimichurri','azeite2'],['calabresa_seca',.25]],
  steps:[
    {t:'Batatas', d:'Misture {batata} com {azeite}, {alecrim} e um pouco de {sal} e espalhe numa assadeira, sem sobrepor.'},
    {t:'Chimichurri', d:'Misture {cheiro}, {oregano}, {alho}, {vinagre}, {azeite2}, {calabresa_seca} e uma pitada de sal. Deixe descansar enquanto o resto fica pronto.'},
    {t:'Tire a carne da geladeira', d:'Deixe {bife} 20 minutos fora da geladeira antes de grelhar. Seque bem.', timer:1200}],
  done:'Faltando 10 minutos para as batatas, aqueça {oleo} numa frigideira até quase fumegar. Tempere os bifes com o resto do sal e {pimenta} e grelhe 3 minutos de cada lado para ao ponto. Descanse 5 minutos e sirva com chimichurri e batatas.',
  tips:['Alcatra ou contrafilé alto, de boa procedência, fazem toda a diferença aqui.']});

R({id:'caesar-frango', cat:'leves', meals:['almoco','janta'], name:'Salada Caesar com frango', desc:'Alface americana, frango grelhado, croutons e molho de parmesão.', serves:2, time:30,
  ing:[['frango_peito',350,null,'em filés'],['sal',1,'cc'],['pimenta',.25,'cc'],['azeite',15],['pao_fermentacao',2,null,'em cubos'],['alface',12,null,'americana ou romana'],['iogurte',100],['maionese',30],['parmesao',40,null,'ralado na hora'],['mostarda',1],['limoes',.5],['alho',1,null,'ralado']],
  steps:[
    {t:'Croutons', d:'Doure {pao_fermentacao} numa frigideira com metade de {azeite}, mexendo, até ficar crocante.', timer:300},
    {t:'Frango', d:'Tempere {frango_peito} com {sal} e {pimenta} e grelhe no resto do azeite até dourar. Descanse e fatie.', timer:480},
    {t:'Molho', d:'Misture {iogurte}, {maionese}, metade de {parmesao}, {mostarda}, o suco de {limoes} e {alho}.'},
    {t:'Monte', d:'Rasgue {alface}, misture com o molho e cubra com o frango, os croutons e o resto do parmesão.'}]});

R({id:'yakisoba', cat:'massas', meals:['almoco','janta'], name:'Yakisoba de frango e legumes', desc:'Na frigideira grande, legumes ainda crocantes.', serves:4, time:35,
  ing:[['macarrao_yakisoba',300],['frango_peito',500,null,'em tiras'],['oleo',30],['alho',3,null,'picados'],['gengibre',1,null,'ralado'],['cenoura',150,null,'em palitos'],['brocolis',250,null,'em floretes pequenos'],['repolho',250,null,'em tiras'],['cogumelo',150,null,'?fatiados'],['shoyu',60],['mel',15],['amido',10],['agua',150]],
  steps:[
    {t:'Massa', d:'Cozinhe {macarrao_yakisoba} pelo tempo do pacote, escorra e passe um fio de óleo.', timer:180},
    {t:'Molho', d:'Misture {shoyu}, {mel}, {amido} e {agua}.'},
    {t:'Frango', d:'Aqueça metade de {oleo} em fogo alto e doure {frango_peito}. Reserve.', timer:300},
    {t:'Legumes', d:'No resto do óleo, refogue {alho} e {gengibre}, junte {cenoura} e {brocolis}, depois {repolho} e {cogumelo}. Mexa só até ficarem brilhantes e ainda crocantes.', timer:240},
    {t:'Junte tudo', d:'Volte o frango, junte o molho e deixe engrossar. Misture a massa e sirva.', timer:120}]});

R({id:'entrevero', cat:'carne', meals:['almoco','janta'], name:'Entrevero de pinhão', desc:'Clássico da Serra no inverno: pinhão com carnes e legumes na panela.', serves:5, time:60,
  ing:[['pinhao',500,null,'cozido e descascado'],['carne_tiras',400,null,'alcatra em cubos'],['frango_peito',300,null,'em cubos'],['sal',2.5,'cc'],['pimenta',.5,'cc'],['azeite',30],['cebola',2,null,'em pétalas'],['alho',4,null,'picados'],['pimentao',2,null,'em tiras'],['tomate',3,null,'em gomos'],['cheiro',4,null,'picado']],
  steps:[
    {t:'Pinhão', d:'Corte {pinhao} ao meio no comprimento.'},
    {t:'Carnes', d:'Tempere {carne_tiras} e {frango_peito} com metade de {sal} e {pimenta}. Doure em {azeite} bem quente, em levas, e reserve.', timer:600},
    {t:'Legumes', d:'Na mesma panela, refogue {cebola} e {alho}, junte {pimentao} e cozinhe até murchar.', timer:300},
    {t:'Junte', d:'Volte as carnes, junte o pinhão, {tomate} e o resto do sal. Cozinhe tampado em fogo baixo, mexendo de vez em quando, até o tomate amolecer. Finalize com {cheiro}.', timer:900}],
  tips:['A safra do pinhão vai de abril a julho. Cozinhe na pressão por 40 minutos e descasque ainda morno.','A versão tradicional leva linguiça e bacon. Aqui fica só com alcatra e frango.']});

R({id:'massa-frango-brocolis', cat:'massas', meals:['almoco','janta'], name:'Penne integral com frango e brócolis', desc:'Uma panela só, com parmesão e limão.', serves:4, time:30,
  ing:[['macarrao_integral',300],['brocolis',300,null,'em floretes'],['frango_peito',500,null,'em cubos'],['sal',2,'cc'],['azeite',40],['alho',4,null,'em lâminas'],['calabresa_seca',.25,null,'?'],['limoes',.5,null,'raspas e suco'],['parmesao',60]],
  steps:[
    {t:'Massa e brócolis', d:'Cozinhe {macarrao_integral} em água com sal. Nos últimos 3 minutos, junte {brocolis}. Escorra e guarde uma xícara da água.', timer:600},
    {t:'Frango', d:'Tempere {frango_peito} com {sal} e doure em metade de {azeite}.', timer:420},
    {t:'Alho', d:'Abaixe o fogo, junte o resto do azeite, {alho} e {calabresa_seca} e deixe perfumar sem queimar.', timer:60},
    {t:'Junte', d:'Junte a massa, o brócolis, as raspas e o suco de {limoes}, {parmesao} e um pouco da água do cozimento, mexendo até ficar cremoso.'}]});

R({id:'bibimbap', cat:'carne', meals:['almoco','janta'], name:'Bowl coreano de carne', desc:'Arroz, carne temperada, legumes salteados e ovo frito.', serves:4, time:40,
  ing:[['arroz',300],['carne_moida',500,null,'patinho'],['shoyu',45],['mel',15],['alho',3,null,'ralados'],['gengibre',1,null,'ralado'],['oleo',30],['cenoura',200,null,'em palitos'],['espinafre',200],['pepino',200,null,'em fatias finas'],['vinagre',20],['ovos',4],['gergelim',10],['calabresa_seca',.5,null,'?']],
  steps:[
    {t:'Arroz', d:'Cozinhe {arroz} como de costume.', timer:1080},
    {t:'Pepino', d:'Tempere {pepino} com {vinagre} e uma pitada de sal.'},
    {t:'Carne', d:'Doure {carne_moida} em metade de {oleo} em fogo alto. Junte {alho}, {gengibre}, {shoyu} e {mel} e cozinhe até caramelizar.', timer:600},
    {t:'Legumes', d:'Salteie {cenoura} até ficar macia mas firme, e depois {espinafre} só até murchar.', timer:240},
    {t:'Ovos e montagem', d:'Frite {ovos} no resto do óleo com a gema mole. Monte as tigelas com arroz, carne, legumes e pepino, e o ovo por cima. Finalize com {gergelim} e {calabresa_seca}.', timer:180}]});

/* Lanches */
R({id:'wrap-frango-homus', cat:'lanches', meals:['lanche','almoco','janta'], name:'Wrap de frango com homus', desc:'Frango grelhado, homus, folhas e pepino.', serves:2, time:20,
  ing:[['frango_peito',250,null,'em filés finos'],['sal',.5,'cc'],['paprica',.5,'cc'],['azeite',10],['tortilla',2,null,'grandes'],['grao',120],['tahine',15],['limoes',.5],['alface',4],['pepino',100,null,'em tiras']],
  steps:[
    {t:'Frango', d:'Tempere {frango_peito} com {sal} e {paprica} e grelhe em {azeite}. Fatie em tiras.', timer:420},
    {t:'Homus rápido', d:'Amasse {grao} com {tahine}, o suco de {limoes} e uma pitada de sal até virar pasta.'},
    {t:'Enrole', d:'Aqueça {tortilla}, espalhe o homus e recheie com {alface}, {pepino} e o frango. Enrole bem apertado e corte ao meio.'}]});

R({id:'torrada-ricota', cat:'lanches', meals:['lanche','cafe'], name:'Torrada de ricota, mel e nozes', desc:'Cinco minutos, doce e salgado.', serves:2, time:5,
  ing:[['pao_fermentacao',2],['ricota',120],['sal',1,'pitada'],['mel',15],['nozes',20,null,'picadas'],['pimenta',1,'pitada']],
  steps:[
    {t:'Toste', d:'Toste {pao_fermentacao}.'},
    {t:'Monte', d:'Amasse {ricota} com {sal}, espalhe nas torradas e finalize com {mel}, {nozes} e {pimenta}.'}],
  tips:['Com figo ou pera em fatias fica ainda melhor.']});

R({id:'sanduiche-pesto', cat:'lanches', meals:['lanche','almoco'], name:'Sanduíche de frango com pesto', desc:'Pesto caseiro, tomate e queijo no pão de fermentação natural.', serves:2, time:20,
  ing:[['manjericao',30,null,'folhas'],['castanha',25],['parmesao',25],['alho',1],['azeite',50],['sal',.5,'cc'],['frango_peito',250,null,'grelhado ou desfiado'],['pao_fermentacao',4],['tomate',1,null,'em fatias'],['queijo',60,null,'?em fatias']],
  steps:[
    {t:'Pesto', d:'Bata {manjericao}, {castanha}, {parmesao}, {alho}, {azeite} e {sal} até formar uma pasta.'},
    {t:'Frango', d:'Fatie ou desfie {frango_peito} e misture com 2 colheres do pesto.'},
    {t:'Monte', d:'Toste {pao_fermentacao}, passe pesto, recheie com o frango, {tomate} e {queijo}.'}],
  tips:['Sobra pesto: dura 5 dias na geladeira coberto com azeite, e vai bem em massa.']});

R({id:'ovos-shoyu', cat:'ovos', meals:['lanche','cafe'], name:'Ovos marinados no shoyu', desc:'Gema cremosa, clara com sabor. Lanche proteico pronto na geladeira.', serves:6, time:20,
  ing:[['ovos',6],['shoyu',100],['agua',100],['mel',15],['alho',1,null,'amassado'],['gengibre',1,null,'em fatias']],
  steps:[
    {t:'Cozinhe', d:'Coloque {ovos} em água fervente, direto da geladeira, e cozinhe para gema cremosa.', timer:420},
    {t:'Gelo', d:'Passe para água com gelo e descasque com cuidado.', timer:300},
    {t:'Marinada', d:'Misture {shoyu}, {agua}, {mel}, {alho} e {gengibre}. Coloque os ovos num pote, cubra com a marinada e leve à geladeira por pelo menos 4 horas.'}],
  tips:['Duram 4 dias. Vão bem no bowl coreano, em saladas ou sozinhos.']});

R({id:'bruschetta', cat:'lanches', meals:['lanche'], name:'Bruschetta de tomate e manjericão', desc:'Pão tostado, tomate maduro e azeite bom.', serves:4, time:15,
  ing:[['tomate',4,null,'bem maduros, em cubinhos'],['manjericao',10,null,'folhas rasgadas'],['azeite',40],['sal',1,'cc'],['pimenta',.25,'cc'],['pao_fermentacao',4],['alho',1,null,'cortado ao meio']],
  steps:[
    {t:'Tomate', d:'Misture {tomate}, {manjericao}, metade de {azeite}, {sal} e {pimenta}. Deixe 10 minutos para soltar o suco.', timer:600},
    {t:'Pão', d:'Toste {pao_fermentacao}, esfregue {alho} na superfície ainda quente e regue com o resto do azeite.'},
    {t:'Monte', d:'Cubra com o tomate na hora de servir, para o pão não amolecer.'}],
  tips:['Com ricota ou burrata por baixo do tomate, vira refeição leve.']});

R({id:'muffin-espinafre', cat:'ovos', meals:['lanche','cafe'], name:'Muffin de espinafre e queijo', desc:'Salgado, de ovo, para levar na bolsa.', serves:6, time:35,
  oven:{temp:180, bake:[20,22], pre:0},
  ing:[['ovos',6],['iogurte',100],['sal',1,'cc'],['pimenta',.25,'cc'],['espinafre',100,null,'picado'],['tomate',1,null,'em cubinhos'],['minas',100,null,'em cubinhos'],['parmesao',20],['aveia',30]],
  steps:[
    {t:'Bata', d:'Bata {ovos} com {iogurte}, {sal}, {pimenta} e {aveia}.'},
    {t:'Misture', d:'Junte {espinafre}, {tomate} e {minas}.'},
    {t:'Forminhas', d:'Distribua em 12 forminhas de muffin untadas ou de silicone, até 3/4, e polvilhe {parmesao}.'}],
  done:'Estão prontos quando crescerem, firmarem no centro e dourarem.',
  tips:['Duram 4 dias na geladeira. Aqueça 20 segundos no micro-ondas.']});

R({id:'ovos-recheados', cat:'ovos', meals:['lanche'], name:'Ovos recheados com páprica', desc:'Gema cremosa com mostarda e iogurte. Lanche proteico de geladeira.', serves:4, time:25,
  ing:[['ovos',6],['iogurte',40,null,'integral'],['maionese',20],['mostarda',1],['sal',.5,'cc'],['pimenta',.25,'cc'],['paprica',.5,'cc'],['cheiro',1,null,'?ou cebolinha picada']],
  steps:[
    {t:'Cozinhe', d:'Coloque {ovos} em água fervente, direto da geladeira, e cozinhe até a gema firmar.', timer:600},
    {t:'Gelo', d:'Passe para água com gelo, descasque e corte ao meio no comprimento.', timer:300},
    {t:'Recheio', d:'Tire as gemas e amasse com {iogurte}, {maionese}, {mostarda}, {sal} e {pimenta} até ficar liso.'},
    {t:'Monte', d:'Recheie as claras com uma colher ou um saco de confeitar. Polvilhe {paprica} e {cheiro}.'}],
  tips:['Duram 2 dias na geladeira, cobertos.','Cozinhe os ovos de uma vez para a semana e recheie só o que for comer.']});

R({id:'tortilla-espanhola', cat:'ovos', meals:['lanche','almoco','janta'], name:'Tortilha espanhola de batata', desc:'Batata cozida no azeite, ovos e cebola. Boa morna ou fria.', serves:4, time:50,
  ing:[['batata',600,null,'em fatias finas'],['cebola',1,null,'em fatias finas'],['azeite',150,null,'para fritar; o que sobra volta para a cozinha'],['sal',1.5,'cc'],['ovos',6]],
  steps:[
    {t:'Batata no azeite', d:'Aqueça {azeite} numa frigideira antiaderente de 24 cm em fogo médio-baixo. Junte {batata}, {cebola} e metade de {sal} e cozinhe sem dourar, mexendo de vez em quando, até a batata ficar macia.', timer:1200},
    {t:'Escorra', d:'Escorra numa peneira sobre uma tigela, guardando o azeite.'},
    {t:'Ovos', d:'Bata {ovos} com o resto do sal, junte a batata ainda quente e deixe descansar.', timer:300},
    {t:'Doure', d:'Volte 1 colher de sopa do azeite à frigideira em fogo médio. Despeje a mistura e cozinhe, soltando as bordas com a espátula, até firmar embaixo.', timer:300},
    {t:'Vire', d:'Cubra com um prato, vire de uma vez e deslize de volta para a frigideira. Cozinhe o outro lado.', timer:180}],
  tips:['Dura 3 dias na geladeira. Corte em fatias ou cubos para levar.','O azeite que sobra fica com gosto de cebola: use em refogados.']});

R({id:'sanduiche-ovo', cat:'ovos', meals:['lanche','cafe'], name:'Sanduíche de salada de ovo', desc:'Ovo picado com iogurte, mostarda e ervas no pão de fermentação.', serves:2, time:20,
  ing:[['ovos',4],['iogurte',40,null,'integral'],['maionese',20],['mostarda',1],['cheiro',1,null,'picado'],['sal',.5,'cc'],['pimenta',.25,'cc'],['pao_fermentacao',4],['alface',4]],
  steps:[
    {t:'Cozinhe', d:'Coloque {ovos} em água fervente e cozinhe até a gema firmar.', timer:600},
    {t:'Gelo', d:'Passe para água com gelo e descasque.', timer:300},
    {t:'Salada de ovo', d:'Pique os ovos grosseiramente e misture {iogurte}, {maionese}, {mostarda}, {cheiro}, {sal} e {pimenta}.'},
    {t:'Monte', d:'Toste {pao_fermentacao}, cubra metade das fatias com {alface} e a salada de ovo, e feche com as outras.'}],
  tips:['A salada de ovo dura 2 dias na geladeira. Monte o sanduíche na hora para o pão não amolecer.']});

R({id:'ovo-no-pao', cat:'ovos', meals:['cafe','lanche'], name:'Ovo no pão com queijo', desc:'O ovo frita dentro de um buraco no pão, que fica crocante na manteiga.', serves:1, time:10,
  ing:[['pao_fermentacao',2,null,'fatias grossas'],['manteiga',10],['ovos',2],['sal',1,'pitada'],['pimenta',1,'pitada'],['queijo',30,null,'ralado']],
  steps:[
    {t:'Abra o buraco', d:'Com a boca de um copo, corte um círculo no centro de cada fatia de {pao_fermentacao}.'},
    {t:'Doure o pão', d:'Derreta {manteiga} numa frigideira em fogo médio. Doure um lado das fatias e dos círculos e vire.', timer:120},
    {t:'Ovo', d:'Quebre um de {ovos} em cada buraco e tempere com {sal} e {pimenta}. Tampe e cozinhe até a clara firmar.', timer:180},
    {t:'Queijo', d:'Espalhe {queijo} sobre o pão, sem cobrir a gema, e tampe até derreter.', timer:60},
    {t:'Sirva', d:'Sirva com os círculos tostados ao lado, para molhar na gema.'}],
  tips:['Fogo médio, não alto: o pão doura no mesmo tempo em que a clara cozinha.']});

R({id:'ovos-nuvem', cat:'ovos', meals:['cafe','lanche'], name:'Ovos nuvem com parmesão', desc:'Clara em neve assada com queijo e a gema mole no meio.', serves:2, time:20,
  oven:{temp:230, bake:[5,6], pre:0},
  ing:[['ovos',4,null,'em temperatura ambiente'],['sal',1,'pitada'],['parmesao',30],['cheiro',1,null,'?ou cebolinha picada'],['pimenta',.25,'cc'],['pao_fermentacao',2,null,'?tostado, para servir']],
  steps:[
    {t:'Separe', d:'Separe as claras de {ovos} numa tigela limpa e seca. Deixe cada gema numa xícara.'},
    {t:'Bata', d:'Bata as claras com {sal} até formar picos firmes.'},
    {t:'Incorpore', d:'Junte {parmesao} e {cheiro} com uma espátula, sem bater.'},
    {t:'Montinhos', d:'Faça 4 montinhos numa assadeira com papel-manteiga e afunde o centro de cada um com uma colher.'}],
  done:'Estão prontos quando as pontas dourarem.',
  after:[
    {t:'Gemas', d:'Coloque uma gema em cada buraco e volte ao forno só até a gema aquecer, ainda mole.', timer:180},
    {t:'Sirva', d:'Tempere com {pimenta} e sirva na hora, com {pao_fermentacao}.'}],
  tips:['Qualquer gota de gema ou gordura na tigela impede a clara de crescer.']});

R({id:'abacate-ovo-forno', cat:'ovos', meals:['cafe','lanche'], name:'Abacate assado com ovo', desc:'Metades de abacate com ovo no lugar do caroço. Sem pão, pouco carbo.', serves:2, time:25,
  oven:{temp:200, bake:[15,18], pre:0},
  ing:[['abacate',500,null,'firme, quase maduro'],['sal',.5,'cc'],['ovos',2],['pimenta',.25,'cc'],['parmesao',15],['calabresa_seca',.25,null,'?'],['coentro',1,null,'?ou cheiro-verde']],
  steps:[
    {t:'Abacate', d:'Corte {abacate} ao meio e tire o caroço. Alargue a cavidade com uma colher até caber um ovo e tempere com {sal}.'},
    {t:'Apoie', d:'Acomode as metades numa forma pequena, apoiadas em bolinhas de papel-alumínio para não tombarem.'},
    {t:'Ovo', d:'Quebre um de {ovos} em cada metade, tempere com {pimenta} e polvilhe {parmesao}.'}],
  done:'Está pronto quando a clara firmar e a gema ainda tremer.',
  after:[{t:'Finalize', d:'Finalize com {calabresa_seca} e {coentro}.'}],
  tips:['O abacate que sai da cavidade vai bem amassado com limão e sal, por cima.']});

R({id:'ovos-rancheiros', cat:'ovos', meals:['cafe','lanche','janta'], name:'Ovos rancheiros na tortilha', desc:'Ovos cozidos em molho de tomate picante, com feta, abacate e coentro.', serves:2, time:25,
  ing:[['azeite',15],['cebola',.5,null,'picada'],['alho',1,null,'picado'],['tomate',3,null,'bem maduros, picados'],['cominho',.5,'cc'],['calabresa_seca',.25,null,'?ou pimenta dedo-de-moça'],['sal',1,'cc'],['ovos',4],['tortilla',2],['feta',40,null,'?ou queijo meia cura esfarelado'],['abacate',150,null,'?em fatias'],['coentro',1],['limoes',.5]],
  steps:[
    {t:'Molho', d:'Refogue {cebola} e {alho} em {azeite}. Junte {tomate}, {cominho}, {calabresa_seca} e metade de {sal} e cozinhe até encorpar.', timer:600},
    {t:'Ovos', d:'Abra 4 covas no molho e quebre {ovos} nelas. Tempere com o resto do sal, tampe e cozinhe até a clara firmar.', timer:300},
    {t:'Tortilhas', d:'Aqueça {tortilla} numa frigideira seca até pintar dos dois lados.'},
    {t:'Monte', d:'Ponha molho e dois ovos sobre cada tortilha e finalize com {feta}, {abacate}, {coentro} e gotas de {limoes}.'}],
  tips:['Com feijão-preto cozido por baixo do molho, vira jantar completo.']});

R({id:'cuscuz-ovo-coalho', cat:'ovos', meals:['cafe','lanche','janta'], name:'Cuscuz com ovo e queijo coalho', desc:'Cuscuz de flocão no vapor, coalho tostado e ovo de gema mole.', serves:2, time:25,
  ing:[['flocao',120],['sal',1,'cc'],['agua',100,null,'aos poucos'],['queijo_coalho',100,null,'em fatias'],['manteiga',15],['ovos',4],['cheiro',1,null,'?']],
  steps:[
    {t:'Hidrate', d:'Misture {flocao} e {sal} e vá juntando {agua} até ficar úmido como areia molhada. Descanse.', timer:600},
    {t:'Vapor', d:'Coloque na cuscuzeira sem apertar, tampe e cozinhe no vapor até soltar cheiro de milho cozido.', timer:600},
    {t:'Coalho', d:'Doure {queijo_coalho} numa frigideira seca, dos dois lados.', timer:300},
    {t:'Ovos', d:'Na mesma frigideira, derreta {manteiga} e frite {ovos} com a gema mole.', timer:180},
    {t:'Sirva', d:'Solte o cuscuz com um garfo e sirva com o coalho, os ovos e {cheiro}.'}],
  tips:['Sem cuscuzeira: cozinhe no micro-ondas numa tigela tampada, de 3 a 4 minutos.']});

R({id:'cookies-aveia', cat:'lanches', meals:['lanche','cafe'], name:'Cookies de aveia, banana e cacau', desc:'Sem açúcar e sem farinha branca.', serves:8, time:30,
  oven:{temp:180, bake:[14,16], pre:0},
  ing:[['banana',200,null,'2 bem maduras'],['pasta_amendoim',40],['aveia',150],['cacau',15],['canela',.5,'cc'],['sal',1,'pitada'],['meio',50,null,'70%, picado']],
  steps:[
    {t:'Massa', d:'Amasse {banana} e misture {pasta_amendoim}, {aveia}, {cacau}, {canela} e {sal}. Junte {meio}.'},
    {t:'Modele', d:'Faça 16 bolinhas, achate numa assadeira com papel-manteiga. Eles não espalham no forno.'}],
  done:'Estão prontos quando firmarem por fora. Endurecem um pouco ao esfriar.'});

R({id:'bolinho-atum', cat:'lanches', meals:['lanche','janta'], name:'Bolinho de atum assado', desc:'Atum, batata-doce e ervas. Crocante sem fritura.', serves:4, time:45,
  oven:{temp:200, bake:[20,25], pre:1},
  ing:[['batata_doce',300],['atum',240],['ovos',1],['cebola',.5,null,'ralada'],['cheiro',3,null,'picado'],['limoes',.5,null,'raspas'],['sal',1,'cc'],['pimenta',.25,'cc'],['farinha_rosca',40],['azeite',15]],
  steps:[
    {t:'Batata-doce', d:'Cozinhe {batata_doce} descascada em cubos até ficar macia. Escorra bem e amasse.', timer:900},
    {t:'Massa', d:'Misture o purê com {atum}, {ovos}, {cebola}, {cheiro}, as raspas de {limoes}, {sal} e {pimenta}.'},
    {t:'Modele e empane', d:'Faça 12 bolinhos achatados, passe em {farinha_rosca} e arrume numa assadeira untada. Pincele {azeite}.'}],
  done:'Vire na metade. Estão prontos quando dourarem dos dois lados.',
  tips:['Com o molho de iogurte da kafta, vira almoço leve.']});

/* ---------- Leva 4 ---------- */

/* Gaúchas */
R({id:'xis-frango', cat:'lanches', meals:['lanche','janta'], name:'Xis de frango caseiro', desc:'O xis gaúcho em casa: frango, ovo, queijo e salada, prensado na frigideira.', serves:2, time:30,
  ing:[['frango_peito',300,null,'em filés finos'],['sal',1,'cc'],['pimenta',.25,'cc'],['oleo',10],['ovos',2],['pao_hamb',2,null,'grandes, de xis'],['maionese',30],['queijo',80,null,'fatiado'],['milho',60],['alface',4],['tomate',1,null,'em rodelas']],
  steps:[
    {t:'Frango', d:'Tempere {frango_peito} com {sal} e {pimenta} e grelhe em metade de {oleo} até dourar. Desfie grosseiramente ou fatie.', timer:480},
    {t:'Ovos', d:'No resto do óleo, frite {ovos} com a gema estourada, achatando.', timer:180},
    {t:'Monte', d:'Abra {pao_hamb}, passe {maionese} nos dois lados e recheie com frango, ovo, {queijo}, {milho}, {alface} e {tomate}.'},
    {t:'Prense', d:'Leve à frigideira em fogo baixo e aperte com outra panela pesada por cima. Vire e prense o outro lado, até o pão ficar crocante e o queijo derreter.', timer:240}],
  tips:['O xis de verdade é grande e achatado: use o pão maior que encontrar e não economize na prensa.']});

R({id:'pacoca-pinhao', cat:'carne', meals:['almoco','janta'], name:'Paçoca de pinhão com carne', desc:'Pinhão moído com alcatra desfiada. Prato de inverno da Serra e dos Campos de Cima.', serves:5, time:60,
  ing:[['pinhao',600,null,'cozido e descascado'],['carne_panela',600,null,'acém ou músculo'],['agua',800],['sal',2.5,'cc'],['azeite',30],['cebola',2,null,'picadas'],['alho',4,null,'picados'],['pimentao',1,null,'picado'],['cheiro',4,null,'picado']],
  steps:[
    {t:'Carne na pressão', d:'Cozinhe {carne_panela} com {agua} e metade de {sal} na pressão até desmanchar. Conte depois que pegar pressão.', timer:2100},
    {t:'Desfie', d:'Desfie a carne e guarde um pouco do caldo.'},
    {t:'Moa o pinhão', d:'Pulse {pinhao} no processador até virar uma farofa grossa, sem virar pasta.'},
    {t:'Refogue', d:'Aqueça {azeite}, refogue {cebola}, {alho} e {pimentao} e junte a carne.', timer:300},
    {t:'Junte o pinhão', d:'Junte o pinhão e o resto do sal e mexa até soltar e dourar levemente, umedecendo com o caldo se secar. Finalize com {cheiro}.', timer:480}],
  tips:['Safra de abril a julho. Pinhão: 40 minutos na pressão com água e sal, descasque morno.','A tradicional leva carnes de porco e bacon; esta é só com carne de gado.']});

/* Pratos completos */
R({id:'frango-tikka', cat:'frango', meals:['almoco','janta'], name:'Frango tikka com salada de pepino', desc:'Marinado no iogurte com especiarias e assado em forno alto.', serves:4, time:50,
  oven:{temp:230, bake:[18,22], pre:1},
  ing:[['frango_coxa',900,null,'sobrecoxas sem pele e sem osso'],['iogurte',170],['alho',3,null,'ralados'],['gengibre',2,null,'ralado'],['curry',2,'cc'],['paprica',2,'cc'],['cominho',1,'cc'],['sal',2,'cc'],['limoes',1],['pepino',300,null,'em meias-luas'],['cebola',1,null,'roxa, em fatias finas'],['hortela',2,null,'picada'],['coentro',2,null,'?picado']],
  steps:[
    {t:'Marinada', d:'Misture {iogurte}, {alho}, {gengibre}, {curry}, {paprica}, {cominho}, metade de {sal} e o suco de metade de {limoes}. Envolva {frango_coxa} e deixe na geladeira.', timer:1800},
    {t:'Arrume', d:'Escorra o excesso da marinada e arrume o frango numa assadeira com papel-manteiga, sem sobrepor.'},
    {t:'Salada', d:'Misture {pepino}, {cebola}, {hortela}, o resto do limão e do sal. Deixe na geladeira até servir.'}],
  done:'Está pronto quando as bordas tostarem. Polvilhe {coentro} e sirva com a salada.',
  tips:['Sobrecoxa fica suculenta no forno alto; peito resseca.','Com arroz basmati ou pão sírio, se quiser carboidrato.']});

R({id:'berinjela-recheada', cat:'forno', meals:['almoco','janta'], name:'Berinjela recheada com carne e iogurte', desc:'Ao estilo turco: berinjela assada, carne com tomate e molho de iogurte com alho.', serves:4, time:60,
  oven:{temp:200, bake:[20,25], pre:0},
  ing:[['berinjela',1000,null,'4 médias'],['azeite',40],['sal',2,'cc'],['cebola',1,null,'picada'],['alho',3,null,'picados'],['carne_moida',400],['tomate',3,null,'picados'],['paprica',1,'cc'],['cominho',.5,'cc'],['cheiro',3,null,'picado'],['iogurte',170],['alho',1,null,'ralado','alho2']],
  steps:[
    {t:'Pré-asse a berinjela', d:'Corte {berinjela} ao meio no comprimento, risque a polpa em xadrez, pincele metade de {azeite} e uma pitada de {sal}. Asse com o corte para baixo até amaciar.', timer:1200},
    {t:'Recheio', d:'No resto do azeite, refogue {cebola} e {alho}, doure {carne_moida} e junte {tomate}, {paprica}, {cominho} e o resto do sal. Cozinhe até secar e junte {cheiro}.', timer:720},
    {t:'Recheie', d:'Vire as berinjelas, afunde a polpa com uma colher e recheie com a carne.'}],
  done:'Volte ao forno até o recheio dourar por cima.',
  after:[{t:'Molho', d:'Misture {iogurte} com {alho2} e sirva por cima.'}]});

R({id:'salmao-gergelim', cat:'peixe', meals:['almoco','janta'], name:'Salmão com crosta de gergelim', desc:'Selado na frigideira, com salada de pepino e repolho.', serves:2, time:25,
  ing:[['salmao',350,null,'2 postas sem pele'],['sal',.5,'cc'],['gergelim',30,null,'branco e preto'],['oleo',10],['pepino',200,null,'em fatias finas'],['repolho',150,null,'bem fino'],['shoyu',20],['vinagre',15,null,'de arroz ou maçã'],['mel',10],['gengibre',1,null,'ralado']],
  steps:[
    {t:'Molho e salada', d:'Misture {shoyu}, {vinagre}, {mel} e {gengibre}. Tempere {pepino} e {repolho} com metade do molho.'},
    {t:'Crosta', d:'Seque {salmao}, tempere com {sal} e pressione os lados de cima e de baixo em {gergelim}.'},
    {t:'Sele', d:'Aqueça {oleo} em fogo médio e doure o salmão 2 minutos de cada lado, para ficar rosado no centro.', timer:240},
    {t:'Sirva', d:'Fatie o salmão e sirva sobre a salada, com o resto do molho.'}],
  tips:['Fogo alto queima o gergelim antes de o peixe cozinhar: médio é o ponto.']});

R({id:'peixe-papelote', cat:'peixe', meals:['almoco','janta'], name:'Peixe em papelote com tomate-cereja', desc:'Cozido no próprio vapor, com abobrinha, azeite e ervas.', serves:4, time:35,
  oven:{temp:200, bake:[15,18], pre:0},
  ing:[['peixe',600,null,'4 filés de pescada ou tilápia'],['sal',1.5,'cc'],['pimenta',.25,'cc'],['abobrinha',300,null,'em lâminas finas'],['tomate_cereja',250,null,'ao meio'],['alho',2,null,'em lâminas'],['limoes',1,null,'em rodelas'],['azeite',40],['manjericao',10,null,'folhas']],
  steps:[
    {t:'Prepare o papel', d:'Corte 4 folhas grandes de papel-manteiga.'},
    {t:'Monte', d:'No centro de cada uma, faça uma cama de {abobrinha}, coloque um filé de {peixe} temperado com {sal} e {pimenta}, e cubra com {tomate_cereja}, {alho}, {limoes} e {manjericao}. Regue com {azeite}.'},
    {t:'Feche', d:'Dobre as bordas por cima, fechando bem para o vapor não escapar, e arrume numa assadeira.'}],
  done:'Abra um papelote para conferir: o peixe deve lascar com o garfo.',
  tips:['Sirva no próprio papel, aberto no prato.']});

R({id:'salada-lentilha', cat:'leves', meals:['almoco','janta'], name:'Salada morna de lentilha com frango', desc:'Lentilha al dente, frango, espinafre e vinagrete de mostarda.', serves:4, time:35,
  ing:[['lentilha',200],['agua',1000],['louro',1],['sal',2,'cc'],['frango_peito',500,null,'em filés'],['azeite',50],['espinafre',100],['tomate_cereja',200,null,'ao meio'],['cebola',.5,null,'roxa, picada'],['mostarda',1],['vinagre',20],['minas',100,null,'?ou feta, em cubos']],
  steps:[
    {t:'Lentilha', d:'Cozinhe {lentilha} em {agua} com {louro} e metade de {sal} até ficar macia e inteira. Escorra.', timer:1200},
    {t:'Frango', d:'Tempere {frango_peito} com um pouco de sal e grelhe num fio de {azeite}. Fatie.', timer:480},
    {t:'Vinagrete', d:'Misture o resto do azeite, {mostarda}, {vinagre} e o resto do sal.'},
    {t:'Monte', d:'Ainda morna, misture a lentilha com o vinagrete, {espinafre}, {tomate_cereja} e {cebola}. Cubra com o frango e {minas}.'}]});

R({id:'pimentao-recheado', cat:'forno', meals:['almoco','janta'], name:'Pimentão recheado com carne e arroz integral', desc:'Pimentões coloridos, recheio de carne e arroz, queijo por cima.', serves:4, time:60,
  oven:{temp:200, bake:[30,35], pre:2},
  ing:[['arroz_integral',100],['pimentao',4,null,'grandes, coloridos'],['azeite',20],['cebola',1,null,'picada'],['alho',2,null,'picados'],['carne_moida',400],['tomate',2,null,'picados'],['sal',2,'cc'],['oregano',1,'cc'],['queijo',100,null,'ralado']],
  steps:[
    {t:'Arroz', d:'Cozinhe {arroz_integral} até ficar quase macio.', timer:1500},
    {t:'Pimentões', d:'Corte a tampa de {pimentao} e tire as sementes. Pique as tampas.'},
    {t:'Recheio', d:'Refogue {cebola}, {alho} e as tampas picadas em {azeite}, doure {carne_moida} e junte {tomate}, {sal} e {oregano}. Misture o arroz.', timer:600},
    {t:'Recheie', d:'Recheie os pimentões, arrume em pé num refratário com um dedo de água e cubra com papel-alumínio.'}],
  done:'Tire o papel, cubra com {queijo} e volte por mais 10 minutos, até dourar.'});

R({id:'bobo-camarao', cat:'peixe', meals:['almoco','janta'], name:'Bobó de camarão', desc:'Creme de aipim com leite de coco, dendê e camarão.', serves:5, time:60,
  ing:[['aipim',600],['camarao',600],['limoes',1],['sal',2,'cc'],['azeite',30],['cebola',1,null,'picada'],['alho',3,null,'picados'],['pimentao',1,null,'picado'],['tomate',2,null,'picados'],['lcoco',200],['dende',30],['coentro',3,null,'picado']],
  steps:[
    {t:'Aipim', d:'Cozinhe {aipim} na pressão até ficar bem macio. Bata no liquidificador com {lcoco} e um pouco da água do cozimento até virar um creme.', timer:900},
    {t:'Camarão', d:'Tempere {camarao} com o suco de {limoes} e metade de {sal}.'},
    {t:'Refogue', d:'Aqueça {azeite}, refogue {cebola}, {alho}, {pimentao} e {tomate} até murchar.', timer:300},
    {t:'Junte', d:'Junte o creme de aipim e o resto do sal e cozinhe, mexendo. Junte o camarão e {dende} e cozinhe só até o camarão ficar rosado. Finalize com {coentro}.', timer:240}],
  tips:['Sirva com arroz branco. Para menos carboidrato, salada verde basta.']});

R({id:'frango-quiabo', cat:'frango', meals:['almoco','janta'], name:'Frango com quiabo e angu', desc:'O clássico mineiro, com o angu junto.', serves:5, time:70,
  ing:[['frango_coxa',1200,null,'coxas e sobrecoxas'],['limoes',1],['sal',2.5,'cc'],['alho',4,null,'amassados'],['oleo',20],['cebola',1,null,'picada'],['tomate',2,null,'picados'],['colorau',1,'cc'],['agua',500,null,'quente'],['quiabo',400,null,'em rodelas'],['fuba',200],['agua',1000,null,'para o angu','agua2'],['cheiro',3,null,'picado']],
  steps:[
    {t:'Tempere', d:'Tempere {frango_coxa} com o suco de {limoes}, {alho} e metade de {sal}.', timer:900},
    {t:'Doure', d:'Doure o frango em {oleo} em levas. Junte {cebola}, {tomate} e {colorau} e refogue.', timer:720},
    {t:'Cozinhe', d:'Junte {agua} e cozinhe tampado até o frango ficar macio.', timer:1500},
    {t:'Quiabo', d:'Doure {quiabo} numa frigideira seca, sem mexer muito, para não babar. Junte ao frango nos últimos 10 minutos.', timer:600},
    {t:'Angu', d:'Dissolva {fuba} em parte de {agua2} fria, junte ao resto fervente com o resto do sal e cozinhe mexendo até soltar da panela.', timer:1200},
    {t:'Sirva', d:'Finalize o frango com {cheiro} e sirva com o angu.'}],
  tips:['Quiabo bem seco e dourado antes de ir para a panela não fica babento.']});

R({id:'vaca-atolada', cat:'carne', meals:['almoco','janta'], name:'Vaca atolada com músculo', desc:'Carne desmanchando no caldo grosso de mandioca.', serves:6, time:80,
  ing:[['carne_panela',1000,null,'músculo em cubos'],['sal',2.5,'cc'],['pimenta',.5,'cc'],['oleo',20],['cebola',1,null,'picada'],['alho',4,null,'picados'],['tomate',3,null,'picados'],['louro',2],['agua',1000,null,'quente'],['aipim',800,null,'em pedaços'],['cheiro',4,null,'picado']],
  steps:[
    {t:'Sele a carne', d:'Tempere {carne_panela} com metade de {sal} e {pimenta} e doure em {oleo} na panela de pressão, em levas.', timer:600},
    {t:'Refogue', d:'Junte {cebola}, {alho} e {tomate} e raspe o fundo.', timer:240},
    {t:'Pressão', d:'Junte {louro} e {agua}, feche e cozinhe. Conte depois que pegar pressão.', timer:1800},
    {t:'Aipim', d:'Abra, junte {aipim} e o resto do sal e cozinhe sem pressão até a mandioca desmanchar nas bordas e engrossar o caldo. Finalize com {cheiro}.', timer:1200}],
  tips:['A tradicional é de costela; músculo dá o mesmo caldo gelatinoso com menos gordura.']});

R({id:'baiao-de-dois', cat:'carne', meals:['almoco','janta'], name:'Baião de dois', desc:'Arroz e feijão-de-corda com carne de sol e queijo coalho, numa panela.', serves:6, time:60,
  ing:[['feijao_corda',250],['agua',1500],['carne_sol',400,null,'dessalgada, em cubos'],['oleo',20],['cebola',1,null,'picada'],['alho',3,null,'picados'],['pimentao',1,null,'picado'],['arroz',250],['sal',1,'cc'],['queijo_coalho',200,null,'em cubos'],['coentro',3,null,'?ou cheiro-verde']],
  steps:[
    {t:'Feijão', d:'Cozinhe {feijao_corda} em {agua} até ficar macio e inteiro. Guarde o caldo.', timer:1500},
    {t:'Carne de sol', d:'Doure {carne_sol} em {oleo}. Junte {cebola}, {alho} e {pimentao} e refogue.', timer:600},
    {t:'Arroz', d:'Junte {arroz} e refogue 1 minuto. Junte o feijão com 500 ml do caldo e {sal}, tampe e cozinhe até o arroz ficar macio.', timer:1080},
    {t:'Queijo', d:'Doure {queijo_coalho} numa frigideira e misture ao baião na hora de servir, com {coentro}.'}],
  tips:['Carne de sol: deixe de molho na geladeira por 6 horas, trocando a água 2 vezes.']});

R({id:'hamburguer-prato', cat:'carne', meals:['almoco','janta'], name:'Hambúrguer de patinho no prato', desc:'Sem pão: com batata-doce assada e salada.', serves:4, time:45,
  oven:{temp:220, bake:[30,35], pre:0},
  ing:[['batata_doce',600,null,'em gomos'],['azeite',30],['sal',2,'cc'],['paprica',1,'cc'],['carne_moida',600,null,'patinho moído uma vez'],['pimenta',.5,'cc'],['queijo',100,null,'?fatiado'],['alface',8],['tomate',2,null,'em rodelas'],['cebola',.5,null,'roxa, em rodelas'],['mostarda',1]],
  steps:[
    {t:'Batata-doce', d:'Misture {batata_doce} com {azeite}, {paprica} e um pouco de {sal} e espalhe numa assadeira.'},
    {t:'Modele', d:'Divida {carne_moida} em 4 bolas e achate com 2 cm de altura, sem sovar. Faça uma leve depressão no centro.'},
    {t:'Salada', d:'Arrume {alface}, {tomate} e {cebola} nos pratos.'}],
  done:'Faltando 10 minutos, aqueça bem uma frigideira, tempere os hambúrgueres com o resto do sal e {pimenta} só na hora e grelhe 3 minutos de cada lado. Cubra com {queijo} no final. Sirva com a batata, a salada e {mostarda}.',
  tips:['Sal só na hora de grelhar: antes, ele deixa a carne firme como linguiça.']});

R({id:'tabule-quinoa', cat:'leves', meals:['almoco','janta'], name:'Tabule de quinoa com frango', desc:'Muita salsa e hortelã, limão e azeite. Vai bem na marmita.', serves:4, time:35,
  ing:[['quinoa',200,null,'lavada'],['agua',400],['sal',2,'cc'],['frango_peito',500],['azeite',60],['tomate',3,null,'em cubinhos'],['pepino',200,null,'em cubinhos'],['cebola',.5,null,'roxa, picada'],['cheiro',8,null,'salsinha bem picada'],['hortela',4,null,'picada'],['limoes',2]],
  steps:[
    {t:'Quinoa', d:'Cozinhe {quinoa} em {agua} com um pouco de {sal}, tampada, até a água secar. Solte com um garfo e espalhe para esfriar.', timer:900},
    {t:'Frango', d:'Tempere {frango_peito} com sal e grelhe num fio de {azeite}. Corte em cubos.', timer:600},
    {t:'Misture', d:'Junte a quinoa fria, {tomate}, {pepino}, {cebola}, {cheiro}, {hortela} e o frango. Tempere com o suco de {limoes}, o resto do azeite e do sal.'}],
  tips:['Lave a quinoa antes: tira o amargor da casca.']});

/* Café */
R({id:'shakshuka-verde', cat:'ovos', meals:['cafe','janta'], name:'Shakshuka verde', desc:'Ovos cozidos em abobrinha, espinafre e ervas, com queijo feta.', serves:2, time:25,
  ing:[['azeite',20],['cebola',.5,null,'picada'],['alho',2,null,'picados'],['abobrinha',250,null,'em cubinhos'],['espinafre',150],['cominho',.5,'cc'],['sal',1,'cc'],['ovos',4],['feta',60,null,'esfarelado'],['cheiro',2,null,'?ou endro'],['pao_fermentacao',2,null,'?para servir']],
  steps:[
    {t:'Refogue', d:'Numa frigideira com tampa, refogue {cebola}, {alho} e {abobrinha} em {azeite}.', timer:300},
    {t:'Verdes', d:'Junte {espinafre}, {cominho} e {sal} e cozinhe até murchar.', timer:120},
    {t:'Ovos', d:'Abra 4 covas e quebre {ovos} nelas. Tampe e cozinhe em fogo baixo até a clara firmar.', timer:300},
    {t:'Sirva', d:'Cubra com {feta} e {cheiro} e sirva na frigideira, com {pao_fermentacao}.'}]});

R({id:'omurice', cat:'ovos', meals:['almoco','janta'], name:'Omurice', desc:'Arroz de frango com ketchup, coberto por omelete macia e molho agridoce.', serves:2, time:30,
  ing:[['manteiga',15,null,'para o arroz'],['cebola',.5,null,'bem picada'],['frango_peito',200,null,'em cubinhos de 1 cm'],['cogumelo',100,null,'?em fatias'],['sal',.5,'cc'],['pimenta',.25,'cc'],
    ['ketchup',3,null,'para o arroz'],['shoyu',10,null,'para o arroz'],['sobra_arroz',350,null,'frio, de preferência do dia anterior'],
    ['ketchup',3,null,'para o molho','ketchup2'],['shoyu',15,null,'para o molho','shoyu2'],['mel',10],['vinagre',5],['agua',60],['manteiga',10,null,'para o molho','manteiga2'],
    ['ovos',4],['leite',30],['sal',1,'pitada',null,'sal2'],['manteiga',20,null,'para as omeletes','manteiga3'],['cheiro',1,null,'?picado, para finalizar']],
  steps:[
    {t:'Molho', d:'Numa panelinha, misture {ketchup2}, {shoyu2}, {mel}, {vinagre} e {agua}. Ferva em fogo baixo até engrossar um pouco e brilhar. Desligue e junte {manteiga2}.', timer:240},
    {t:'Refogue', d:'Numa frigideira grande, derreta {manteiga} em fogo médio. Refogue {cebola} até ficar transparente. Junte {frango_peito}, {sal} e {pimenta} e doure. Junte {cogumelo} e cozinhe até secar.', timer:360},
    {t:'Ketchup', d:'Abra um espaço no centro da frigideira e ponha {ketchup} e {shoyu}. Deixe ferver sozinho por 30 segundos, para perder a acidez, e só então misture ao frango.', timer:30},
    {t:'Arroz', d:'Junte {sobra_arroz}, soltando os grumos com a espátula. Misture em fogo alto até o arroz ficar todo alaranjado e solto.', timer:180},
    {t:'Molde', d:'Divida o arroz em duas porções. Aperte cada uma numa tigela pequena e desenforme no centro de cada prato, em formato oval.'},
    {t:'Ovos', d:'Bata {ovos} com {leite} e {sal2}, sem fazer espuma. Vão ser duas omeletes, uma por vez.'},
    {t:'Omelete', d:'Em frigideira antiaderente de 20 cm, derreta metade de {manteiga3} em fogo médio. Despeje metade dos ovos e mexa com a espátula em círculos largos por uns 20 segundos. Pare de mexer enquanto a superfície ainda estiver cremosa e deixe firmar só embaixo.', timer:60},
    {t:'Cubra', d:'Deslize a omelete sobre o arroz, com o lado cremoso para baixo, e ajeite as bordas com um pano ou papel-toalha para abraçar o arroz. Repita com o resto dos ovos e da manteiga.'},
    {t:'Finalize', d:'Regue com o molho e finalize com {cheiro}.'}],
  tips:['Arroz frio de véspera é o que não empapa. Feito na hora, espalhe num prato e deixe esfriar antes.','O molho original leva molho inglês: se tiver, troque o shoyu do molho pela mesma quantidade.','Omelete no ponto é amarela, sem dourar. Se a frigideira estiver quente demais, tire do fogo por alguns segundos.','Quer o ketchup puro por cima, à moda de casa japonesa? Pule o molho e faça um zigue-zague de ketchup.']});

R({id:'ovos-cocotte', cat:'ovos', meals:['cafe','lanche'], name:'Ovos em cocotte com espinafre', desc:'Em potinhos no forno: gema mole, creme e queijo.', serves:2, time:25,
  oven:{temp:190, bake:[12,14], pre:0},
  ing:[['manteiga',10],['espinafre',80],['sal',.5,'cc'],['creme',60],['ovos',4],['parmesao',20],['pimenta',.25,'cc']],
  steps:[
    {t:'Espinafre', d:'Murche {espinafre} em {manteiga} com {sal}. Divida entre 4 potinhos refratários untados.', timer:120},
    {t:'Monte', d:'Distribua {creme}, quebre um de {ovos} em cada potinho e polvilhe {parmesao} e {pimenta}.'},
    {t:'Banho-maria', d:'Arrume os potinhos numa assadeira e coloque água quente até a metade da altura deles.'}],
  done:'Está pronto quando a clara firmar e a gema ainda tremer.',
  tips:['Tire um minuto antes do ponto: o calor do pote termina de cozinhar.']});

R({id:'pudim-chia', cat:'cafe', meals:['cafe','lanche'], name:'Pudim de chia com manga', desc:'Chia no iogurte com manga madura por cima. Monte na véspera.', serves:2, time:10,
  ing:[['chia',40],['iogurte',250],['leite',100],['mel',15,null,'?'],['manga',250,null,'em cubos'],['castanha',20,null,'?picada']],
  steps:[
    {t:'Misture', d:'Misture {chia}, {iogurte}, {leite} e {mel}. Espere 5 minutos e mexa de novo, para não empelotar.', timer:300},
    {t:'Geladeira', d:'Divida em potes e leve à geladeira por pelo menos 4 horas.'},
    {t:'Sirva', d:'Cubra com {manga} e {castanha}.'}],
  tips:['Manga palmer ou tommy bem madura dispensa o mel.']});

R({id:'crepe-aveia', cat:'cafe', meals:['cafe','lanche','janta'], name:'Crepe de aveia com frango e ricota', desc:'Massa fina de aveia, recheio cremoso.', serves:2, time:25,
  ing:[['ovos',2],['leite',150],['aveia',60,null,'em flocos finos'],['sal',.5,'cc'],['manteiga',5,null,'para untar'],['frango_peito',200,null,'cozido e desfiado'],['ricota',100],['tomate',1,null,'em cubinhos'],['cheiro',2,null,'picado']],
  steps:[
    {t:'Massa', d:'Bata {ovos}, {leite}, {aveia} e {sal} no liquidificador até ficar liso. Deixe descansar.', timer:300},
    {t:'Recheio', d:'Misture {frango_peito}, {ricota}, {tomate}, {cheiro} e uma pitada de sal.'},
    {t:'Crepes', d:'Unte uma frigideira com {manteiga} em fogo médio, espalhe uma concha fina e vire quando soltar. Faça 4.', timer:300},
    {t:'Recheie', d:'Recheie, dobre em quatro e volte à frigideira 1 minuto para aquecer.'}]});

/* Lanches */
R({id:'ceviche', cat:'lanches', meals:['lanche','almoco'], name:'Ceviche de tilápia', desc:'Peixe bem fresco no limão, cebola roxa e coentro.', serves:3, time:30,
  ing:[['peixe',400,null,'filé de tilápia muito fresco'],['sal',1.5,'cc'],['limoes',5],['cebola',1,null,'roxa, em fatias finíssimas'],['calabresa_seca',.25,null,'?ou pimenta dedo-de-moça'],['coentro',3,null,'picado'],['milho',80,null,'?'],['batata_doce',200,null,'?cozida, em cubos']],
  steps:[
    {t:'Corte', d:'Corte {peixe} em cubos de 1,5 cm e mantenha na geladeira até a hora.'},
    {t:'Cebola', d:'Deixe {cebola} em água gelada para suavizar. Escorra.', timer:600},
    {t:'Tempere', d:'Misture o peixe com {sal} e o suco de {limoes}, que deve cobrir os cubos. Junte a cebola e {calabresa_seca}.'},
    {t:'Marine', d:'Espere até o peixe ficar branco por fora e ainda translúcido no centro.', timer:600},
    {t:'Sirva', d:'Junte {coentro} e sirva gelado, com {milho} e {batata_doce}.'}],
  tips:['Só faça com peixe de procedência e bem fresco, sem cheiro forte.']});

R({id:'falafel', cat:'lanches', meals:['lanche','almoco','janta'], name:'Falafel assado com tahine', desc:'Grão-de-bico demolhado, ervas e cominho. Crocante sem fritar.', serves:4, time:50,
  oven:{temp:210, bake:[20,25], pre:2},
  ing:[['grao_seco',250,null,'de molho por 12 horas'],['cebola',.5],['alho',3],['cheiro',6],['coentro',3,null,'?'],['cominho',2,'cc'],['sal',1.5,'cc'],['fermento',3],['azeite',40],['tahine',60],['limoes',1],['agua',60,null,'gelada']],
  steps:[
    {t:'Escorra', d:'Escorra bem {grao_seco} demolhado. Não cozinhe: o falafel precisa do grão cru.'},
    {t:'Processe', d:'Pulse no processador com {cebola}, {alho}, {cheiro}, {coentro}, {cominho} e {sal} até virar uma farofa úmida que se molda ao apertar. Misture {fermento}.'},
    {t:'Modele', d:'Faça 16 bolinhos achatados, arrume numa assadeira com papel-manteiga e pincele com {azeite}.'}],
  done:'Vire na metade. Estão prontos quando dourarem dos dois lados.',
  after:[{t:'Molho de tahine', d:'Misture {tahine}, o suco de {limoes}, {agua} e uma pitada de sal até ficar cremoso.'}],
  tips:['Grão em lata não serve: o falafel desmancha.','Com salada e pão sírio, vira refeição.']});

R({id:'quiche-alho-poro', cat:'lanches', meals:['lanche','almoco','janta'], name:'Quiche de alho-poró com massa de aveia', desc:'Massa integral de aveia, recheio de alho-poró e queijo.', serves:6, time:70,
  oven:{temp:180, bake:[30,35], pre:2},
  ing:[['aveia',160],['manteiga',60,null,'gelada'],['ovos',1,null,'para a massa','ovo_massa'],['sal',1,'cc'],['alho_poro',300,null,'em rodelas finas'],['azeite',15],['ovos',4],['creme',200],['leite',100],['minas',120,null,'ralado'],['noz',1,'pitada']],
  steps:[
    {t:'Massa', d:'Bata {aveia} no processador até virar farinha. Junte {manteiga} em cubos e metade de {sal} e pulse até farofa. Junte {ovo_massa} e pulse até formar bola.'},
    {t:'Forre', d:'Forre o fundo e a lateral de uma forma de 24 cm com fundo removível, furando com garfo. Leve à geladeira.', timer:900},
    {t:'Alho-poró', d:'Refogue {alho_poro} em {azeite} até murchar bem, sem dourar.', timer:480},
    {t:'Recheio', d:'Bata {ovos}, {creme}, {leite}, o resto do sal e {noz}. Espalhe o alho-poró e {minas} na massa e despeje o creme.'}],
  done:'Está pronta quando o centro estiver firme, tremendo só um pouco. Espere 15 minutos antes de desenformar.'});

R({id:'pastinha-ricota', cat:'lanches', meals:['lanche'], name:'Pastinha de ricota com ervas', desc:'Com palitos de cenoura, pepino e pimentão.', serves:4, time:15,
  ing:[['ricota',250],['iogurte',80],['azeite',20],['alho',1,null,'ralado'],['cheiro',3,null,'picado'],['hortela',1,null,'?picada'],['limoes',.5,null,'raspas e suco'],['sal',1,'cc'],['pimenta',.25,'cc'],['cenoura',200,null,'em palitos'],['pepino',200,null,'em palitos'],['pimentao',1,null,'em tiras']],
  steps:[
    {t:'Pastinha', d:'Amasse {ricota} com {iogurte} e {azeite} até ficar cremosa. Junte {alho}, {cheiro}, {hortela}, as raspas e o suco de {limoes}, {sal} e {pimenta}.'},
    {t:'Descanse', d:'Leve à geladeira para os sabores se juntarem.', timer:900},
    {t:'Sirva', d:'Sirva com {cenoura}, {pepino} e {pimentao}.'}],
  tips:['Dura 3 dias na geladeira. Vai bem também no pão de fermentação natural.']});

R({id:'pessego-assado', cat:'doces', meals:['lanche','cafe'], name:'Pêssego assado com iogurte e granola', desc:'Pêssego da estação, mel e canela, com iogurte frio.', serves:4, time:30,
  oven:{temp:200, bake:[18,22], pre:0},
  ing:[['pessego',600,null,'4 maduros, ao meio, sem caroço'],['mel',30],['canela',.5,'cc'],['manteiga',15],['iogurte',340],['castanha',30,null,'?ou granola caseira']],
  steps:[
    {t:'Monte', d:'Arrume {pessego} num refratário com o corte para cima. Regue {mel}, polvilhe {canela} e coloque um pedacinho de {manteiga} em cada metade.'}],
  done:'Estão prontos quando amolecerem e o mel caramelizar nas bordas.',
  after:[{t:'Sirva', d:'Sirva morno com {iogurte} gelado e {castanha}.'}],
  tips:['Safra do pêssego gaúcho: dezembro a janeiro.']});

/* ---------- Cuca (bolo, escala por forma) ---------- */
CAKES.push({ id:'cuca', name:'Cuca de banana', tone:'#C98F3E', toneInk:'#fff',
  desc:'Massa fofa, banana com canela e farofa crocante. Receita do Sul.',
  temp:180, bake:[40,45], key:'banana', tops:['nenhuma'],
  ing:[{...OVOS,q:3}, ACU(200), {id:'mant', n:'Manteiga derretida', q:60, u:'g', s:'de manteiga derretida', sp:15, p:'manteiga'}, LEITE(200), FAR(300), SAL, FERM(12),
    {id:'banana', n:'Banana nanica madura, em rodelas', q:500, u:'g', s:'de banana', each:{g:100,one:'banana nanica',many:'bananas nanicas'}},
    {id:'canela', n:'Canela em pó', q:1, u:'cc', s:'de canela'},
    {id:'ffar', n:'Farinha de trigo, para a farofa', q:150, u:'g', s:'de farinha', cup:120, p:'farinha'},
    {id:'facu', n:'Açúcar, para a farofa', q:120, u:'g', s:'de açúcar', cup:180, p:'acucar'},
    {id:'fman', n:'Manteiga gelada, para a farofa', q:90, u:'g', s:'de manteiga gelada', sp:15, p:'manteiga'}],
  steps:[
    {t:'Farofa', d:'Misture {ffar} e {facu}. Junte {fman} em cubos e esfarele com a ponta dos dedos até virar uma farofa grossa. Leve à geladeira.'},
    {t:'Bata a base', d:'Bata {ovos} com {acucar} até clarear. Junte {mant} e {leite}.', timer:180},
    {t:'Secos', d:'Junte {farinha} e {sal} e mexa só até incorporar. Misture {fermento}.'},
    {t:'Monte', d:'Despeje na forma, cubra com {banana}, polvilhe {canela} e espalhe a farofa por cima de tudo.'}],
  tips:['A farofa gelada é o que deixa a cobertura crocante.','Troque a banana por uva, goiabada ou doce de leite.']});
CAKES.push({ id:'cuca-pessego', name:'Cuca de pêssego', tone:'#E9945A', toneInk:'#fff',
  desc:'Pêssego da estação, massa fofa e farofa crocante. Para dezembro e janeiro.',
  temp:180, bake:[40,45], key:'pessego', tops:['nenhuma'],
  ing:[{...OVOS,q:3}, ACU(180), {id:'mant', n:'Manteiga derretida', q:60, u:'g', s:'de manteiga derretida', sp:15, p:'manteiga'}, LEITE(200), FAR(300), SAL, FERM(12),
    {id:'pessego', n:'Pêssego maduro, em fatias', q:500, u:'g', s:'de pêssego', each:{g:150,one:'pêssego',many:'pêssegos'}, p:'pessego'},
    {id:'canela', n:'Canela em pó', q:.5, u:'cc', s:'de canela'},
    {id:'ffar', n:'Farinha de trigo, para a farofa', q:150, u:'g', s:'de farinha', cup:120, p:'farinha'},
    {id:'facu', n:'Açúcar, para a farofa', q:110, u:'g', s:'de açúcar', cup:180, p:'acucar'},
    {id:'fman', n:'Manteiga gelada, para a farofa', q:90, u:'g', s:'de manteiga gelada', sp:15, p:'manteiga'}],
  steps:[
    {t:'Farofa', d:'Misture {ffar} e {facu}. Junte {fman} em cubos e esfarele com a ponta dos dedos até virar uma farofa grossa. Leve à geladeira.'},
    {t:'Bata a base', d:'Bata {ovos} com {acucar} até clarear. Junte {mant} e {leite}.', timer:180},
    {t:'Secos', d:'Junte {farinha} e {sal} e mexa só até incorporar. Misture {fermento}.'},
    {t:'Monte', d:'Despeje na forma, cubra com {pessego} em fileiras, polvilhe {canela} e espalhe a farofa por cima de tudo.'}],
  tips:['Pêssego firme-maduro segura a forma no forno. Muito mole vira purê.','Fora da safra, use pêssego em calda bem escorrido e diminua o açúcar da massa.']});
CAKES.forEach(c=>Object.assign(c, {cat:'bolos', scale:'forma', meals:['cafe','lanche']}));

