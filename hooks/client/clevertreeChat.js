/**
 * Load single Clevertree room + PT overlay SoT from clevertree.chat CDN.
 * Shared by ArticleTtsDock + ChatRoomLive (no duplicate UI).
 */
const BASE = 'https://api.clevertree.chat'
const SCRIPTS = [
  BASE + '/fronts/room/context-tags.js',
  BASE + '/fronts/room/channel-route.js',
  BASE + '/fronts/room/stream-playback.js',
  BASE + '/fronts/room/media-controller.js',
  BASE + '/fronts/room/ct-builtins.js',
  BASE + '/fronts/room/clevertree-room.js?v=chatif2',
  BASE + '/fronts/room/chat-launcher.js?v=chatif2',
  BASE + '/fronts/room/clevertree-ces.js',
  BASE + '/fronts/site-chrome/pt-bottom-overlay.js',
]
const STYLES = [
  BASE + '/fronts/room/tokens.css',
  BASE + '/fronts/room/clevertree-room.css?v=chatif2',
  BASE + '/fronts/site-chrome/pt-bottom-overlay.css',
]

let loadPromise = null
let topicsCache = null

function loadCss(href) {
  try {
    if (document.querySelector('link[data-ct-asset="' + href + '"]')) return
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    link.setAttribute('data-ct-asset', href)
    document.head.appendChild(link)
  } catch (e) {}
}

function loadScript(src) {
  return new Promise(function (resolve, reject) {
    try {
      const existing = document.querySelector('script[data-ct-asset="' + src + '"]')
      if (existing) {
        if (existing.getAttribute('data-loaded') === '1') {
          resolve()
          return
        }
        existing.addEventListener('load', function () {
          resolve()
        })
        existing.addEventListener('error', function () {
          reject(new Error(src))
        })
        return
      }
      const s = document.createElement('script')
      s.src = src
      s.async = false
      s.setAttribute('data-ct-asset', src)
      s.onload = function () {
        s.setAttribute('data-loaded', '1')
        resolve()
      }
      s.onerror = function () {
        reject(new Error(src))
      }
      document.head.appendChild(s)
    } catch (e) {
      reject(e)
    }
  })
}

export function ensureClevertreeAssets() {
  if (typeof document === 'undefined') return Promise.resolve()
  if (loadPromise) return loadPromise
  for (let i = 0; i < STYLES.length; i++) loadCss(STYLES[i])
  loadPromise = Promise.resolve()
  for (let j = 0; j < SCRIPTS.length; j++) {
    ;(function (src) {
      loadPromise = loadPromise.then(function () {
        return loadScript(src)
      })
    })(SCRIPTS[j])
  }
  return loadPromise
}

function slugify(raw) {
  let s = String(raw || '')
    .trim()
    .toLowerCase()
  if (s.charAt(0) === '#') s = s.slice(1)
  s = s.split('/').join('-')
  let out = ''
  for (let i = 0; i < s.length; i++) {
    const ch = s.charAt(i)
    if (
      (ch >= 'a' && ch <= 'z') ||
      (ch >= '0' && ch <= '9') ||
      ch === '_' ||
      ch === '-'
    ) {
      out += ch
    } else {
      out += '-'
    }
  }
  while (out.indexOf('--') >= 0) out = out.split('--').join('-')
  while (out.charAt(0) === '-') out = out.slice(1)
  while (out.length && out.charAt(out.length - 1) === '-') out = out.slice(0, -1)
  if (out.length > 48) out = out.slice(0, 48)
  if (!out || out === 'general' || out === 'pt' || out === 'pt-general') return 'general'
  if (out.indexOf('pt-') === 0) {
    const rest = out.slice(3)
    return rest || 'general'
  }
  return out
}

