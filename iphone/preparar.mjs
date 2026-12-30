// Monta o app de iPhone a partir do app web da pasta de cima: copia os arquivos para www/,
// troca os scripts do index.html pelo nativo.js (que os carrega depois de ler os dados) e
// aplica nome, id e versão do app.json. Para trocar o nome do app, mude só o app.json.
import {cpSync, rmSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join, dirname} from 'node:path';

const aqui = dirname(fileURLToPath(import.meta.url)), web = join(aqui, '..'), www = join(aqui, 'www');
const app = JSON.parse(readFileSync(join(aqui, 'app.json'), 'utf8'));
const xml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function troca(texto, de, para, oque){
  const novo = texto.replace(de, para);
  if(!de.test(texto)) throw new Error('Não achei ' + oque);
  return novo;
}

rmSync(www, {recursive:true, force:true});
mkdirSync(www);
for(const f of ['style.css', 'js', 'fontes']) cpSync(join(web, f), join(www, f), {recursive:true});
for(const f of ['nativo.js', 'nativo.css']) cpSync(join(aqui, f), join(www, f));
cpSync(join(aqui, 'caprasimo.ttf'), join(www, 'fontes/caprasimo.ttf'));  // a mesma fonte dos títulos, para o iOS
rmSync(join(www, 'js/tabbar.js'));  // no iPhone o menu de baixo é o do sistema

let html = readFileSync(join(web, 'index.html'), 'utf8');
html = troca(html, /<\/head>/, () => '<link rel="stylesheet" href="nativo.css">\n</head>', 'o fim do cabeçalho');
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>\n?/g)];
if(!scripts.length) throw new Error('Não achei os scripts no index.html');
scripts.forEach(m=>{ html = html.replace(m[0], '') });
html = html.replace(/^<link rel="(manifest|apple-touch-icon)".*\n/gm, '').replace(/^<meta name="(apple-|mobile-)?(mobile-)?web-app.*\n/gm, '');
html = troca(html, /<title>[^<]*<\/title>/, () => `<title>${xml(app.nome)}</title>`, 'o título');
html = troca(html, /<\/body>/, () => `<script src="nativo.js" data-scripts="${scripts.map(m=>m[1]).filter(s=>s!=='js/tabbar.js').join(' ')}"></script>\n</body>`, 'o fim da página');
writeFileSync(join(www, 'index.html'), html);

writeFileSync(join(aqui, 'capacitor.config.json'), JSON.stringify({
  appId: app.id, appName: app.nome, webDir: 'www',
  ios: {contentInset: 'never', allowsLinkPreview: false}
}, null, 2) + '\n');

const plist = join(aqui, 'ios/App/App/Info.plist');
writeFileSync(plist, troca(readFileSync(plist, 'utf8'), /(<key>CFBundleDisplayName<\/key>\s*<string>)[^<]*/, (_, a) => a + xml(app.nome), 'o nome no Info.plist'));
const proj = join(aqui, 'ios/App/App.xcodeproj/project.pbxproj');
let p = readFileSync(proj, 'utf8');
p = troca(p, /PRODUCT_BUNDLE_IDENTIFIER = [^;]+;/g, `PRODUCT_BUNDLE_IDENTIFIER = ${app.id};`, 'o id');
p = troca(p, /MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${app.versao};`, 'a versão');
p = troca(p, /CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${app.build};`, 'o build');
writeFileSync(proj, p);
console.log(`${app.nome} ${app.versao} (${app.build}) pronto em www/`);
