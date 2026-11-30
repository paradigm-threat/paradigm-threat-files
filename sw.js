/* Paradigm Threat offline shell. SSR corpus compose + opportunistic caches. No tab reload. */
(function () {
  'use strict';

  var SHELL = 'pt-offline-v1-shell';
  var PAGES = 'pt-offline-v1-pages';
  var MARKDOWN = 'pt-offline-v1-md';
  var STATIC = 'pt-offline-v1-static';
  var IMAGES = 'pt-offline-v1-images';
  var SSR_CORPUS = 'pt-corpus-v1-ssr';
  var MD_CORPUS = 'pt-corpus-v1-md';
  var PHOTO_CORPUS = 'pt-corpus-v1-photos';
  var TIMELINE_MD_CORPUS = 'pt-corpus-v1-timeline-md';
  var KEEP = [
    SHELL,
    PAGES,
    MARKDOWN,
    STATIC,
    IMAGES,
    SSR_CORPUS,
    MD_CORPUS,
    PHOTO_CORPUS,
    TIMELINE_MD_CORPUS,
  ];
  var WEEK = 7 * 24 * 60 * 60 * 1000;
  var NETWORK_TIMEOUT_MS = 4000;
  var PAGE_MAX = 40;
  var MD_MAX = 80;
  var STATIC_MAX = 32;
  var IMAGE_MAX = 150;
  var PRECACHE = ['/offline.html', '/manifest.json', '/icon-192.png', '/icon-512.png'];
  var BODY_MARKER = '<!--RELAY_SSR_BODY-->';
  var SSR_PREFIX = '/__pt-ssr__/';
  var DEFAULT_SSR_SITE = 'sites/paradigmthreat.net';

  self.addEventListener('install', function (event) {
    event.waitUntil(
      caches.open(SHELL).then(function (cache) {
        return cache.addAll(PRECACHE);
      }),
    );
  });

  self.addEventListener('activate', function (event) {
    event.waitUntil(
      caches.keys().then(function (names) {
        return Promise.all(
          names.map(function (name) {
            if (KEEP.indexOf(name) === -1) return caches.delete(name);
            return Promise.resolve(false);
          }),
        );
      }),
    );
  });

  function stamp(response) {
    var headers = new Headers(response.headers);
    headers.set('x-pt-cached-at', String(Date.now()));
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: headers,
    });
  }

  function trimCache(cache, maxEntries) {
    return cache.keys().then(function (keys) {
      var now = Date.now();
      return Promise.all(
        keys.map(function (req) {
          return cache.match(req).then(function (res) {
            var at = 0;
            if (res) {
              var raw = res.headers.get('x-pt-cached-at');
              if (raw) at = parseInt(raw, 10) || 0;
            }
            return { req: req, at: at };
          });
        }),
      ).then(function (rows) {
        var doomed = [];
        var keep = [];
        for (var i = 0; i < rows.length; i++) {
          if (rows[i].at && now - rows[i].at > WEEK) doomed.push(rows[i].req);
          else keep.push(rows[i]);
        }
        keep.sort(function (a, b) {
          return a.at - b.at;
        });
        while (keep.length > maxEntries) {
          doomed.push(keep.shift().req);
        }
        return Promise.all(
          doomed.map(function (req) {
            return cache.delete(req);
          }),
        );
      });
    });
  }

  function store(cacheName, key, response, maxEntries) {
    var copy = response.clone();
    return caches
      .open(cacheName)
      .then(function (cache) {
        return cache.put(key, stamp(copy)).then(function () {
          return trimCache(cache, maxEntries);
        });
      })
      .catch(function () {});
  }

  function fetchNoStore(url) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () {
      try {
        ctrl.abort();
      } catch (e) {}
    }, NETWORK_TIMEOUT_MS);
    return fetch(url, {
      cache: 'no-cache',
      credentials: 'same-origin',
      redirect: 'follow',
      signal: ctrl.signal,
    }).then(
      function (response) {
        clearTimeout(timer);
        return response;
      },
      function (err) {
        clearTimeout(timer);
        throw err;
      },
    );
  }

  function cacheable(response) {
    return response && response.ok && response.type === 'basic';
  }

  function offlinePage() {
    return caches.open(SHELL).then(function (cache) {
      return cache.match('/offline.html').then(function (hit) {
        if (hit) return hit;
        return new Response('You are offline.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      });
    });
  }

  function bodyRelForPath(pathname) {
    var rel = (pathname || '/').replace(/^\/+/, '').replace(/\/+$/, '');
    if (rel.toLowerCase().endsWith('.md')) rel = rel.slice(0, -3);
    if (rel.toLowerCase().endsWith('.mdx')) rel = rel.slice(0, -4);
    if (!rel || rel === 'index' || rel === 'index.html') {
      return DEFAULT_SSR_SITE + '/index.body.html';
    }
    return DEFAULT_SSR_SITE + '/' + rel + '.body.html';
  }

  function composeFromSsrCorpus(pathname) {
    return caches.open(SSR_CORPUS).then(function (cache) {
      var shellUrl = self.location.origin + SSR_PREFIX + DEFAULT_SSR_SITE + '/_shell.html';
      var bodyUrl = self.location.origin + SSR_PREFIX + bodyRelForPath(pathname);
      return Promise.all([cache.match(shellUrl), cache.match(bodyUrl)]).then(function (pair) {
        var shellRes = pair[0];
        var bodyRes = pair[1];
        if (!shellRes || !bodyRes) return null;
        return Promise.all([shellRes.text(), bodyRes.text()]).then(function (texts) {
          var shell = texts[0];
          var body = texts[1];
          var html;
          if (shell.indexOf(BODY_MARKER) >= 0) {
            html = shell.replace(BODY_MARKER, body);
          } else {
            var lower = shell.toLowerCase();
            var idx = lower.indexOf('</main>');
            if (idx < 0) idx = lower.indexOf('</body>');
            if (idx >= 0) html = shell.slice(0, idx) + body + shell.slice(idx);
            else html = shell + '\n' + body;
          }
          return new Response(html, {
            status: 200,
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
              'x-pt-ssr-corpus': '1',
            },
          });
        });
      });
    });
  }

  function networkFirst(url, cacheName, key, maxEntries, navigation, pathname) {
    return fetchNoStore(url)
      .then(function (response) {
        if (!cacheable(response)) return response;
        return store(cacheName, key, response, maxEntries).then(function () {
          return response;
        });
      })
      .catch(function () {
        if (navigation) {
          return composeFromSsrCorpus(pathname || '/').then(function (composed) {
            if (composed) return composed;
            return caches.open(cacheName).then(function (cache) {
              return cache.match(key).then(function (hit) {
                if (hit) return hit;
                return offlinePage();
              });
            });
          });
        }
        return caches.open(cacheName).then(function (cache) {
          return cache.match(key).then(function (hit) {
            if (hit) return hit;
            return Response.error();
          });
        });
      });
  }

  function networkFirstMarkdown(url, key) {
    return fetchNoStore(url)
      .then(function (response) {
        if (!cacheable(response)) return response;
        return store(MARKDOWN, key, response, MD_MAX).then(function () {
          return response;
        });
      })
      .catch(function () {
        return caches.open(MD_CORPUS).then(function (corpus) {
          return corpus.match(key).then(function (hit) {
            if (hit) return hit;
            return caches.open(TIMELINE_MD_CORPUS).then(function (timeline) {
              return timeline.match(key).then(function (tHit) {
                if (tHit) return tHit;
                return caches.open(MARKDOWN).then(function (cache) {
                  return cache.match(key).then(function (h2) {
                    return h2 || Response.error();
                  });
                });
              });
            });
          });
        });
      });
  }

  function staleWhileRevalidate(url) {
    return caches.open(IMAGES).then(function (cache) {
      return cache.match(url).then(function (cached) {
        var network = fetch(url, {
          cache: 'no-cache',
          credentials: 'same-origin',
          redirect: 'follow',
        })
          .then(function (response) {
            if (cacheable(response)) store(IMAGES, url, response, IMAGE_MAX);
            return response;
          })
          .catch(function () {
            return caches.open(PHOTO_CORPUS).then(function (photos) {
              return photos.match(url).then(function (p) {
                return p || cached || Response.error();
              });
            });
          });
        if (cached) {
          network.catch(function () {});
          return cached;
        }
        return caches.open(PHOTO_CORPUS).then(function (photos) {
          return photos.match(url).then(function (p) {
            if (p) {
              network.catch(function () {});
              return p;
            }
            return network;
          });
        });
      });
    });
  }

  function endsWith(path, suffix) {
    return path.length >= suffix.length && path.slice(path.length - suffix.length) === suffix;
  }

  function isImage(path) {
    return (
      endsWith(path, '.png') ||
      endsWith(path, '.jpg') ||
      endsWith(path, '.jpeg') ||
      endsWith(path, '.gif') ||
      endsWith(path, '.webp') ||
      endsWith(path, '.svg') ||
      endsWith(path, '.avif') ||
      endsWith(path, '.ico')
    );
  }

  function isStatic(path) {
    return endsWith(path, '.js') || endsWith(path, '.mjs') || endsWith(path, '.css');
  }

  function isMarkdown(path) {
    return endsWith(path, '.md') || endsWith(path, '.mdx');
  }

  function isStreamMedia(request, path) {
    if (request.destination === 'video' || request.destination === 'audio') return true;
    return (
      endsWith(path, '.mp4') ||
      endsWith(path, '.webm') ||
      endsWith(path, '.mp3') ||
      endsWith(path, '.m4a') ||
      endsWith(path, '.wav') ||
      endsWith(path, '.ogg')
    );
  }

  function mdKey(url) {
    var u = new URL(url);
    u.searchParams.delete('v');
    return u.origin + u.pathname + u.search;
  }

  self.addEventListener('fetch', function (event) {
    var request = event.request;
    if (request.method !== 'GET') return;
    var url;
    try {
      url = new URL(request.url);
    } catch (e) {
      return;
    }
    if (url.origin !== self.location.origin) return;
    var path = url.pathname;
    if (path === '/sw.js') return;
    if (path.indexOf(SSR_PREFIX) === 0) return;
    if (path === '/api' || path.indexOf('/api/') === 0) return;
    if (path.indexOf('/offline/') === 0 && (endsWith(path, '.tar.gz') || endsWith(path, '.tgz'))) {
      return;
    }
    if (isStreamMedia(request, path)) return;

    if (request.mode === 'navigate') {
      event.respondWith(
        networkFirst(request.url, PAGES, request.url, PAGE_MAX, true, path),
      );
      return;
    }
    if (isMarkdown(path)) {
      event.respondWith(networkFirstMarkdown(request.url, mdKey(request.url)));
      return;
    }
    if (isStatic(path)) {
      event.respondWith(networkFirst(request.url, STATIC, request.url, STATIC_MAX, false, path));
      return;
    }
    if (isImage(path)) {
      event.respondWith(staleWhileRevalidate(request.url));
    }
  });
})();
