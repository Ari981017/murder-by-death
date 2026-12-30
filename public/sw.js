// Riceve le notifiche anche a telefono bloccato. Non contiene mai il testo dell'indizio.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('push', (e) => {
  let d = {}
  try { d = e.data?.json() ?? {} } catch { /* messaggio vuoto */ }
  e.waitUntil(self.registration.showNotification(d.titolo ?? 'La lettera di mezzanotte', {
    body: d.testo ?? 'È arrivato un nuovo indizio',
    icon: '/icone/192.png',
    tag: 'indizio',
    renotify: true,
    vibrate: [120, 60, 120],
  }))
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil((async () => {
    const aperte = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    if (aperte[0]) {
      aperte[0].postMessage('apri-indizi')
      return aperte[0].focus()
    }
    return self.clients.openWindow('/')
  })())
})
