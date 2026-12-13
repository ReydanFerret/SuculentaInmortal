// Gestiona los clics en notificaciones y enfoca la app si ya está abierta.
self.addEventListener('notificationclick', event => {
    event.notification.close();
    event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
        for (const client of clients) {
            if ('focus' in client) return client.focus();
        }
        return self.clients.openWindow('./');
    }));
});
