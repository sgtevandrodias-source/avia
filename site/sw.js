// "Desligador" do service worker antigo.
// Até 05/12/2026 o app web ficava em edsavia.com.br e registrava /sw.js, que
// guarda uma cópia do app no navegador. Agora edsavia.com.br é o site de
// apresentação e o app mudou para app.edsavia.com.br. O navegador confere
// /sw.js de vez em quando; ao achar este arquivo, ele apaga a cópia antiga,
// se desliga e recarrega a página, que passa a vir sempre da internet.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const chaves = await caches.keys();
      await Promise.all(chaves.map((c) => caches.delete(c)));
      await self.registration.unregister();
      const abas = await self.clients.matchAll({ type: 'window' });
      abas.forEach((aba) => aba.navigate(aba.url));
    })()
  );
});
