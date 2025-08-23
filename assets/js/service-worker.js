// Definieren des Cache-Namens für die Versionierung.
// Wenn Sie neue Dateien hinzufügen oder den Inhalt ändern, inkrementieren Sie diese Versionsnummer.
const CACHE_NAME = 'bestelldirekt-cache-v1';

// Liste der Dateien, die beim ersten Besuch der Seite gecached werden sollen.
// Diese Dateien bilden das Herzstück der Offline-Funktionalität.
const urlsToCache = [
  '/', // Wichtig: Cacht das Hauptverzeichnis (index.html)
  '/index.html',
  '/assets/css/style.css',
  '/assets/js/script.js',
  '/assets/images/logo.png',
  '/assets/images/hero-bg.webp',
  '/assets/icons/apple-touch-icon.png',
  '/assets/icons/favicon-32x32.png',
  '/assets/icons/favicon-16x16.png',
  '/assets/icons/site.webmanifest',
];

// Event-Listener für die 'install'-Phase des Service Workers.
// In dieser Phase werden die statischen Ressourcen im Cache gespeichert.
self.addEventListener('install', (event) => {
  console.log('Service Worker: Install-Event gestartet. Cache wird befüllt.');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Dateien werden dem Cache hinzugefügt.');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        return self.skipWaiting(); // Erzwingt die Aktivierung des neuen SW sofort
      })
  );
});

// Event-Listener für die 'activate'-Phase des Service Workers.
// Hier wird der Cache aufgeräumt, indem alte, nicht mehr benötigte Caches gelöscht werden.
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Aktivierungs-Event gestartet. Alte Caches werden gelöscht.');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // Löscht alle Caches, die nicht dem aktuellen CACHE_NAME entsprechen.
          if (cacheName !== CACHE_NAME) {
            console.log(`Service Worker: Alten Cache '${cacheName}' gelöscht.`);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim()) // Übernimmt die Kontrolle über alle offenen Clients
  );
});

// Event-Listener für die 'fetch'-Phase des Service Workers.
// Dies ist das Herzstück der Offline-Funktionalität und steuert, wie Anfragen beantwortet werden.
self.addEventListener('fetch', (event) => {
  // Behandelt nur Anfragen, die sich im selben Ursprung (origin) befinden.
  if (event.request.url.startsWith(self.location.origin)) {
    event.respondWith(
      // Versucht, die angefragte Ressource im Cache zu finden.
      caches.match(event.request)
        .then((response) => {
          // Wenn die Ressource im Cache gefunden wird, wird sie zurückgegeben.
          if (response) {
            console.log(`Service Worker: Ressource '${event.request.url}' aus dem Cache geladen.`);
            return response;
          }
          // Wenn die Ressource nicht im Cache ist, wird sie vom Netzwerk geladen und anschließend gecached.
          console.log(`Service Worker: Ressource '${event.request.url}' vom Netzwerk geladen.`);
          return fetch(event.request)
            .then((response) => {
              // Überprüft, ob die Antwort gültig ist, bevor sie gecached wird.
              if (!response || response.status !== 200 || response.type !== 'basic') {
                return response;
              }
              // Klont die Antwort, da der Body nur einmal gelesen werden kann.
              const responseToCache = response.clone();
              caches.open(CACHE_NAME)
                .then((cache) => {
                  cache.put(event.request, responseToCache);
                });
              return response;
            });
        })
        .catch(() => {
          // Falls Netzwerk- und Cache-Fehler auftreten, kann hier eine Fallback-Seite geladen werden.
          // In diesem Fall, wird einfach der Fehler an den Browser weitergegeben.
          console.error(`Service Worker: Fehler beim Laden von '${event.request.url}'.`);
        })
    );
  }
});