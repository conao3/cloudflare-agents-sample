self.addEventListener("push", (event) => {
  const data = event.data?.json() ?? {}
  event.waitUntil(
    self.registration.showNotification(data.title ?? "Notification", {
      body: data.body ?? "",
      tag: data.tag,
    }),
  )
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  const page = new URL("samples/push/", self.registration.scope).href
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((windows) => {
      const open = windows.find((client) => client.url.startsWith(page))
      return open === undefined ? self.clients.openWindow(`${page}#demo`) : open.focus()
    }),
  )
})
