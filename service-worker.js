// TAMINADO FX service worker: push notifications + red number on the app icon

// Let a new version of this file take over quickly after you deploy it
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (event) { event.waitUntil(self.clients.claim()); });

var tfxUnread = 0;

self.addEventListener('push', function (event) {
  var d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) {}

  // Use the exact unread total if the server sends d.badge, otherwise count up by 1
  tfxUnread = (typeof d.badge === 'number') ? d.badge : tfxUnread + 1;

  event.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'TAMINADO FX', {
      body: d.body || '',
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      data: { url: d.url || '/' }
    }),
    (self.navigator && self.navigator.setAppBadge)
      ? self.navigator.setAppBadge(tfxUnread).catch(function () {})
      : Promise.resolve()
  ]));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var u = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) { list[i].navigate(u); return list[i].focus(); } }
    return clients.openWindow(u);
  }));
});

// The page sends the real unread count, so the icon number stays correct
self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'tfx-badge') {
    tfxUnread = e.data.n || 0;
    if (self.navigator && self.navigator.setAppBadge) {
      (tfxUnread > 0 ? self.navigator.setAppBadge(tfxUnread) : self.navigator.clearAppBadge()).catch(function () {});
    }
  }
});
