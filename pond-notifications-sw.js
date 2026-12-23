self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const target = new URL('index.html#today', self.registration.scope).href;
    const windows = await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const app = windows.find(client => client.url.startsWith(self.registration.scope));
    if (app) {
      await app.navigate(target);
      return app.focus();
    }
    return self.clients.openWindow(target);
  })());
});
