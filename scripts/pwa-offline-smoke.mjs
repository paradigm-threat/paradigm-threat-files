#!/usr/bin/env node
/**
 * Browser check for the offline worker: a visited page reloads offline,
 * an unvisited URL shows offline.html, and coming back online does not unload.
 *
 * Serves the worker and a tiny page on 127.0.0.1 (a secure context). Does not
 * need the park gateway. Header no-cache is covered by scripts/check-pwa-safe.mjs
 * plus get.cs; this proves the worker in Chrome.
 */
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const MD_BODY = 'alpha markdown body for offline match'

const FILES = {
  '/sw.js': ['text/javascript; charset=utf-8', readFileSync(join(root, 'sw.js'))],
  '/manifest.json': ['application/manifest+json', readFileSync(join(root, 'manifest.json'))],
  '/offline.html': ['text/html; charset=utf-8', readFileSync(join(root, 'offline.html'))],
  '/icon-192.png': ['image/png', readFileSync(join(root, 'icon-192.png'))],
  '/icon-512.png': ['image/png', readFileSync(join(root, 'icon-512.png'))],
  '/apple-touch-icon.png': ['image/png', readFileSync(join(root, 'apple-touch-icon.png'))],
  '/favicon.ico': ['image/x-icon', readFileSync(join(root, 'favicon.ico'))],
  '/site/favicon.svg': ['image/svg+xml', readFileSync(join(root, 'site/favicon.svg'))],
  '/hooks/client/native/park-host-common.js': [
    'text/javascript; charset=utf-8',
    readFileSync(join(root, 'hooks/client/native/park-host-common.js')),
  ],
  '/hooks/client/native/offlineCorpus.js': [
    'text/javascript; charset=utf-8',
    readFileSync(join(root, 'hooks/client/native/offlineCorpus.js')),
  ],
}

