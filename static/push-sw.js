// Shows notifications. It is set up only for people who turn them on, and it
// does not touch any page or request.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
	const { title = 'Nepali Games', body = '', url = '/', tag, lang } = event.data?.json() ?? {};
	event.waitUntil(
		self.registration.showNotification(title, {
			body,
			tag,
			lang,
			renotify: !!tag,
			icon: '/apple-touch-icon.png',
			data: { url }
		})
	);
});

self.addEventListener('notificationclick', (event) => {
	event.notification.close();
	const url = new URL(event.notification.data?.url ?? '/', self.location.origin);
	if (url.origin === self.location.origin) event.waitUntil(self.clients.openWindow(url.href));
});
