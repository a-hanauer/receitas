// Receitas: funciona offline e abre na hora. Cada arquivo sai da cópia salva e é conferido
// com o servidor em segundo plano. Se algo mudou, a cópia é trocada e a página recebe um aviso
// para oferecer "Atualizar". Não precisa subir versão a cada publicação: a conferência é
// pelo conteúdo. Mude CACHE só se a lista de arquivos ou a lógica abaixo mudar de forma incompatível.
const CACHE = 'receitas';
const FILES = ['./', './index.html', './style.css', './js/data.js', './js/illus.js', './js/arte.js', './js/app.js', './js/tabbar.js',
  './fontes/caprasimo.woff2', './fontes/figtree.woff2',
  './manifest.webmanifest', './icon-180.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function same(a, b){
  if (a.byteLength !== b.byteLength) return false;
  const x = new Uint8Array(a), y = new Uint8Array(b);
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
  return true;
}

// Conferências em andamento: o aviso só sai quando todas terminam, para a página
// não recarregar com metade dos arquivos novos.
let pending = 0, changed = false;
async function revalidate(key){
  pending++;
  try {
    const cache = await caches.open(CACHE);
    const fresh = await fetch(key, {cache: 'no-cache'});
    if (!fresh.ok) return;
    const old = await cache.match(key);
    const body = await fresh.clone().arrayBuffer();
    if (old && !same(await old.arrayBuffer(), body)) changed = true;
    await cache.put(key, fresh);
  } catch (e) {
    // sem internet: fica a cópia salva
  } finally {
    if (--pending === 0 && changed) {
      changed = false;
      const cs = await self.clients.matchAll({type: 'window'});
      cs.forEach(c => c.postMessage({type: 'update'}));
    }
  }
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  // Abrir o app (qualquer endereço com #) é sempre o index.html
  const key = req.mode === 'navigate' ? new URL('./index.html', self.registration.scope).href : url.origin + url.pathname;
  e.respondWith((async () => {
    const hit = await caches.match(key);
    if (hit) { e.waitUntil(revalidate(key)); return hit; }
    try {
      const r = await fetch(req);
      if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy))); }
      return r;
    } catch (err) {
      return (await caches.match(new URL('./index.html', self.registration.scope).href)) || Response.error();
    }
  })());
});
