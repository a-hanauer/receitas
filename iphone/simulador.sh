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
for k in sorted((k for k in d if 'iOS' in k), key=v, reverse=True):
    m = [x for x in d[k] if 'Pro Max' in x['name']] or [x for x in d[k] if 'iPhone' in x['name']]
    if m: print(m[-1]['udid']); print(k, m[-1]['name'], file=sys.stderr); break")
xcrun simctl bootstatus "$SIM" -b >/dev/null
xcrun simctl status_bar "$SIM" override --time 9:41 --batteryState charged --batteryLevel 100 --wifiBars 3
xcrun simctl install "$SIM" "$APP"

# nome da captura, JavaScript a rodar no app, segundos até a foto
abrir(){
  xcrun simctl terminate "$SIM" "$ID" 2>/dev/null || true
  SIMCTL_CHILD_TESTE_JS="$2" xcrun simctl launch --stderr="$PWD/capturas/$1.log" "$SIM" "$ID" >/dev/null
  sleep "${3:-9}"
  xcrun simctl io "$SIM" screenshot "capturas/$1.png" 2>/dev/null
  grep -a 'TESTE' "capturas/$1.log" || echo "$1: sem resultado"
}

abrir ponte "$(cat testes/ponte.js)" 12
# Apaga a cópia de trabalho, como o iPhone faz quando falta espaço: os dados têm de voltar do arquivo.
abrir recupera-1 "DB.extras.push({id:'zz', n:'Item de teste', done:false}); save(); await new Promise(r=>setTimeout(r, 900)); localStorage.clear(); return 'apagado'" 8
abrir recupera-2 "const ok = DB.extras.some(x=>x.id==='zz'); DB.extras = DB.extras.filter(x=>x.id!=='zz'); save(); return ok ? 'dados voltaram do arquivo' : 'FALHOU: dados perdidos'" 8
abrir hoje "return document.title"
for t in receitas compras calendario ajustes r/cenoura; do abrir "${t//\//-}" "location.hash = '#/$t'; return document.title"; done
abrir ajustes-alarme "location.hash = '#/ajustes'; await new Promise(r=>setTimeout(r, 500)); scrollTo(0, 620); return NATIVO.alarme"
abrir alarme "NATIVO.testar(); return 'pedido'" 8
xcrun simctl ui "$SIM" appearance dark
abrir hoje-escuro "return document.title"
xcrun simctl shutdown "$SIM"
if grep -aq 'TESTE erro\|FALHOU' capturas/*.log; then echo 'Um teste falhou'; exit 1; fi
for f in ponte recupera-1 recupera-2; do grep -aq 'TESTE ok' "capturas/$f.log" || { echo "$f não respondeu"; exit 1; }; done
