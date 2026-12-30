#!/bin/bash
# Abre o app compilado no simulador, confere a ponte com o iPhone e tira capturas. Roda no GitHub Actions.
set -euo pipefail
APP=ios/App/build/Build/Products/Debug-iphonesimulator/App.app
ID=$(plutil -extract CFBundleIdentifier raw "$APP/Info.plist")
mkdir -p capturas
SIM=${SIMULADOR:-$(xcrun simctl list devices available -j | python3 -c "
import json, re, sys
d = json.load(sys.stdin)['devices']
v = lambda k: [int(x) for x in re.findall(r'\d+', k)]
todos = [(v(k)[:2], k, x) for k in d if re.search(r'iOS-\d+-\d+$', k) for x in d[k] if 'iPhone' in x['name']]
k, x = max(todos, key=lambda t: ('Pro Max' in t[2]['name'], t[0], v(t[2]['name'])))[1:]
print(x['udid']); print(k, x['name'], file=sys.stderr)")}
xcrun simctl bootstatus "$SIM" -b >/dev/null
xcrun simctl spawn "$SIM" defaults write -g AppleLanguages -array pt-BR
xcrun simctl spawn "$SIM" defaults write -g AppleLocale pt_BR
xcrun simctl shutdown "$SIM"; xcrun simctl bootstatus "$SIM" -b >/dev/null
xcrun simctl status_bar "$SIM" override --time 9:41 --batteryState discharging --batteryLevel 100 --wifiBars 3 --cellularMode active --cellularBars 4 || true
xcrun simctl install "$SIM" "$APP"

# nome da captura, JavaScript a rodar no app
abrir(){
  xcrun simctl terminate "$SIM" "$ID" 2>/dev/null || true
  SIMCTL_CHILD_TESTE_JS="$2" xcrun simctl launch --stderr="$PWD/capturas/$1.log" "$SIM" "$ID" >/dev/null
  for _ in $(seq 60); do
    grep -aq TESTE "capturas/$1.log" 2>/dev/null && break
    grep -aq 'Terminating app\|Fatal error' "capturas/$1.log" 2>/dev/null && break
    sleep 1
  done; sleep 2
  xcrun simctl io "$SIM" screenshot "capturas/$1.png" 2>/dev/null
  grep -a 'TESTE' "capturas/$1.log" || { echo "TESTE $1: sem resultado"; grep -av '^$' "capturas/$1.log" | cut -c1-400 | head -30
    R=$(ls -t ~/Library/Logs/DiagnosticReports/App*.ips 2>/dev/null | head -1); [ -z "$R" ] || python3 testes/queda.py "$R"; }
}

# Capturas da página da loja, em tamanho real: só estas, com dados de exemplo.
if [ -n "${LOJA:-}" ]; then
  D="$(cat testes/loja.js)"; P="await new Promise(r=>setTimeout(r, 1200));"
  vai(){ abrir "loja-$1" "$D location.hash = '#/$2'; route(); $P ${3:-} return document.title"; }
  vai 1-hoje ''; vai 2-receitas receitas; vai 3-receita r/moqueca; vai 5-compras compras; vai 6-calendario calendario; vai 7-secao receitas/massas
  vai 4-preparo r/cenoura "const c = REC('cenoura'); openCook(c, 0); const i = COOK.steps.findIndex(s=>s.bake && s.timer); const s = COOK.steps[i]; DB.timers['cenoura:' + i] = {end:Date.now() + 1454e3, start:Date.now(), total:s.timer, label:s.t, cake:'cenoura', idx:i, bake:true}; openCook(c, i); await new Promise(r=>setTimeout(r, 800));"
  xcrun simctl shutdown "$SIM"
  ! grep -aq 'TESTE erro' capturas/*.log
  exit
fi

# Revisão de design: as telas e folhas de verdade, no claro e no escuro, e os testes de navegação.
if [ -n "${TELAS:-}" ]; then
  D="$(cat testes/loja.js)"; P="await new Promise(r=>setTimeout(r, 1500));"
  SO=$(sed -n 's/.*\[telas:\([^]]*\)\].*/\1/p' <<<"$TELAS" | head -1)   # [telas:f0] fotografa só as que começam assim
  ve(){ [[ -z "$SO" || $1 =~ ^($SO) ]] || return 0; abrir "$1" "$D location.hash = '#/$2'; route(); await new Promise(r=>setTimeout(r, 700)); ${3:-} $P return 'ok'"; }
  CK="S(REC('cenoura')).cookAt = 3; S(REC('cenoura')).cookTs = Date.now();"
  ve t01-hoje ''; ve t02-busca receitas "document.querySelector('[data-busca]').click(); document.activeElement.blur();"; ve t03-receita r/cenoura; ve t04-rolada r/cenoura "scrollTo(0, 560);"
  ve t05-continuar receitas "$CK refresh();"; ve t06-ajustes ajustes; ve t07-preparo r/cenoura "startCook(REC('cenoura'));"; ve t08-nova nova; ve t09-mes calendario "CAL.view = 'month'; refresh();"
  ve f01-adicionar calendario "openAddSheet(todayIso());"; ve f02-planejar r/moqueca "openPlanSheet(REC('moqueca'));"; ve f03-forma r/cenoura "openPanSheet(REC('cenoura'));"; ve f04-comprar compras "openBuySheet();"
  ve f05-fim r/cenoura "openCook(REC('cenoura'), 9); openFinish();"; ve f06-ingredientes r/cenoura "openCook(REC('cenoura'), 2); openIngSheet();"; ve f07-incerto compras "openIncerto('alho');"
  ve f08-foto r/cenoura "viewPhoto(document.querySelector('.rh-art img').src);"
  # Topo em vários pontos da rolagem, carrossel, aviso e tema
  ve s01-receitas-20 receitas "scrollTo(0, 20);"; ve s02-receitas-40 receitas "scrollTo(0, 40);"; ve s03-receitas-300 receitas "scrollTo(0, 300);"
  ve s04-ajustes-40 ajustes "scrollTo(0, 40);"; ve s05-ajustes-90 ajustes "scrollTo(0, 90);"; ve s06-moqueca-255 r/moqueca "scrollTo(0, 255);"; ve s07-moqueca-310 r/moqueca "scrollTo(0, 310);"; ve s08-moqueca-420 r/moqueca "scrollTo(0, 420);"
  ve s09-secao receitas/massas; ve s10-secao-110 receitas/massas "scrollTo(0, 110);"; ve s11-secao-300 receitas/massas "scrollTo(0, 300);"; ve s12-hoje-360 '' "scrollTo(0, 360);"; ve s13-hoje-460 '' "scrollTo(0, 460);"
  ve s14-ideias '' "DB.plan = []; refresh(); await new Promise(r=>setTimeout(r, 300)); document.querySelector('.hj-car').scrollTo({left:innerWidth, behavior:'smooth'});"
  ve s15-aviso compras "document.querySelector('.bl[role=checkbox], .tile-i').click(); await new Promise(r=>setTimeout(r, 300)); toast('Detergente saiu da lista', {label:'Desfazer', fn(){}});"
  ve s16-aviso-continuar compras "$CK refresh(); await new Promise(r=>setTimeout(r, 900)); toast('Alho: acabou, está na lista', {label:'Desfazer', fn(){}});"; ve s17-aviso-curto r/moqueca "toast('Receita salva', null, 6000);"
  ve s18-tema ajustes "DB.prefs.tema = 'escuro'; aplicaTema(); refresh(); await new Promise(r=>setTimeout(r, 2500)); DB.prefs.tema = 'sistema'; if(!matchMedia('(prefers-color-scheme:dark)').matches) throw 'o tema não mudou';"
  ve s19-tema-volta ajustes "aplicaTema(); scrollTo(0, 0);"
  ve s20-botoes ajustes "scrollTo(0, 700);"; ve s21-notas r/moqueca "document.querySelectorAll('.seg button')[2].click(); scrollTo(0, 400);"
  xcrun simctl ui "$SIM" appearance dark
  ve e09-aviso compras "toast('Detergente saiu da lista', {label:'Desfazer', fn(){}});"; ve e10-rolada receitas "scrollTo(0, 300);"
  ve e01-hoje ''; ve e02-busca receitas "document.querySelector('[data-busca]').click();"; ve e03-receita r/moqueca "scrollTo(0, 250);"; ve e04-continuar compras "$CK refresh();"; ve e05-ajustes ajustes; ve e06-planejar r/moqueca "openPlanSheet(REC('moqueca'));"; ve e07-adicionar calendario "openAddSheet(todayIso());"; ve e08-preparo r/cenoura "startCook(REC('cenoura'));"
  xcrun simctl ui "$SIM" appearance light
  xcrun simctl terminate "$SIM" "$ID" 2>/dev/null || true
  TELA=ok
  # [toques:5|6] junto de [telas:…] roda só esses testes de toque
  T=$(sed -n 's/.*\[toques:\([0-9|]*\)\].*/\1/p' <<<"$TELAS" | head -1); SO_T=()
  for n in ${T//|/ }; do SO_T+=("-only-testing:Tela/NavegacaoTests/$(grep -oE "func test$n[A-Za-z]*" testes/tela/NavegacaoTests.swift | cut -c6-)"); done
  [ -n "$SO" ] && [ -z "$T" ] || TEST_RUNNER_CAPTURAS="$PWD/capturas" xcodebuild test-without-building -project ios/App/App.xcodeproj -scheme App -destination "id=$SIM" \
    -derivedDataPath ios/App/build "${SO_T[@]:--only-testing:Tela/NavegacaoTests}" > capturas/tela.log 2>&1 || TELA=falhou
  grep -aE "Test Case|error:" capturas/tela.log 2>/dev/null | cut -c1-300 || true
  xcrun simctl shutdown "$SIM"
  ! grep -aq 'TESTE erro' capturas/*.log && [ "$TELA" = ok ]
  exit
fi

abrir ponte "$(cat testes/ponte.js)"
# Apaga a cópia de trabalho, como o iPhone faz quando falta espaço: os dados têm de voltar do arquivo.
abrir recupera-1 "DB.extras.push({id:'zz', n:'Item de teste', done:false}); save(); await new Promise(r=>setTimeout(r, 900)); localStorage.clear(); return 'apagado'"
abrir recupera-2 "const ok = DB.extras.some(x=>x.id==='zz'); DB.extras = DB.extras.filter(x=>x.id!=='zz'); save(); return ok ? 'dados voltaram do arquivo' : 'FALHOU: dados perdidos'"
abrir hoje "return document.title"
for t in receitas compras calendario ajustes r/cenoura r/cenoura/preparo/0 receitas/ovos; do abrir "${t//\//-}" "location.hash = '#/$t'; return document.title"; done
abrir ajustes-alarme "location.hash = '#/ajustes'; await new Promise(r=>setTimeout(r, 500)); scrollTo(0, 620); return NATIVO.alarme"
abrir receita-rolada "location.hash = '#/r/cenoura'; await new Promise(r=>setTimeout(r, 600)); scrollTo(0, 700); return 'ok'"
xcrun simctl ui "$SIM" appearance dark
abrir hoje-escuro "return document.title"
abrir receitas-escuro "location.hash = '#/receitas'; return 'ok'"
abrir receita-escuro "location.hash = '#/r/cenoura'; return 'ok'"
xcrun simctl ui "$SIM" appearance light
xcrun simctl terminate "$SIM" "$ID" 2>/dev/null || true

# O que o sistema responde ao pedido de alarme (sem ninguém tocando em Permitir)
abrir alarme-pedido "return 'alarme: ' + await Promise.race([NATIVO.testar().catch(e=>'recusado, ' + (e && e.message || e)), new Promise(r=>setTimeout(()=>r('esperando a pessoa responder'), 15000))])"
xcrun simctl spawn "$SIM" log show --last 1m --style compact --predicate 'process == "App" OR process CONTAINS[c] "alarm" OR eventMessage CONTAINS "app.receitas"' 2>/dev/null | grep -iE 'alarm' | cut -c1-300 | tail -40 || true
xcrun simctl terminate "$SIM" "$ID" 2>/dev/null || true

# Alarme de ponta a ponta
TELA=ok
TEST_RUNNER_CAPTURAS="$PWD/capturas" xcodebuild test-without-building -project ios/App/App.xcodeproj -scheme App \
  -destination "id=$SIM" -derivedDataPath ios/App/build > capturas/tela.log 2>&1 || TELA=falhou
grep -aE "Test Case|error:" capturas/tela.log | cut -c1-300 || true

xcrun simctl shutdown "$SIM"
if grep -aq 'TESTE erro\|FALHOU' capturas/*.log; then echo 'Um teste falhou'; exit 1; fi
for f in ponte recupera-1 recupera-2; do grep -aq 'TESTE ok' "capturas/$f.log" || { echo "$f não respondeu"; exit 1; }; done
[ "$TELA" = ok ] || { echo "Um teste de tela falhou"; exit 1; }
