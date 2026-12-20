// The service worker: the part of DropSpot the browser keeps running, so
// notifications arrive when the site is closed. It keeps no copies of pages.
// What we send is described by PushMessage in lib/server/push.ts.

self.addEventListener("push", (event) => {
  if (!event.data) return
  const { title, body, path, tag } = event.data.json()

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: "/app-icon-192.png",
      // The small one-colour shape in Android's status bar
      badge: "/notification-badge.png",
      // A newer notification with the same tag replaces the older one
      tag,
      data: { path },
    })
  )
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  const url = new URL(event.notification.data.path, self.location.origin)
  // Only ever open DropSpot's own pages
  if (url.origin !== self.location.origin) return

  event.waitUntil(openPage(url.href))
})

/** Uses a DropSpot window that's already open, or opens a new one. */
async function openPage(url) {
  const [openWindow] = await self.clients.matchAll({ type: "window" })
  if (!openWindow) return self.clients.openWindow(url)
  await openWindow.focus()
  return openWindow.navigate(url)
}