const VISITED = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Visited article</title>
</head>
<body>
<div class="pt-shell" data-site-navbar="true">
<h1 id="article">Visited article stays offline</h1>
</div>
<script src="/hooks/client/native/park-host-common.js"></script>
</body>
</html>`

function start() {
  let accept = true
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      if (!accept) {
        req.socket.destroy()
        return
      }
      const path = (req.url || '/').split('?')[0]
      if (path === '/visited-article') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' })
        res.end(VISITED)
        return
      }
      if (path === '/sample.md') {
        res.writeHead(200, { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'no-cache' })
        res.end(MD_BODY)
        return
      }
      const hit = FILES[path]
      if (!hit) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
        res.end('missing')
        return
      }
      res.writeHead(200, { 'Content-Type': hit[0], 'Cache-Control': 'no-cache' })
      res.end(hit[1])
    })
    server.listen(0, '127.0.0.1', () => resolve({
      server,
      setAccept(next) { accept = next },
    }))
  })
}

async function main() {
  const started = await start()
  const server = started.server
  const addr = server.address()
  const base = 'http://127.0.0.1:' + addr.port
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext()
  const page = await context.newPage()
  page.on('pageerror', (err) => console.error('PAGEERROR', err.message))
  await page.addInitScript(() => {
    window.__ptE2eSession = 'e2e-' + Math.random().toString(36).slice(2, 10)
    window.__ptE2eEvents = []
    window.addEventListener('beforeunload', () => window.__ptE2eEvents.push('beforeunload'))
    window.addEventListener('offline', () => window.__ptE2eEvents.push('offline'))
    window.addEventListener('online', () => window.__ptE2eEvents.push('online'))
  })

  try {
    await page.goto(base + '/visited-article', { waitUntil: 'domcontentloaded', timeout: 20000 })
    await page.waitForFunction(
      () => navigator.serviceWorker && navigator.serviceWorker.ready,
      { timeout: 20000 },
    )
    await page.evaluate(() => navigator.serviceWorker.ready)
    const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href')
    if (manifestHref !== '/manifest.json') {
      throw new Error('manifest link is ' + manifestHref)
    }

    await page.reload({ waitUntil: 'domcontentloaded', timeout: 20000 })
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null, { timeout: 20000 })
    await expectText(page, '#article', 'Visited article stays offline')

    const mdOnline = await page.evaluate(async () => {
      const res = await fetch('/sample.md?v=1')
      return res.text()
    })
    if (mdOnline !== MD_BODY) throw new Error('online markdown mismatch: ' + mdOnline)
    await page.waitForTimeout(400)

    const icon = await page.request.get(base + '/icon-192.png')
    if (icon.status() !== 200) throw new Error('icon-192 status ' + icon.status())
    const icon512 = await page.request.get(base + '/icon-512.png')
    if (icon512.status() !== 200) throw new Error('icon-512 status ' + icon512.status())

    await context.setOffline(true)
    started.setAccept(false)
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 20000 })
    await expectText(page, '#article', 'Visited article stays offline')

    const mdOffline = await page.evaluate(async () => {
      const res = await fetch('/sample.md?v=2')
      return res.text()
    })
    if (mdOffline !== MD_BODY) throw new Error('offline markdown missed ?v= bust: ' + mdOffline)

    await page.goto(base + '/never-opened', { waitUntil: 'domcontentloaded', timeout: 20000 })
    const offlineText = await page.locator('body').innerText()
    if (!offlineText.includes('Pages you already opened are still available')) {
      throw new Error('unvisited URL did not show offline page: ' + offlineText.slice(0, 200))
    }

    // Seed SSR corpus (shell + body) and prove offline compose for a cold path.
    await page.evaluate(async () => {
      const origin = location.origin
      const prefix = origin + '/__pt-ssr__/sites/paradigmthreat.net/'
      const cache = await caches.open('pt-corpus-v1-ssr')
      await cache.put(
        prefix + '_shell.html',
        new Response('<!DOCTYPE html><html><body><main><!--RELAY_SSR_BODY--></main></body></html>', {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        }),
      )
      await cache.put(
        prefix + 'corpus-smoke.body.html',
        new Response('<h1 id="corpus">SSR corpus body</h1>', {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        }),
      )
    })
    await page.goto(base + '/corpus-smoke', { waitUntil: 'domcontentloaded', timeout: 20000 })
    await expectText(page, '#corpus', 'SSR corpus body')

    await page.goto(base + '/visited-article', { waitUntil: 'domcontentloaded', timeout: 20000 })
    const before = await page.evaluate(() => ({
      session: window.__ptE2eSession,
      events: window.__ptE2eEvents.slice(),
    }))
    started.setAccept(true)
    await context.setOffline(false)
    await page.waitForTimeout(1500)
    const after = await page.evaluate(() => ({
      session: window.__ptE2eSession,
      events: window.__ptE2eEvents.slice(),
      title: document.querySelector('#article') ? document.querySelector('#article').textContent : '',
    }))
    if (after.session !== before.session) throw new Error('document session changed when the network returned')
    if (after.events.includes('beforeunload')) throw new Error('document unloaded when the network returned')
    if (!after.events.includes('online')) throw new Error('did not observe online: ' + after.events.join(','))
    if (after.title !== 'Visited article stays offline') throw new Error('article missing after online')

    const last = await page.evaluate(() => localStorage.getItem('pt-last-read-path'))
    if (last !== '/visited-article') throw new Error('last-read path is ' + last)

    console.log('OK  offline reload, SSR corpus compose, unvisited fallback, no unload on online')
  } finally {
    await browser.close()
    await new Promise((resolve) => server.close(resolve))
  }
}

async function expectText(page, selector, text) {
  const got = await page.locator(selector).innerText()
  if (got !== text) throw new Error(selector + ' was ' + JSON.stringify(got))
}

main().catch((err) => {
  console.error('FAIL', err)
  process.exit(1)
})
