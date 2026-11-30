import { markdownHtmlFromGetContext } from '@relay/md';
import { ssrClientHookFromGetContext } from '@relay/ssr';
import { pinnedPrefix } from '@relay/web-assets';
import { queryWidth, optimizeRasterFromGetContext } from '@relay/image';
import { resolveIpfsFromGetContext, fetchIpfsBytesFromGetContext } from '@relay/ipfs';

function wantsSiteShell(ctx) {
  try { if (ctx.embedMarkdownRequest === true) return true; } catch (e) {}
  try { if (ctx.siteShellRequest === true) return true; } catch (e) {}
  return false;
}

function isAssetStatusFile(file) {
  if (file === null) return false;
  try {
    var ct = file.contentType;
    if (typeof ct !== 'string') return false;
    if (ct.indexOf('application/vnd.relay.asset-status') >= 0) return true;
  } catch (e) {}
  return false;
}

function relPathOf(ctx) {
  try {
    var rel = ctx.relPath;
    if (typeof rel === 'string') return rel;
  } catch (e) {}
  return '';
}

// sw.js and manifest.json must not sit in the hour-long blob cache, and a
// browser navigation must not turn them into the site shell.
// offline.html is a static fallback file, not a markdown route.
function pwaShellFile(ctx, next) {
  var rel = relPathOf(ctx);
  if (rel === 'offline.html' || rel === '/offline.html') {
    return next();
  }
  // Tip-hosted offline pack pointers / manifests (gzip archives are binary next()).
  var offlineRel = rel.charAt(0) === '/' ? rel.slice(1) : rel;
  if (
    offlineRel === 'offline/ssr-pack-manifest.json' ||
    offlineRel === 'offline/ssr-pack-manifest.tip.json' ||
    offlineRel === 'offline/md-pack-manifest.json' ||
    offlineRel === 'offline/photo-pack-manifest.json' ||
    offlineRel === 'offline/timeline-pack-manifest.json'
  ) {
    var manFile = next();
    if (manFile === null) return null;
    var manStatus = 200;
    try {
      var mst = manFile.status;
      if (typeof mst === 'number') manStatus = mst;
    } catch (e) {}
    if (manStatus !== 200) return manFile;
    var manBody = '';
    try {
      manBody = manFile.bodyUtf8;
    } catch (e) {
      return manFile;
    }
    if (typeof manBody !== 'string') return manFile;
    var manHeaders = {};
    manHeaders['Cache-Control'] = 'no-cache';
    return {
      kind: 'file',
      contentType: 'application/json; charset=utf-8',
      bodyUtf8: manBody,
      headers: manHeaders,
    };
  }
  var contentType = '';
  if (rel === 'sw.js' || rel === '/sw.js') {
    contentType = 'text/javascript; charset=utf-8';
  } else if (rel === 'manifest.json' || rel === '/manifest.json') {
    contentType = 'application/manifest+json';
  } else {
    return null;
  }
  var file = next();
  if (file === null) return null;
  var status = 200;
  try {
    var st = file.status;
    if (typeof st === 'number') status = st;
  } catch (e) {}
  if (status !== 200) return file;
  var body = '';
  try {
    body = file.bodyUtf8;
  } catch (e) {
    return file;
  }
  if (typeof body !== 'string') return file;
  var headers = {};
  headers['Cache-Control'] = 'no-cache';
  return {
    kind: 'file',
    contentType: contentType,
    bodyUtf8: body,
    headers: headers,
  };
}

export default function run(ctx, next) {
  var pwa = pwaShellFile(ctx, next);
  if (pwa !== null) { return pwa; }

  if (wantsSiteShell(ctx)) {
    var ssr = ssrClientHookFromGetContext(ctx, { clientHookPath: "hooks/client/get.jsx" });
    if (ssr !== null) { return ssr; }
    // SSR miss: return next(). Gateway may still try static @relay/md on Accept-only
    // (markdownHtmlRequest) — that path is repo-optional, not site chrome.
    return next();
  }

  var html = markdownHtmlFromGetContext(ctx);
  if (html !== null) { return html; }

  // Fat repo: Git binaries at public paths first. Never use legacy "inline"
  // relay-ipfs-v1 stubs at .png/.jpg paths — IPFS index is assets.manifest.json
  // (and optional .relay/assets/*.ipfs), not text files with media extensions.
  // optimizeRaster requires opts.width — a bare ctx call always returns null.
  var maxW = queryWidth(ctx);
  if (maxW !== null) {
    var optimized = optimizeRasterFromGetContext(ctx, null, { width: maxW });
    if (optimized !== null) { return optimized; }
  }

  var ipfsOpts = { sources: ["manifest"], manifestPath: "assets.manifest.json" };
  if (maxW !== null) {
    var bytes = fetchIpfsBytesFromGetContext(ctx, ipfsOpts);
    if (bytes !== null && !isAssetStatusFile(bytes)) {
      var webp = optimizeRasterFromGetContext(ctx, bytes, { width: maxW });
      if (webp !== null) { return webp; }
    }
  }

  var file = resolveIpfsFromGetContext(ctx, ipfsOpts);
  if (file !== null && !isAssetStatusFile(file)) { return file; }

  return next();
}
