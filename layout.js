// FitPulse Service Worker - Push Notifications
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  const data = event.data?.json() || {};
  const title = data.title || '💪 FitPulse — Tijd om te bewegen!';
  const options = {
    body: data.body || 'Jouw dagelijkse workout staat klaar. Kom op!',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 100, 200],
    tag: 'fitpulse-reminder',
    renotify: true,
    actions: [
      { action: 'open', title: '▶ Start Workout' },
      { action: 'later', title: '⏰ Straks' },
    ],
    data: { url: '/' },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'open' || !event.action) {
    event.waitUntil(
      self.clients.matchAll({ type: 'window' }).then((clients) => {
        for (const client of clients) {
          if (client.url === '/' && 'focus' in client) return client.focus();
        }
        if (self.clients.openWindow) return self.clients.openWindow('/');
      })
    );
  }
});

// Background sync for scheduled notifications
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'daily-workout-reminder') {
    event.waitUntil(sendDailyReminder());
  }
});

async function sendDailyReminder() {
  const hour = new Date().getHours();
  if (hour >= 7 && hour <= 9) {
    await self.registration.showNotification('💪 FitPulse — Goedemorgen!', {
      body: 'Start je dag goed met je dagelijkse workout!',
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      vibrate: [200, 100, 200],
    });
  }
}
