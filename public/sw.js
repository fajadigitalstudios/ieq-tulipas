// Só mostra os lembretes que a pessoa ligou em /lembretes. Não guarda páginas.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let a = {};
  try { a = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(a.titulo || "IEQ Tulipas", { body: a.texto || "", icon: "/marca/icone-app-512.png", tag: a.chave, lang: "pt-BR", data: a.link || "/avisos" }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data || "/", self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window" }).then((abas) => {
    const aba = abas.find((c) => c.url === url);
    return aba ? aba.focus() : self.clients.openWindow(url);
  }));
});
