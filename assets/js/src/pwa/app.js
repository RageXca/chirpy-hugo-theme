/**
 * Service worker registration + update prompt.
 * Port of `_javascript/pwa/app.js`. Configuration comes from data attributes on
 * the script tag (Hugo has no Jekyll URL-parameter trick).
 *
 *   <script src=".../app.min.js" data-register="true" data-sw="/sw.js"></script>
 */
import Toast from 'bootstrap/js/src/toast';

if ('serviceWorker' in navigator) {
  const script = document.currentScript;
  const register = !script || script.dataset.register !== 'false';
  const swUrl = (script && script.dataset.sw) || '/sw.js';
  const $notification = document.getElementById('notification');

  if (register && $notification) {
    const $btnUpdate = $notification.querySelector('[aria-label="Update"]');
    const popupWindow = Toast.getOrCreateInstance($notification);

    navigator.serviceWorker.register(swUrl).then((registration) => {
      // Restore the update window that was last manually closed by the user
      if (registration.waiting) {
        popupWindow.show();
      }

      registration.addEventListener('updatefound', () => {
        registration.installing.addEventListener('statechange', () => {
          if (registration.waiting && navigator.serviceWorker.controller) {
            popupWindow.show();
          }
        });
      });

      $btnUpdate.addEventListener('click', () => {
        if (registration.waiting) {
          registration.waiting.postMessage('SKIP_WAITING');
        }
        popupWindow.hide();
      });
    });

    let refreshing = false;

    // Detect controller change and refresh all the opened tabs
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!refreshing) {
        refreshing = true;
        window.location.reload();
      }
    });
  } else {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const registration of registrations) {
        registration.unregister();
      }
    });
  }
}
