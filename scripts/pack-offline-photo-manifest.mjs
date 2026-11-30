#!/usr/bin/env node
/**
 * Build offline/photo-pack-manifest.json — path list for optional photo pack.
 * Photos stay on the content tip; the PWA fetches each path after confirm + persist.
 *
 * Usage: node scripts/pack-offline-photo-manifest.mjs [--root <repo>] [--out <json>]
 */
import { writeFileSync, statSync } from 'node:fs'
import { join, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const here = dirname(fileURLToPath(import.meta.url))
let root = join(here, '..')
let out = join(root, 'offline', 'photo-pack-manifest.json')

const args = process.argv.slice(2)
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--root') root = args[++i]
  else if (args[i] === '--out') out = args[++i]
  else if (args[i] === '-h' || args[i] === '--help') {
    console.log('Usage: node scripts/pack-offline-photo-manifest.mjs [--root <repo>] [--out <json>]')
    process.exit(0)
  }
}

const find = spawnSync(
  'find',
  [
    root,
    '-type',
    'f',
    '(',
    '-iname',
    '*.png',
    '-o',
    '-iname',
    '*.jpg',
    '-o',
    '-iname',
    '*.jpeg',
    '-o',
    '-iname',
    '*.webp',
    '-o',
    '-iname',
    '*.gif',
    '-o',
    '-iname',
    '*.avif',
    '-o',
    '-iname',
    '*.svg',
    ')',
    '!',
    '-path',
    '*/.git/*',
    '!',
    '-path',
    '*/.relay/*',
    '!',
    '-path',
    '*/node_modules/*',
    '!',
    '-path',
    '*/.next/*',
    '!',
    '-path',
    '*/.vercel/*',
    '!',
    '-path',
    '*/.venv*',
  ],
  { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
)
if (find.status !== 0) {
  console.error(find.stderr || 'find failed')
  process.exit(1)
}

const paths = []
let approxBytes = 0
for (const abs of find.stdout.split('\n').filter(Boolean).sort()) {
  const rel = relative(root, abs).split('\\').join('/')
  if (!rel || rel.startsWith('..')) continue
  // Skip tiny PWA chrome icons already in the shell precache.
  if (
    rel === 'icon-192.png' ||
    rel === 'icon-512.png' ||
    rel === 'apple-touch-icon.png' ||
    rel === 'favicon.ico'
  ) {
    continue
  }
  try {
    approxBytes += statSync(abs).size
  } catch {
    continue
  }
  paths.push('/' + rel)
}

const tip = spawnSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' })
const contentTip = tip.status === 0 ? tip.stdout.trim() : ''
const now = spawnSync('bash', ['-lc', 'TZ=America/New_York date +%Y-%m-%d'], {
  encoding: 'utf8',
}).stdout.trim()

const manifest = {
  schema: 'pt.offline-photo-pack.v1',
  sourceRepo: 'paradigm-threat-files',
  contentTip,
  approxBytes,
  fileCount: paths.length,
  generated: now,
  notes:
    'Optional photo pack. Fetches each path from the content tip after navigator.storage.persist(). Video excluded.',
  paths,
}

writeFileSync(out, JSON.stringify(manifest, null, 2) + '\n')
console.log(
  '[pack-offline-photos]',
  out,
  paths.length,
  'files',
  '~' + Math.round(approxBytes / 1e6) + ' MB',
)
