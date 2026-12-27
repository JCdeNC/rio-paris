// Reçoit les notifications, même app fermée. Le signal est vide : le texte est demandé au script avec la clé de ce téléphone.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
const acces = async () => { const r = await (await caches.open('rp')).match('acces'); return r ? (await r.text()).split('.') : null; };

self.addEventListener('push', (e) => e.waitUntil((async () => {
  let n = null;
  try {
    const a = await acces(), c = new AbortController(), m = setTimeout(() => c.abort(), 15000);
    const j = await (await fetch(`https://script.google.com/macros/s/${a[0]}/exec`, { method: 'POST', credentials: 'omit', signal: c.signal, body: JSON.stringify({ cle: a[1], f: 'notif' }) })).json();
    clearTimeout(m); if (j.ok) n = j.r;
  } catch (x) { /* pas de réseau : message court */ }
  // iPhone : une notification doit toujours s'afficher, sinon Apple coupe l'abonnement.
  await self.registration.showNotification(n ? n.titre : 'Bon prix Rio–Paris !', { body: n ? n.texte : 'Ouvre l’app pour voir l’alerte.', icon: 'icone-180.png', tag: n ? n.titre : 'rio-paris' });
})()));

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => { const a = await acces(); return self.clients.openWindow('./?alertes=1' + (a ? '#' + a.join('.') : '')); })());
});
