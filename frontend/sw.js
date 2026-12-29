/* Anvaya service worker — Web Push only, no caching of private data. */
self.addEventListener("push", function (event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = {}; }
  var title = data.title || "Anvaya";
  event.waitUntil(self.registration.showNotification(title, {
    body: data.body || "You have something new at home.",
    tag: data.tag || "anvaya",
    icon: "images/img-01.webp",
    data: { url: data.url || "./#/home" }
  }));
});
self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || "./#/home";
  event.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if ("focus" in list[i]) { list[i].navigate(url); return list[i].focus(); }
    }
    return clients.openWindow(url);
  }));
});
