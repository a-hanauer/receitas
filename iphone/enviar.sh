#!/bin/bash
# Usa o Xcode com a conta já conectada nele.
# Prepara o pacote do TestFlight no Mac. Sem argumentos: só gera no Mac, NÃO envia nada.
#   bash enviar.sh          gera build/Receitas.xcarchive
#   bash enviar.sh enviar   gera e envia à Apple (só com o ok do André)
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
<key>destination</key><string>upload</string>
<key>teamID</key><string>$TIME</string>
<key>signingStyle</key><string>automatic</string>
<key>testFlightInternalTestingOnly</key><true/>
</dict></plist>
P
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS' \
  -archivePath build/Receitas.xcarchive -allowProvisioningUpdates DEVELOPMENT_TEAM="$TIME" archive | grep -E 'error:|warning: .*App/App|ARCHIVE'
[ "$MODO" = enviar ] || { echo 'Pacote gerado. Nada foi enviado.'; exit; }
xcodebuild -exportArchive -archivePath build/Receitas.xcarchive -exportOptionsPlist build/opcoes.plist -exportPath build/pacote -allowProvisioningUpdates
echo "Enviado ao App Store Connect"
