// Muestra las notificaciones Web Push aunque la pestaña o la app estén cerradas.
self.addEventListener('push', event => {
    let datos = {};
    try { datos = event.data?.json() || {}; } catch { datos = { body: event.data?.text() || '' }; }
    event.waitUntil(self.registration.showNotification(datos.title || 'Suculenta Inmortal', {
        body: datos.body || '',
        icon: 'img/logo.png',
        badge: 'img/logo.png',
        tag: datos.tag || 'suculenta-recordatorio',
        data: { url: datos.url || './' }
    }));
});

// Abre la aplicación al tocar el aviso o vuelve a la ventana que ya estaba abierta.
self.addEventListener('notificationclick', event => {
    const destino = new URL(event.notification.data?.url || './', self.registration.scope).href;
    event.notification.close();
    event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
        for (const client of clients) {
            if (client.url.startsWith(self.registration.scope) && 'focus' in client) return client.focus();
        }
        return self.clients.openWindow(destino);
    }));
});
