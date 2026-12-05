s
self.addEventListener('notificationclick', function(event) {
  event.notification.close(); // بستن نوتیفیکیشن
  
  const noteId = event.notification.data ? event.notification.data.noteId : null;
  
  // باز کردن برنامه یا فوکوس کردن روی تب باز
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
      for (var i = 0; i < clientList.length; i++) {
        var client = clientList[i];
        if ('focus' in client) {
          // ارسال پیام به برنامه برای باز کردن یادداشت خاص
          if (noteId) client.postMessage({ action: 'open-note', noteId: noteId });
          return client.focus();
        }
      }
      if (clients.openWindow) {
        // اگر برنامه باز نبود، آن را باز می‌کند و پارامتر را در URL می‌فرستد
        return clients.openWindow('/?openNote=' + noteId);
      }
    })
  );
});
