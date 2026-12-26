/**
 * Nobreak do site: guarda uma cópia no aparelho do visitante.
 * Estratégia "rede primeiro": com internet, vale sempre a versão mais nova.
 * Sem internet, entra a cópia guardada.
 */
const CAIXA = 'henrique-v4';
const ESSENCIAL = ['./', 'index.html', 'dulce.html', 'aton.html', 'nvcups.html', 'laboratorio.html', 'icone.svg',
  ...['app', 'dulce', 'aton', 'nvcups', 'laboratorio'].map(n => `assets/${n}.js`), 'assets/estilo.css', 'assets/projetos.css',
  ...['anybody', 'schibsted', 'jetbrains'].map(n => `fontes/${n}.woff2`), ...['certificados', 'curriculo', 'churn', 'nvcups'].map(n => `dados/${n}.json`),
  ...['henrique.jpg', 'dulce-grande.jpg', 'oci.jpg', 'google.png', 'hinfo-antes.jpg', 'hinfo-hoje.jpg'].map(n => `imagens/${n}`)];
self.addEventListener('install', e => { e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ESSENCIAL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(n => Promise.all(n.filter(k => k !== CAIXA).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copia = r.clone(); caches.open(CAIXA).then(c => c.put(e.request, copia)); } return r; })
    .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
