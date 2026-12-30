#!/bin/bash
# Abre o app compilado no simulador, confere a ponte com o iPhone e tira capturas. Roda no GitHub Actions.
set -euo pipefail
APP=ios/App/build/Build/Products/Debug-iphonesimulator/App.app
ID=$(plutil -extract CFBundleIdentifier raw "$APP/Info.plist")
mkdir -p capturas
SIM=$(xcrun simctl list devices available -j | python3 -c "
import json, re, sys
d = json.load(sys.stdin)['devices']
v = lambda k: [int(x) for x in re.findall(r'\d+', k)]
todos = [(v(k)[:2], k, x) for k in d if re.search(r'iOS-\d+-\d+$', k) for x in d[k] if 'iPhone' in x['name']]
k, x = max(todos, key=lambda t: ('Pro Max' in t[2]['name'], t[0], v(t[2]['name'])))[1:]
print(x['udid']); print(k, x['name'], file=sys.stderr)")
xcrun simctl bootstatus "$SIM" -b >/dev/null
xcrun simctl spawn "$SIM" defaults write -g AppleLanguages -array pt-BR
xcrun simctl spawn "$SIM" defaults write -g AppleLocale pt_BR
xcrun simctl shutdown "$SIM"; xcrun simctl bootstatus "$SIM" -b >/dev/null
xcrun simctl status_bar "$SIM" override --time 9:41 --batteryState charged --batteryLevel 100 --wifiBars 3 || true
xcrun simctl install "$SIM" "$APP"

# nome da captura, JavaScript a rodar no app
abrir(){
  xcrun simctl terminate "$SIM" "$ID" 2>/dev/null || true
  SIMCTL_CHILD_BARRA="${BARRA:-}" SIMCTL_CHILD_TESTE_JS="$2" xcrun simctl launch --stderr="$PWD/capturas/$1.log" "$SIM" "$ID" >/dev/null
  for _ in $(seq 60); do grep -aq TESTE "capturas/$1.log" 2>/dev/null && break; sleep 1; done; sleep 2
  xcrun simctl io "$SIM" screenshot "capturas/$1.png" 2>/dev/null
  grep -a 'TESTE' "capturas/$1.log" || echo "$1: sem resultado"
}

abrir ponte "$(cat testes/ponte.js)"
# Apaga a cópia de trabalho, como o iPhone faz quando falta espaço: os dados têm de voltar do arquivo.
abrir recupera-1 "DB.extras.push({id:'zz', n:'Item de teste', done:false}); save(); await new Promise(r=>setTimeout(r, 900)); localStorage.clear(); return 'apagado'"
abrir recupera-2 "const ok = DB.extras.some(x=>x.id==='zz'); DB.extras = DB.extras.filter(x=>x.id!=='zz'); save(); return ok ? 'dados voltaram do arquivo' : 'FALHOU: dados perdidos'"
abrir hoje "return document.title"
for t in receitas compras calendario ajustes r/cenoura r/cenoura/preparo/0 receitas/ovos; do abrir "${t//\//-}" "location.hash = '#/$t'; return document.title"; done
abrir ajustes-alarme "location.hash = '#/ajustes'; await new Promise(r=>setTimeout(r, 500)); scrollTo(0, 620); return NATIVO.alarme"
BARRA=clara abrir receitas-barra-clara "location.hash = '#/receitas'; return 'ok'"
BARRA=clara abrir hoje-barra-clara "return 'ok'"
BARRA=clara abrir compras-barra-clara "location.hash = '#/compras'; return 'ok'"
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
