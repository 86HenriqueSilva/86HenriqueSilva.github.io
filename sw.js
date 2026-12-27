/**
 * Nobreak do site: guarda uma cópia no aparelho do visitante.
 * Estratégia "rede primeiro": com internet, vale sempre a versão mais nova.
 * Sem internet, entra a cópia guardada.
 */
const CAIXA = 'henrique-ed104afee6';
const ESSENCIAL = [
  "./",
  "icone.svg",
  "index.html",
  "caso-cancelamento.html",
  "caso-impressao.html",
  "caso-nvcups.html",
  "caso-margem.html",
  "caso-ponto.html",
  "historia.html",
  "dulce.html",
  "aton.html",
  "nvcups.html",
  "homelab.html",
  "laboratorio.html",
  "plantao.html",
  "assets/aton.js",
  "assets/caso-cancelamento.js",
  "assets/caso-impressao.js",
  "assets/caso-margem.js",
  "assets/caso-nvcups.js",
  "assets/caso-ponto.js",
  "assets/dulce.js",
  "assets/estilo.css",
  "assets/estudos.css",
  "assets/historia.js",
  "assets/homelab.js",
  "assets/index.js",
  "assets/laboratorio.js",
  "assets/nvcups.js",
  "assets/plantao.js",
  "assets/projetos.css",
  "fontes/anybody.woff2",
  "fontes/jetbrains.woff2",
  "fontes/schibsted.woff2",
  "dados/avisos.json",
  "dados/certificados.json",
  "dados/churn.json",
  "dados/curriculo.json",
  "dados/estudos.json",
  "dados/modelo.json",
  "dados/nvcups.json",
  "dados/ponto.json",
  "imagens/dulce-grande.jpg",
  "imagens/henrique.jpg",
  "imagens/hinfo-antes.jpg",
  "imagens/hinfo-hoje.jpg",
  "imagens/nvcups-auditoria.jpg",
  "imagens/nvcups-conferencia.jpg",
  "imagens/nvcups-impressoras.jpg",
  "imagens/nvcups-manutencao.jpg",
  "imagens/nvcups-pessoas.jpg",
  "imagens/nvcups-relatorio.jpg",
  "imagens/nvcups-ritmo.jpg",
  "imagens/nvcups-visao.jpg"
];

self.addEventListener('install', e => { e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ESSENCIAL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(n => Promise.all(n.filter(k => k !== CAIXA).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.status === 200) { const copia = r.clone(); caches.open(CAIXA).then(c => c.put(e.request, copia)); } return r; })
    .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
