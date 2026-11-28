// Shows GMP alerts, even when the website is closed
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch { /* show a generic alert */ }
  e.waitUntil(self.registration.showNotification(d.title || 'IPO update', {
    body: d.body || '', icon: '/icons/icon-192.png', tag: d.tag, renotify: !!d.tag, data: { url: d.url || '/ipo-gmp' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || '/', self.location.origin);
  if (url.origin === self.location.origin) e.waitUntil(self.clients.openWindow(url.href));
});
