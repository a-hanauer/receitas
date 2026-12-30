#!/bin/bash
# Usa o Xcode com a conta já conectada nele.
# Prepara o pacote do TestFlight no Mac. Sem argumentos: só gera no Mac, NÃO envia nada.
#   bash enviar.sh          gera build/Receitas.xcarchive
#   bash enviar.sh pacote   gera também build/pacote/App.ipa, para enviar pelo app Transporter
#   bash enviar.sh enviar   gera e envia à Apple (só com o ok do André)
# O pacote serve para testadores internos e externos e para a loja. Cada envio precisa de um "build" novo no app.json.
set -euo pipefail
cd "$(dirname "$0")"
MODO=${1:-gerar}
TIME=${TIME:-$( (defaults read com.apple.dt.Xcode IDEProvisioningTeamByIdentifier; defaults read com.apple.dt.Xcode IDEProvisioningTeams) 2>/dev/null | sed -n 's/.*teamID = "*\([A-Z0-9]*\)"*;.*/\1/p' | sort -u || true)}
[ "$(wc -w <<<"$TIME")" -eq 1 ] || { echo "Informe o time: TIME=XXXXXXXXXX bash enviar.sh (achei: ${TIME:-nenhum})"; exit 1; }
npm ci && npm run preparar
rm -rf build && mkdir build
cat > build/opcoes.plist <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>method</key><string>app-store-connect</string>
<key>destination</key><string>$([ "$MODO" = enviar ] && echo upload || echo export)</string>
<key>teamID</key><string>$TIME</string>
<key>signingStyle</key><string>automatic</string>
</dict></plist>
P
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS' \
  -archivePath build/Receitas.xcarchive -allowProvisioningUpdates DEVELOPMENT_TEAM="$TIME" archive | grep -E 'error:|warning: .*App/App|ARCHIVE'
[ "$MODO" != gerar ] || { echo 'Pacote gerado. Nada foi enviado.'; exit; }
xcodebuild -exportArchive -archivePath build/Receitas.xcarchive -exportOptionsPlist build/opcoes.plist -exportPath build/pacote -allowProvisioningUpdates
[ "$MODO" = enviar ] && echo "Enviado ao App Store Connect" || echo "Pacote em build/pacote/App.ipa. Nada foi enviado."
