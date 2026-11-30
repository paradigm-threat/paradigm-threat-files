/**
 * Offline corpus installer for the Relay park PWA.
 * Unpacks SSR shell+body packs (and optional md/photo packs) into Cache Storage.
 */
(function (global) {
  'use strict';

  var SSR_CACHE = 'pt-corpus-v1-ssr';
  var MD_CACHE = 'pt-corpus-v1-md';
  var PHOTO_CACHE = 'pt-corpus-v1-photos';
  var TIMELINE_CACHE = 'pt-corpus-v1-timeline-md';
  var META_KEY = 'pt-offline-corpus-meta';
  var SSR_PREFIX = '/__pt-ssr__/';
  var BODY_MARKER = '<!--RELAY_SSR_BODY-->';

  function emit(detail) {
    try {
      global.dispatchEvent(new CustomEvent('pt-offline-corpus', { detail: detail || {} }));
    } catch (_) {}
  }

  function readMeta() {
    try {
      var raw = global.localStorage.getItem(META_KEY);
      if (!raw) return {};
      return JSON.parse(raw) || {};
    } catch (_) {
      return {};
    }
  }

  function writeMeta(patch) {
    var cur = readMeta();
    for (var k in patch) {
      if (Object.prototype.hasOwnProperty.call(patch, k)) cur[k] = patch[k];
    }
    try {
      global.localStorage.setItem(META_KEY, JSON.stringify(cur));
    } catch (_) {}
    emit({ type: 'meta', meta: cur });
    return cur;
  }

  function u8ToString(u8) {
    if (typeof TextDecoder !== 'undefined') return new TextDecoder('utf-8').decode(u8);
    var s = '';
    for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]);
    return s;
  }

  function parseTar(buffer) {
    var view = new Uint8Array(buffer);
    var out = [];
    var offset = 0;
    while (offset + 512 <= view.length) {
      var header = view.subarray(offset, offset + 512);
      offset += 512;
      var nameBytes = header.subarray(0, 100);
      var nameEnd = nameBytes.indexOf(0);
      var name = u8ToString(nameBytes.subarray(0, nameEnd < 0 ? 100 : nameEnd)).trim();
      if (!name) break;
      var sizeOct = u8ToString(header.subarray(124, 136)).replace(/\0/g, '').trim();
      var size = parseInt(sizeOct, 8) || 0;
      var typeFlag = header[156];
      var isFile = typeFlag === 0 || typeFlag === 48; // '\0' or '0'
      var data = view.subarray(offset, offset + size);
      offset += Math.ceil(size / 512) * 512;
      if (isFile && name.indexOf('..') < 0) {
        out.push({ name: name.replace(/^\.\//, ''), bytes: data.slice() });
      }
    }
    return out;
  }

  async function gunzipToBuffer(blob) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('DecompressionStream unavailable');
    }
    var stream = blob.stream().pipeThrough(new DecompressionStream('gzip'));
    var ab = await new Response(stream).arrayBuffer();
    return ab;
  }

  async function clearCache(name) {
    try {
      await caches.delete(name);
    } catch (_) {}
  }

  function ssrCacheUrl(relUnderSites) {
    var rel = String(relUnderSites || '').replace(/^\/+/, '');
    return new URL(SSR_PREFIX + rel, global.location.origin).href;
  }

  async function putText(cache, url, text, type) {
    await cache.put(
      url,
      new Response(text, {
        status: 200,
        headers: {
          'Content-Type': type || 'text/plain; charset=utf-8',
          'x-pt-corpus': '1',
        },
      }),
    );
  }

  async function putBytes(cache, url, bytes, type) {
    await cache.put(
      url,
      new Response(bytes, {
        status: 200,
        headers: {
          'Content-Type': type || 'application/octet-stream',
          'x-pt-corpus': '1',
        },
      }),
    );
  }

  function guessType(name) {
    var n = name.toLowerCase();
    if (n.endsWith('.html')) return 'text/html; charset=utf-8';
    if (n.endsWith('.json')) return 'application/json; charset=utf-8';
    if (n.endsWith('.md') || n.endsWith('.mdx')) return 'text/markdown; charset=utf-8';
    if (n.endsWith('.png')) return 'image/png';
    if (n.endsWith('.jpg') || n.endsWith('.jpeg')) return 'image/jpeg';
    if (n.endsWith('.webp')) return 'image/webp';
    if (n.endsWith('.gif')) return 'image/gif';
    if (n.endsWith('.svg')) return 'image/svg+xml';
    return 'application/octet-stream';
  }

  /**
   * Install SSR pack tarball. Entries are `paradigmthreat.net/...` from pack script.
   */
  async function installSsrPack(packUrl, onProgress) {
    emit({ type: 'progress', kind: 'ssr', phase: 'fetch', pct: 0 });
    var res = await fetch(packUrl, { cache: 'no-cache', credentials: 'same-origin' });
    if (!res.ok) throw new Error('SSR pack HTTP ' + res.status);
    var blob = await res.blob();
    emit({ type: 'progress', kind: 'ssr', phase: 'unpack', pct: 20 });
    var tarBuf = await gunzipToBuffer(blob);
    var files = parseTar(tarBuf);
    await clearCache(SSR_CACHE);
    var cache = await caches.open(SSR_CACHE);
    var host = '';
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      var parts = f.name.split('/');
      if (!host && parts.length) host = parts[0];
      var rel = 'sites/' + f.name;
      var url = ssrCacheUrl(rel);
      var text = u8ToString(f.bytes);
      await putText(cache, url, text, guessType(f.name));
      if (onProgress) onProgress(i + 1, files.length);
      if (i % 25 === 0) {
        emit({
          type: 'progress',
          kind: 'ssr',
          phase: 'store',
          pct: 20 + Math.floor((70 * (i + 1)) / Math.max(files.length, 1)),
          done: i + 1,
          total: files.length,
        });
      }
    }
    var meta = writeMeta({
      ssrInstalled: true,
      ssrHost: host || 'paradigmthreat.net',
      ssrPrefix: 'sites/' + (host || 'paradigmthreat.net') + '/',
      ssrFileCount: files.length,
      ssrInstalledAt: new Date().toISOString(),
      ssrPackUrl: packUrl,
    });
    emit({ type: 'progress', kind: 'ssr', phase: 'done', pct: 100 });
    return meta;
  }

  async function installMdTar(packUrl, onProgress) {
    emit({ type: 'progress', kind: 'md', phase: 'fetch', pct: 0 });
    var res = await fetch(packUrl, { cache: 'no-cache', credentials: 'same-origin' });
    if (!res.ok) throw new Error('MD pack HTTP ' + res.status);
    var blob = await res.blob();
    var tarBuf = await gunzipToBuffer(blob);
    var files = parseTar(tarBuf);
    await clearCache(MD_CACHE);
    var cache = await caches.open(MD_CACHE);
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      var path = '/' + f.name.replace(/^\/+/, '');
      var url = new URL(path, global.location.origin).href;
      await putText(cache, url, u8ToString(f.bytes), guessType(f.name));
      if (onProgress) onProgress(i + 1, files.length);
    }
    return writeMeta({
      mdInstalled: true,
      mdFileCount: files.length,
      mdInstalledAt: new Date().toISOString(),
      mdPackUrl: packUrl,
    });
  }

  async function installPhotoManifest(manifestUrl, onProgress) {
    emit({ type: 'progress', kind: 'photos', phase: 'fetch', pct: 0 });
    var res = await fetch(manifestUrl, { cache: 'no-cache', credentials: 'same-origin' });
    if (!res.ok) throw new Error('Photo manifest HTTP ' + res.status);
    var man = await res.json();
    var paths = man.paths || man.images || [];
    if (!paths.length) throw new Error('Photo manifest empty');
    if (global.navigator && global.navigator.storage && global.navigator.storage.persist) {
      try {
        await global.navigator.storage.persist();
      } catch (_) {}
    }
    if (global.navigator && global.navigator.storage && global.navigator.storage.estimate) {
      var est = await global.navigator.storage.estimate();
      var need = man.approxBytes || 0;
      if (need && est.quota && est.usage != null && est.quota - est.usage < need) {
        throw new Error('Not enough storage for photo pack (~' + Math.ceil(need / 1e6) + ' MB)');
      }
    }
    await clearCache(PHOTO_CACHE);
    var cache = await caches.open(PHOTO_CACHE);
    var ok = 0;
    var concurrency = 6;
    var idx = 0;
    async function worker() {
      while (idx < paths.length) {
        var i = idx++;
        var p = typeof paths[i] === 'string' ? paths[i] : paths[i].path;
        if (!p) continue;
        var path = p.charAt(0) === '/' ? p : '/' + p;
        try {
          var r = await fetch(path, { cache: 'no-cache', credentials: 'same-origin' });
          if (r.ok) {
            await cache.put(new URL(path, global.location.origin).href, r.clone());
            ok++;
          }
        } catch (_) {}
        if (onProgress) onProgress(i + 1, paths.length);
        emit({
          type: 'progress',
          kind: 'photos',
          phase: 'store',
          pct: Math.floor((100 * (i + 1)) / paths.length),
          done: i + 1,
          total: paths.length,
        });
      }
    }
    var jobs = [];
    for (var c = 0; c < concurrency; c++) jobs.push(worker());
    await Promise.all(jobs);
    return writeMeta({
      photosInstalled: true,
      photoCount: ok,
      photosInstalledAt: new Date().toISOString(),
      photoManifestUrl: manifestUrl,
    });
  }

  async function installTimelineMd(packUrl, onProgress) {
    emit({ type: 'progress', kind: 'timeline', phase: 'fetch', pct: 0 });
    var res = await fetch(packUrl, { cache: 'no-cache', credentials: 'same-origin' });
    if (!res.ok) throw new Error('Timeline pack HTTP ' + res.status);
    var blob = await res.blob();
    var tarBuf = await gunzipToBuffer(blob);
    var files = parseTar(tarBuf);
    await clearCache(TIMELINE_CACHE);
    var cache = await caches.open(TIMELINE_CACHE);
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      var path = '/' + f.name.replace(/^\/+/, '');
      var url = new URL(path, global.location.origin).href;
      await putText(cache, url, u8ToString(f.bytes), guessType(f.name));
      if (onProgress) onProgress(i + 1, files.length);
      if (i % 25 === 0) {
        emit({
          type: 'progress',
          kind: 'timeline',
          phase: 'store',
          pct: Math.floor((100 * (i + 1)) / Math.max(files.length, 1)),
          done: i + 1,
          total: files.length,
        });
      }
    }
    return writeMeta({
      timelineInstalled: true,
      timelineFileCount: files.length,
      timelineInstalledAt: new Date().toISOString(),
      timelinePackUrl: packUrl,
    });
  }

  async function clearAll() {
    await clearCache(SSR_CACHE);
    await clearCache(MD_CACHE);
    await clearCache(PHOTO_CACHE);
    await clearCache(TIMELINE_CACHE);
    try {
      global.localStorage.removeItem(META_KEY);
    } catch (_) {}
    emit({ type: 'cleared' });
  }

  async function fetchJson(url) {
    var r = await fetch(url, { cache: 'no-cache', credentials: 'same-origin' });
    if (!r.ok) throw new Error('HTTP ' + r.status + ' for ' + url);
    return r.json();
  }

  async function fetchManifest() {
    var urls = ['/offline/ssr-pack-manifest.json', '/offline/ssr-pack-manifest.tip.json'];
    for (var i = 0; i < urls.length; i++) {
      try {
        var r = await fetch(urls[i], { cache: 'no-cache', credentials: 'same-origin' });
        if (r.ok) return await r.json();
      } catch (_) {}
    }
    return null;
  }

  /** Page-side corpus installer. SW reads Cache Storage names below. */
  global.PtOfflineCorpus = {
    SSR_CACHE: SSR_CACHE,
    MD_CACHE: MD_CACHE,
    PHOTO_CACHE: PHOTO_CACHE,
    TIMELINE_CACHE: TIMELINE_CACHE,
    SSR_PREFIX: SSR_PREFIX,
    BODY_MARKER: BODY_MARKER,
    readMeta: readMeta,
    writeMeta: writeMeta,
    installSsrPack: installSsrPack,
    installMdTar: installMdTar,
    installPhotoManifest: installPhotoManifest,
    installTimelineMd: installTimelineMd,
    clearAll: clearAll,
    fetchManifest: fetchManifest,
    fetchJson: fetchJson,
    ssrCacheUrl: ssrCacheUrl,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
