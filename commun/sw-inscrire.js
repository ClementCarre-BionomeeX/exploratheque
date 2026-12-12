// SPDX-License-Identifier: LGPL-3.0-or-later
// Inscrit le service worker (voir sw.js) : les corrections se voient sans attendre, et le site marche hors ligne.
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register(new URL('../sw.js', import.meta.url)).catch(() => {});
}