export function topicIdFromSlug(slug, topics) {
  const key = slugify(slug)
  const list = topics && topics.topics ? topics.topics : []
  for (let i = 0; i < list.length; i++) {
    const row = list[i]
    if (!row) continue
    if (row.slug === key) return row.id
    const aliases = row.aliases || []
    for (let j = 0; j < aliases.length; j++) {
      if (slugify(aliases[j]) === key) return row.id
    }
  }
  return 0
}

/** Longest topics.json href prefix vs pathname. No match → null (not General). */
export function topicIdFromPath(pathname, topics) {
  const list = topics && topics.topics ? topics.topics : []
  let path = String(pathname || '/')
  try {
    path = decodeURIComponent(path)
  } catch (e) {}
  if (!path || path.charAt(0) !== '/') path = '/' + path
  if (path.length > 1 && path.charAt(path.length - 1) === '/') path = path.slice(0, -1)
  let bestId = null
  let bestLen = -1
  for (let i = 0; i < list.length; i++) {
    const row = list[i]
    if (!row || row.href == null) continue
    let href = String(row.href || '').trim()
    if (!href) continue
    if (href.charAt(0) !== '/') href = '/' + href
    if (href.length > 1 && href.charAt(href.length - 1) === '/') href = href.slice(0, -1)
    if (href === '/') continue
    if (path === href || path.indexOf(href + '/') === 0) {
      if (href.length > bestLen) {
        bestLen = href.length
        bestId = row.id
      }
    }
  }
  return bestId
}

function fetchTopicsUrl(url) {
  return fetch(url, { credentials: 'omit' }).then(function (r) {
    if (!r || !r.ok) throw new Error('topics')
    return r.json()
  })
}

export function loadTopics() {
  if (topicsCache) return Promise.resolve(topicsCache)
  const urls = [
    '/chat/topics.json',
    'https://clevertree.chat/fronts/site-chrome/pt-topics.json',
    'https://raw.githubusercontent.com/paradigm-threat/paradigm-threat-files/main/chat/topics.json',
  ]
  let chain = Promise.reject(new Error('start'))
  for (let i = 0; i < urls.length; i++) {
    ;(function (u) {
      chain = chain.catch(function () {
        return fetchTopicsUrl(u)
      })
    })(urls[i])
  }
  return chain
    .then(function (j) {
      topicsCache = j
      return j
    })
    .catch(function () {
      topicsCache = {
        schema: 'clevertree.chat-topics.v1',
        irc_channel: '#pt',
        topics: [{ id: 0, slug: 'general', title: 'General', href: '/' }],
      }
      return topicsCache
    })
}

export function openPtChat(opts) {
  opts = opts || {}
  return ensureClevertreeAssets()
    .then(function () {
      return loadTopics()
    })
    .then(function (index) {
      let topicId = opts.topicId
      if (topicId == null && opts.topicSlug) {
        topicId = topicIdFromSlug(opts.topicSlug, index)
      }
      if (topicId == null && typeof location !== 'undefined') {
        topicId = topicIdFromPath(location.pathname, index)
      }
      const openOpts = {
        channel: '#pt',
        title: opts.title || 'Paradigm Threat',
        topics: index.topics || [],
        siteOrigin: location.origin,
        apiBase: 'https://api.clevertree.chat',
        dock: 'fullscreen',
        noFab: true,
      }
      if (topicId != null && topicId !== '') openOpts.topicId = Number(topicId)
      const L = typeof window !== 'undefined' ? window.ClevertreeChatLauncher : null
      if (!L || !L.open) throw new Error('ClevertreeChatLauncher missing')
      L.open(openOpts)
    })
}

export function togglePtChat(opts) {
  return ensureClevertreeAssets().then(function () {
    const L = window.ClevertreeChatLauncher
    if (!L) return
    if (L.isOpen && L.isOpen()) {
      L.close()
      return
    }
    return openPtChat(opts)
  })
}

export function closePtChat() {
  return ensureClevertreeAssets().then(function () {
    if (window.ClevertreeChatLauncher) window.ClevertreeChatLauncher.close()
  })
}
