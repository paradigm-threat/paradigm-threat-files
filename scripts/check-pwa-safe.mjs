#!/usr/bin/env node
/**
 * Lock the Relay offline worker so it cannot grow back into the old Next PWA:
 * no surprise reload, no skipWaiting, no dead files/gitlab hosts.
 */
import { readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

function read(rel) {
  return readFileSync(join(root, rel), 'utf8')
}

function fail(msg) {
  console.error('ERROR: ' + msg)
  process.exitCode = 1
}

const sw = read('sw.js')
const host = read('hooks/client/native/park-host-common.js')
const corpus = read('hooks/client/native/offlineCorpus.js')
const getCs = read('hooks/server/get.cs')
const manifest = JSON.parse(read('manifest.json'))
const offline = read('offline.html')
const offlineDoc = existsSync(join(root, 'docs/OFFLINE_CORPUS.md'))
  ? read('docs/OFFLINE_CORPUS.md')
  : ''

for (const banned of ['location.reload', 'files.paradigmthreat.net', 'gitlab.io', 'skipWaiting', 'clients.claim']) {
  if (sw.includes(banned)) fail('sw.js contains ' + banned)
}

if (!sw.includes('networkFirst')) fail('sw.js missing networkFirst')
if (!sw.includes('/offline.html')) fail('sw.js missing offline fallback')
if (!sw.includes('pt-offline-v1-pages')) fail('sw.js missing page cache')
if (!sw.includes("searchParams.delete('v')")) fail('sw.js must ignore markdown ?v= on cache match')
if (!sw.includes("cache: 'no-cache'")) fail('sw.js must revalidate with the network')
if (!sw.includes('<!--RELAY_SSR_BODY-->')) fail('sw.js must compose on RELAY_SSR_BODY marker')
if (!sw.includes('composeFromSsrCorpus')) fail('sw.js must compose SSR corpus offline')
if (!sw.includes('pt-corpus-v1-ssr')) fail('sw.js missing SSR corpus cache name')
if (!sw.includes('pt-corpus-v1-md')) fail('sw.js missing md corpus cache name')
if (!sw.includes('pt-corpus-v1-photos')) fail('sw.js missing photo corpus cache name')
if (!sw.includes('_shell.html')) fail('sw.js must load SSR shell')
if (!sw.includes('.body.html')) fail('sw.js must map navigations to body fragments')
// Do not precache every composed document as its own full HTML blob.
if (/PRECACHE\s*=\s*\[[^\]]*https?:\/\//.test(sw)) {
  fail('sw.js must not precache absolute page URLs')
}
if ((sw.match(/\.body\.html/g) || []).length < 1) fail('sw.js body fragment mapping missing')

if (!host.includes(".register('/sw.js'")) fail('park-host-common.js must register /sw.js')
if (!host.includes("href: '/manifest.json'")) fail('park-host must link /manifest.json')
if (!host.includes("href: '/site/favicon.svg'")) fail('park-host must link /site/favicon.svg')
if (!host.includes('offlineCorpus.js')) fail('park-host must load offlineCorpus.js')
if (host.includes('site.webmanifest')) fail('park-host still links site.webmanifest')
if (host.includes('favicon-32x32.png') || host.includes('favicon-16x16.png')) {
  fail('park-host still links missing 16/32 favicons')
}
if (!host.includes('pt-last-read-path')) fail('park-host must remember the last article')
if (!host.includes('display-mode: standalone')) fail('park-host must resume last article only when installed')

if (!corpus.includes('installSsrPack')) fail('offlineCorpus.js missing installSsrPack')
if (!corpus.includes('installMdTar')) fail('offlineCorpus.js missing installMdTar')
if (!corpus.includes('installPhotoManifest')) fail('offlineCorpus.js missing installPhotoManifest')
if (!corpus.includes('<!--RELAY_SSR_BODY-->')) fail('offlineCorpus.js must know RELAY_SSR_BODY')
if (!corpus.includes('navigator.storage.persist')) fail('offlineCorpus.js must request persistent storage for photos')

if (!getCs.includes("headers['Cache-Control'] = 'no-cache'")) fail('get.cs must set Cache-Control no-cache')
if (!getCs.includes("rel === 'sw.js'")) fail('get.cs must special-case sw.js')
if (!getCs.includes("rel === 'manifest.json'")) fail('get.cs must special-case manifest.json')
if (!getCs.includes("rel === 'offline.html'")) fail('get.cs must serve offline.html as a file')
if (!getCs.includes('application/manifest+json')) fail('get.cs must set the manifest content type')

if (manifest.start_url !== '/') fail('manifest start_url must be /')
if (manifest.scope !== '/') fail('manifest scope must be /')
if (manifest.display !== 'standalone') fail('manifest display must be standalone')
if (manifest.theme_color !== '#0D0505') fail('manifest theme_color')
if (manifest.background_color !== '#0D0505') fail('manifest background_color')
if (JSON.stringify(manifest).includes('pwa=1')) fail('manifest must not use the old ?pwa=1 start')
if (JSON.stringify(manifest).includes('maskable')) fail('manifest icons must not claim maskable')
const icons = manifest.icons || []
if (icons.length < 2) fail('manifest needs 192 and 512 icons')
for (const icon of icons) {
  if (icon.purpose !== 'any') fail('icon purpose must be any: ' + icon.src)
}

if (!offline.includes('#0D0505')) fail('offline.html background')
if (!offline.includes('Pages you already opened are still available')) fail('offline.html copy')
if (!offline.includes('href="/"')) fail('offline.html home link')
if (!offline.includes('Download articles')) fail('offline.html must offer SSR pack download')
if (!offline.includes('offlineCorpus.js')) fail('offline.html must load offlineCorpus.js')
if (!offline.includes('Also download photos')) fail('offline.html must offer photo pack')
if (!offline.includes('Also download markdown')) fail('offline.html must offer md pack')

if (!offlineDoc) fail('missing docs/OFFLINE_CORPUS.md')
if (!offlineDoc.includes('relay-ssr-cache')) {
  fail('docs/OFFLINE_CORPUS.md must name relay-ssr-cache as SSR text pack SoT')
}
if (!offlineDoc.includes('sites/paradigmthreat.net/')) {
  fail('docs/OFFLINE_CORPUS.md must document the SSR prefix')
}

for (const rel of [
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png',
  'favicon.ico',
  'sw.js',
  'manifest.json',
  'offline.html',
  'hooks/client/native/offlineCorpus.js',
  'offline/ssr-pack-manifest.tip.json',
  'offline/photo-pack-manifest.json',
  'offline/md-pack-manifest.json',
  'offline/timeline-pack-manifest.json',
]) {
  const path = join(root, rel)
  if (!existsSync(path)) fail('missing ' + rel)
  if (rel.endsWith('.png') || rel.endsWith('.ico') || rel.endsWith('.js') || rel.endsWith('.html')) {
    const head = readFileSync(path).subarray(0, 16).toString('utf8')
    if (head.startsWith('relay-ipfs-v1')) fail(rel + ' is an IPFS stub')
  }
}

const png192 = readFileSync(join(root, 'icon-192.png')).subarray(0, 8)
const png512 = readFileSync(join(root, 'icon-512.png')).subarray(0, 8)
const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
if (!png192.equals(pngSig)) fail('icon-192.png is not a PNG')
if (!png512.equals(pngSig)) fail('icon-512.png is not a PNG')

if (process.exitCode) process.exit(process.exitCode)
console.log('OK  Relay offline PWA guard')
