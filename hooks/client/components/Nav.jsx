import React, { useEffect } from 'react'
import { isClientLive } from '@clevertree/style-internal'
import ThemeToggle from 'hooks/client/components/ThemeToggle.jsx'
import FontToggle from 'hooks/client/components/FontToggle.jsx'
import DirNav from 'hooks/client/components/DirNav.jsx'
import DynamicIndex from 'hooks/client/components/DynamicIndex.jsx'
import {
  IconClock,
  IconClose,
  IconHeart,
  IconHome,
  IconMenu,
  IconRss,
  IconSearch,
  IconFilm,
  IconVideo,
} from 'hooks/client/components/Icons.jsx'
import { propOr, propStr } from 'hooks/client/propOr.jsx'
import { siteHref } from 'hooks/client/loadArticles.jsx'
import { archiveBannerHref } from 'hooks/client/legacyAppHref.js'
import { ensureNavMenu } from 'hooks/client/navMenu.js'

const WORDMARK_PATH = '/site/header.png'
const MARK_PATH = '/site/favicon.svg'
const FONT_STYLESHEET =
  'https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono:wght@400;500&family=Libre+Franklin:ital,wght@0,400;0,600;1,400&display=swap'

/** Glass + article font stacks + chrome toggles that must not use CleverScript setState.
 * (themed-styler cannot express backdrop-filter / data-font / dual-sheet icon swap.)
 * Tip light/dark rules must mirror css_for_web_system: base → prefers-color-scheme →
 * html.dark → html.light. Prefer <link rel="stylesheet"> in Nav over @import inside
 * <style> (blocks paint). Inactive-until-hydrated: host sets html[data-pt-hydrated];
 * .pt-client-only greys out (theme/font/hamburger). Primary <a> links must stay
 * clickable in SSR — below lg the desktop nav is display:none and the menu button
 * is disabled, so force-show the link row until hydrated. :disabled / aria-disabled
 * cover pre-host tips. */
function navChromeCss() {
  return (
    '.pt-site-nav{position:fixed!important;top:0;left:0;right:0;z-index:100;' +
    '-webkit-backdrop-filter:saturate(180%) blur(12px);backdrop-filter:saturate(180%) blur(12px);}' +
    '.pt-shell{padding-top:7.5rem;box-sizing:border-box;}' +
    // Select-all / copy: chrome out, article column in (mirrors Vercel globals.scss).
    'body{user-select:none;-webkit-user-select:none;}' +
    '.pt-article-body,.pt-article-body *,.pt-md,.pt-md *,.pt-deferred-md,.pt-deferred-md *,' +
    '.selectable-content,.selectable-content *{' +
    'user-select:text;-webkit-user-select:text;}' +
    'input,textarea,code,pre,pre *{user-select:text!important;-webkit-user-select:text!important;}' +
    '.pt-article-body{font-family:"EB Garamond",Georgia,serif;font-size:1.125rem;line-height:1.65;}' +
    // Native markdown images (no PopImage yet) must not blow past the column.
    '.pt-md img,.pt-deferred-md img,.pt-article-body img{max-width:100%!important;height:auto!important;display:block;margin-left:auto;margin-right:auto;}' +
    '.pt-column-main,.pt-article-body,.pt-deferred-md{overflow-x:hidden;max-width:100%;box-sizing:border-box;}' +
    // Narrow viewports: path on its own row so toolbar buttons cannot crush it.
    '@media (max-width: 1023px){' +
    '.pt-article-path{flex-basis:100%!important;max-width:100%;}' +
    '}' +
    'html[data-font="franklin"] .pt-article-body{font-family:"Libre Franklin",system-ui,sans-serif;font-size:1.05rem;}' +
    'html[data-font="mono"] .pt-article-body{font-family:"JetBrains Mono","Courier New",monospace;font-size:0.95rem;}' +
    '.pt-font-toggle{font-family:"EB Garamond",Georgia,serif;}' +
    'html[data-font="franklin"] .pt-font-toggle{font-family:"Libre Franklin",system-ui,sans-serif;}' +
    'html[data-font="mono"] .pt-font-toggle{font-family:"JetBrains Mono","Courier New",monospace;}' +
    // Dual-sheet triad (match css_for_web_system): base light → prefers-color-scheme
    // dark → html.dark force → html.light force. Do not rely on html.dark alone.
    '.pt-theme-icon-sun{display:none;}' +
    '.pt-theme-icon-moon{display:inline-flex;}' +
    '@media (prefers-color-scheme: dark){' +
    '.pt-theme-icon-sun{display:inline-flex;}' +
    '.pt-theme-icon-moon{display:none;}' +
    '}' +
    'html.dark .pt-theme-icon-sun{display:inline-flex;}' +
    'html.dark .pt-theme-icon-moon{display:none;}' +
    'html.light .pt-theme-icon-sun{display:none;}' +
    'html.light .pt-theme-icon-moon{display:inline-flex;}' +
    'html[data-pt-hydrated="0"] .pt-client-only,' +
    '.pt-client-only:disabled,' +
    '.pt-client-only[aria-disabled="true"]{' +
    'opacity:0.45;filter:grayscale(0.35);pointer-events:none;cursor:wait;' +
    '}' +
    // Pre-hydrate: compact SSR link strip for <lg only (desktop already has
    // .pt-nav-desktop via lg:). Forcing this strip at all widths stacked a second
    // full-width nav under the brand row and broke header width.
    'html[data-pt-hydrated="0"] .pt-nav-ssr-links{' +
    'display:flex!important;flex-wrap:wrap;align-items:center;gap:0.15rem;' +
    'width:100%;padding:0.15rem 0 0.35rem;}' +
    'html[data-pt-hydrated="0"] .pt-nav-ssr-links .pt-nav-link{' +
    'padding:0.35rem 0.55rem;font-size:0.8125rem;}' +
    '@media (min-width: 1024px){' +
    'html[data-pt-hydrated="0"] .pt-nav-ssr-links{display:none!important;}' +
    '}' +
    'html[data-pt-hydrated="1"] .pt-nav-ssr-links{display:none!important;}' +
    'html[data-pt-hydrated="0"] [data-pt-dirnav-ssr],' +
    'html[data-pt-hydrated="0"] [data-pt-changelog-ssr],' +
    'html[data-pt-hydrated="0"] [data-pt-autoindex-ssr]{' +
    'opacity:0.55;filter:grayscale(0.2);' +
    '}' +
    // Theme class collectors reuse layout classes; force them out of hit-testing.
    '[data-pt-gallery-css],[data-pt-share-css],[data-pt-toc-css],[data-pt-md-css],[data-pt-tts-css],[data-pt-back-top-css],[data-pt-dir-css]{' +
    'display:none!important;pointer-events:none!important;position:static!important;' +
    'width:0!important;height:0!important;overflow:hidden!important;margin:0!important;' +
    'padding:0!important;border:0!important;' +
    '}' +
    // Gallery CE host must not take `.pt-gallery` fullscreen styles (inner overlay owns them).
    'relay-image-gallery{display:contents!important;}' +
    'relay-image-gallery.pt-gallery{' +
    'position:static!important;inset:auto!important;background:transparent!important;' +
    'z-index:auto!important;display:contents!important;' +
    '}' +
    // Belt: if a host still carries theme overlay classes, keep it out of the paint path.
    'relay-image-gallery[hidden],relay-image-gallery:empty{display:none!important;}' +
    'relay-image-gallery:not(:defined){display:none!important;}' +
    'relay-image-gallery:defined{display:contents!important;}' +

    // Mobile drawer: always in DOM; open via data-pt-nav-open (no useState remount).
    '.pt-site-nav:not([data-pt-nav-open="1"]) .pt-nav-mobile{display:none!important;}' +
    '.pt-site-nav[data-pt-nav-open="1"] .pt-nav-mobile{display:block;}' +
    '.pt-nav-menu-close{display:none;}' +
    '.pt-site-nav[data-pt-nav-open="1"] .pt-nav-menu-close{display:inline-flex;}' +
    '.pt-site-nav[data-pt-nav-open="1"] .pt-nav-menu-open{display:none;}' +
    // Old-site parity: DirNav + On-this-page live inside the mobile drawer.
    '.pt-nav-mobile .pt-dir-nav{display:block!important;width:100%!important;max-width:100%;' +
    'max-height:none;position:static!important;top:auto;order:0;flex-shrink:0;' +
    'box-sizing:border-box;margin:0;}' +
    '.pt-nav-mobile .pt-toc-menu,.pt-nav-mobile .pt-toc{display:block!important;width:100%!important;' +
    'max-width:100%;max-height:40vh;position:static!important;top:auto;order:0;' +
    'box-sizing:border-box;margin:0;box-shadow:none;}' +
    '.pt-nav-mobile .pt-toc-empty{display:none!important;}' +
    // Column sidebars stay desktop-only (drawer owns them below lg).
    '@media (max-width: 1023px){' +
    '.pt-columns>.pt-dir-nav,.pt-columns>.pt-toc{display:none!important;}' +
    '}' +
    // Directory expand/collapse + file cap (themed-styler cannot emit [data-*] /
    // descendant selectors — class toggles mirror DynamicNav open/active states).
    '.pt-dir-kids{display:none;}' +
    '.pt-dir-kids-open{display:flex;flex-direction:column;}' +
    '[data-pt-open="1"]>.pt-dir-kids{display:flex;flex-direction:column;}' +
    '.pt-dir-chevron-open{display:none;}' +
    '.pt-dir-chevron-open-on{display:inline-flex;}' +
    '.pt-dir-chevron-closed{display:inline-flex;}' +
    '.pt-dir-chevron-closed-off{display:none;}' +
    '[data-pt-open="1"]>.pt-dir-row .pt-dir-chevron-open{display:inline-flex;}' +
    '[data-pt-open="1"]>.pt-dir-row .pt-dir-chevron-closed{display:none;}' +
    '.pt-dir-file-extra{display:none;}' +
    '[data-pt-showall="1"]>.pt-dir-kids>.pt-dir-file-extra{display:flex;}' +
    '[data-pt-showall="1"]>.pt-dir-kids>.pt-dir-showall{display:none;}' +
    '[data-pt-showall="1"]>.pt-dir-kids>.pt-dir-showfewer{display:block;}' +
    '.pt-toc-link[data-pt-toc-active="1"]{background-color:rgba(37,99,235,0.14);opacity:1;font-weight:700;}' +
    // Legacy archive banner (mirrors Vercel migration strip) — same dual-sheet triad.
    '.pt-legacy-banner{display:block;width:100%;box-sizing:border-box;' +
    'border-top:1px solid rgba(180,83,9,0.25);background:#fef3c7;color:#78350f;' +
    'padding:0.5rem 1rem;text-align:center;font-size:0.875rem;font-weight:500;' +
    'text-decoration:none;transition:background-color 0.15s ease;}' +
    '.pt-legacy-banner:hover{background:#fde68a;}' +
    '@media (prefers-color-scheme: dark){' +
    '.pt-legacy-banner{border-top-color:rgba(251,191,36,0.2);' +
    'background:rgba(69,26,3,0.8);color:#fffbeb;}' +
    '.pt-legacy-banner:hover{background:rgba(120,53,15,0.9);}' +
    '}' +
    'html.dark .pt-legacy-banner{border-top-color:rgba(251,191,36,0.2);' +
    'background:rgba(69,26,3,0.8);color:#fffbeb;}' +
    'html.dark .pt-legacy-banner:hover{background:rgba(120,53,15,0.9);}' +
    'html.light .pt-legacy-banner{border-top-color:rgba(180,83,9,0.25);' +
    'background:#fef3c7;color:#78350f;}' +
    'html.light .pt-legacy-banner:hover{background:#fde68a;}' +
    '.pt-legacy-banner-inner{display:inline-flex;flex-wrap:wrap;align-items:center;' +
    'justify-content:center;gap:0.35rem 0.4rem;}' +
    '.pt-legacy-banner-link{text-decoration:underline;text-underline-offset:2px;}' +
    // SSR-cache / no relay-ssr-theme: theme.yaml class rules never cascade. Keep
    // header chrome readable for crawlers + MCP browsers without the shell sheet.
    'body{margin:0;background-color:#f8fafc;color:#0f172a;' +
    'font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;line-height:1.5;}' +
    '@media (prefers-color-scheme: dark){body{background-color:#0f172a;color:#f8fafc;}}' +
    'html.dark body{background-color:#0f172a;color:#f8fafc;}' +
    'html.light body{background-color:#f8fafc;color:#0f172a;}' +
    '.pt-site-nav{width:100%;border-bottom:1px solid #e2e8f0;background-color:rgba(241,245,249,0.95);}' +
    '@media (prefers-color-scheme: dark){.pt-site-nav{border-bottom-color:#1e293b;background-color:rgba(15,23,42,0.95);}}' +
    'html.dark .pt-site-nav{border-bottom-color:#1e293b;background-color:rgba(15,23,42,0.95);}' +
    'html.light .pt-site-nav{border-bottom-color:#e2e8f0;background-color:rgba(241,245,249,0.95);}' +
    '.pt-nav-bar{position:relative;z-index:2;}' +
    '.pt-nav-inner{max-width:80rem;margin:0 auto;padding:0 1rem;display:flex;' +
    'align-items:center;justify-content:space-between;gap:0.75rem;min-height:4rem;box-sizing:border-box;}' +
    '@media (min-width:768px){.pt-nav-inner,.pt-nav-inner-md{min-height:5rem;}}' +
    '.pt-nav-brand-row{display:flex;align-items:center;gap:2rem;min-width:0;flex:1;}' +
    '.pt-brand,.pt-brand-link{display:inline-flex;align-items:center;min-width:0;flex-shrink:0;' +
    'text-decoration:none;color:#0f172a;font-weight:700;}' +
    '@media (prefers-color-scheme: dark){.pt-brand,.pt-brand-link{color:#f8fafc;}}' +
    'html.dark .pt-brand,html.dark .pt-brand-link{color:#f8fafc;}' +
    'html.light .pt-brand,html.light .pt-brand-link{color:#0f172a;}' +
    '.pt-brand-img{display:block;width:auto;height:auto;max-height:2.5rem;' +
    'max-width:min(28rem,70vw);object-fit:contain;flex-shrink:0;}' +
    '@media (min-width:768px){.pt-brand-img,.pt-brand-img-md{max-height:3.5rem;}}' +
    '.pt-brand-fallback{display:none;}' +
    '.pt-nav-desktop{display:none;align-items:center;gap:0.25rem;}' +
    '@media (min-width:1024px){.pt-nav-desktop,.lg\\:pt-nav-desktop-lg{display:flex!important;}}' +
    '.pt-nav-link{user-select:none;-webkit-user-select:none;display:inline-flex;align-items:center;' +
    'gap:0.5rem;padding:0.5rem 1rem;border-radius:0.5rem;font-size:0.875rem;font-weight:500;' +
    'text-decoration:none;color:#64748b;}' +
    '.pt-nav-link:hover{color:#0f172a;background-color:#ffffff;}' +
    '.pt-nav-link-active{background-color:#ffffff;color:#0f172a;}' +
    '@media (prefers-color-scheme: dark){' +
    '.pt-nav-link{color:#94a3b8;}' +
    '.pt-nav-link:hover{color:#f8fafc;background-color:#1e293b;}' +
    '.pt-nav-link-active{background-color:#1e293b;color:#f8fafc;}' +
    '}' +
    'html.dark .pt-nav-link{color:#94a3b8;}' +
    'html.dark .pt-nav-link:hover{color:#f8fafc;background-color:#1e293b;}' +
    'html.dark .pt-nav-link-active{background-color:#1e293b;color:#f8fafc;}' +
    'html.light .pt-nav-link{color:#64748b;}' +
    'html.light .pt-nav-link:hover{color:#0f172a;background-color:#ffffff;}' +
    'html.light .pt-nav-link-active{background-color:#ffffff;color:#0f172a;}' +
    '.pt-nav-link-mobile{padding:0.75rem 1rem;border-radius:0.75rem;font-size:1rem;}' +
    '.pt-nav-actions{display:flex;align-items:center;gap:0.5rem;flex-shrink:0;}' +
    '.pt-nav-actions-desktop{display:none;align-items:center;gap:0.5rem;}' +
    '@media (min-width:1024px){.pt-nav-actions-desktop,.lg\\:pt-nav-actions-desktop-lg{display:flex!important;}' +
    '.pt-nav-menu-btn,.lg\\:pt-nav-menu-btn-lg{display:none!important;}}' +
    '.pt-icon-btn{display:inline-flex;align-items:center;justify-content:center;' +
    'width:2.625rem;height:2.625rem;padding:0;box-sizing:border-box;border-radius:9999px;' +
    'border:1px solid #e2e8f0;background-color:#f1f5f9;color:#1e293b;cursor:pointer;}' +
    '@media (prefers-color-scheme: dark){.pt-icon-btn{border-color:#334155;background-color:#1e293b;color:#e2e8f0;}}' +
    'html.dark .pt-icon-btn{border-color:#334155;background-color:#1e293b;color:#e2e8f0;}' +
    'html.light .pt-icon-btn{border-color:#e2e8f0;background-color:#f1f5f9;color:#1e293b;}' +
    '.pt-nav-ssr-links{display:none;}' +
    '.pt-page,.pt-article-page{max-width:80rem;margin:0 auto;padding:0 1rem 3rem;box-sizing:border-box;}' +
    '.pt-columns{display:flex;flex-direction:column;gap:1.5rem;}' +
    '@media (min-width:1024px){.pt-columns,.lg\\:pt-columns-lg{flex-direction:row;align-items:flex-start;}}' +
    '.pt-column-main{min-width:0;flex:1;}' +
    '.pt-footer{margin-top:3rem;padding:1.5rem 1rem 2.5rem;border-top:1px solid #e2e8f0;}' +
    '@media (prefers-color-scheme: dark){.pt-footer{border-top-color:#1e293b;}}' +
    'html.dark .pt-footer{border-top-color:#1e293b;}' +
    'html.light .pt-footer{border-top-color:#e2e8f0;}' +
    '.pt-footer-nav{display:flex;flex-wrap:wrap;gap:0.75rem 1rem;margin-bottom:1rem;}' +
    '.pt-footer-link,.pt-footer-accent{color:#2563eb;text-decoration:none;}' +
    '.pt-footer-link:hover,.pt-footer-accent:hover{text-decoration:underline;}' +
    '.pt-muted,.pt-footer-note{color:#64748b;}' +
    '@media (prefers-color-scheme: dark){.pt-muted,.pt-footer-note{color:#94a3b8;}}' +
    'html.dark .pt-muted,html.dark .pt-footer-note{color:#94a3b8;}' +
    'html.light .pt-muted,html.light .pt-footer-note{color:#64748b;}' +
    'a{color:#2563eb;}' +
    '.pt-md a,.pt-article-body a,.pt-deferred-md a{color:#2563eb;}'
  )
}

function NavLink(props) {
  const href = propStr(props, 'href', '#')
  const label = propStr(props, 'label', '')
  const icon = propOr(props, 'icon', null)
  const active = propOr(props, 'active', false)
  const external = propOr(props, 'external', false)
  const mobile = propOr(props, 'mobile', false)
  let className = active ? 'pt-nav-link pt-nav-link-active' : 'pt-nav-link'
  if (mobile === true) {
    className = className + ' pt-nav-link-mobile'
  }
  if (external === true) {
    return (
      <a
        href={href}
        className={className}
        target="_blank"
        rel="noopener noreferrer"
      >
        {icon}
        <span>{label}</span>
      </a>
    )
  }
  return (
    <a href={href} className={className}>
      {icon}
      <span>{label}</span>
    </a>
  )
}

function renderNavLinks(links, prefix, mobile) {
  let out = []
  for (let i = 0; i < links.length; i++) {
    const link = links[i]
    let active = false
    try {
      if (link.active === true) active = true
    } catch (e) {}
    let external = false
    try {
      if (link.external === true) external = true
    } catch (e) {}
    out = out.concat([
      <NavLink
        key={prefix + i}
        href={link.href}
        label={link.label}
        icon={link.icon}
        active={active}
        external={external}
        mobile={mobile}
      />,
    ])
  }
  return out
}

export default function Nav(props) {
  const currentPath = propStr(props, 'currentPath', '/')
  const live = isClientLive() === true
  ensureNavMenu()

  // Tip fallback: host/runtime sets data-pt-hydrated; assert "1" once live (no setState).
  useEffect(() => {
    try {
      if (!document || !document.documentElement) return
      document.documentElement.setAttribute('data-pt-hydrated', live ? '1' : '0')
    } catch (e) {}
  }, [live])

  function isActive(href) {
    if (href === '/') {
      return (
        currentPath === '/' ||
        currentPath === '/index.md' ||
        currentPath === '/page.md'
      )
    }
    if (href === '/search') {
      return (
        currentPath === '/search' ||
        (typeof currentPath === 'string' && currentPath.indexOf('/search/') === 0)
      )
    }
    return currentPath === href
  }

  // Live site navbar order (Submit lives in footer only).
  const navLinks = [
    {
      href: siteHref('/search'),
      label: 'Search',
      icon: <IconSearch />,
      active: isActive('/search'),
    },
    { href: siteHref('/'), label: 'Home', icon: <IconHome />, active: isActive('/') },
    {
      href: 'https://timeline.paradigmthreat.net/',
      label: 'Timeline',
      icon: <IconClock />,
      external: true,
    },
    {
      href: 'https://paradigmthreat2.substack.com/',
      label: 'Substack',
      icon: <IconRss />,
      external: true,
    },
    {
      href: 'https://flashbackrepository.org/',
      label: 'Movies',
      icon: <IconFilm />,
      external: true,
    },
    {
      href: 'https://www.bitchute.com/channel/paradigmthreat',
      label: 'Videos',
      icon: <IconVideo />,
      external: true,
    },
    {
      href: 'https://www.patreon.com/c/ahsctimeline',
      label: 'Donate',
      icon: <IconHeart />,
      external: true,
    },
  ]

  return (
    <header className="pt-site-nav" data-site-navbar="true" data-pt-nav-open="0">
      <link rel="stylesheet" href={FONT_STYLESHEET} />
      <style>{navChromeCss()}</style>
      <div className="pt-nav-bar">
        <div className="pt-nav-inner md:pt-nav-inner-md">
          <div className="pt-nav-brand-row">
            <a href={siteHref('/')} className="pt-brand pt-brand-link">
              <picture>
                <source media="(max-width: 350px)" srcSet={siteHref(MARK_PATH)} />
                <img
                  src={siteHref(WORDMARK_PATH)}
                  alt="Paradigm Threat"
                  className="pt-brand-img md:pt-brand-img-md"
                  width={1146}
                  height={163}
                  style={{ width: '200px', maxWidth: '100%', height: 'auto', aspectRatio: '1146 / 163' }}
                />
              </picture>
              <span className="pt-brand-fallback">Paradigm Threat</span>
            </a>
            <nav className="pt-nav-desktop lg:pt-nav-desktop-lg" aria-label="Primary">
              {renderNavLinks(navLinks, 'nav-d-', false)}
            </nav>
          </div>
          <nav className="pt-nav-ssr-links" aria-label="Primary links">
            {renderNavLinks(navLinks, 'nav-ssr-', false)}
          </nav>
          <div className="pt-nav-actions">
            <div className="pt-nav-actions-desktop lg:pt-nav-actions-desktop-lg">
              <FontToggle />
              <ThemeToggle />
            </div>
            <button
              type="button"
              className="pt-icon-btn pt-nav-menu-btn pt-client-only lg:pt-nav-menu-btn-lg"
              aria-label="Open menu"
              aria-expanded="false"
              disabled={!live}
              onClick={() => {
                if (!live) return
                try {
                  if (!document || !document.querySelector) return
                  const header = document.querySelector('.pt-site-nav')
                  if (!header) return
                  let open = false
                  try {
                    open = header.getAttribute('data-pt-nav-open') === '1'
                  } catch (eOpen) {}
                  const next = open !== true
                  header.setAttribute('data-pt-nav-open', next ? '1' : '0')
                  const btn = document.querySelector('.pt-nav-menu-btn')
                  if (btn) {
                    btn.setAttribute('aria-expanded', next ? 'true' : 'false')
                    btn.setAttribute('aria-label', next ? 'Close menu' : 'Open menu')
                  }
                } catch (e) {}
              }}
            >
              <span className="pt-nav-menu-open" aria-hidden="true">
                <IconMenu />
              </span>
              <span className="pt-nav-menu-close" aria-hidden="true">
                <IconClose />
              </span>
            </button>
          </div>
        </div>
      </div>
      <a
        href={archiveBannerHref(currentPath)}
        className="pt-legacy-banner"
        data-relay-legacy-banner="1"
      >
        <span className="pt-legacy-banner-inner">
          <span>Legacy Next.js site (timeline, chat, submit) — archive at</span>
          <span className="pt-legacy-banner-link" aria-hidden="true">
            old.paradigmthreat.net →
          </span>
        </span>
      </a>
      <div className="pt-nav-mobile lg:pt-nav-mobile-lg" role="dialog" aria-label="Mobile menu">
        <div className="pt-nav-mobile-inner">
          <div className="pt-nav-mobile-tools">
            <span className="pt-nav-mobile-label">Display</span>
            <div className="pt-nav-mobile-tool-row">
              <FontToggle />
              <ThemeToggle />
            </div>
          </div>
          <nav className="pt-nav-mobile-links" aria-label="Mobile primary">
            {renderNavLinks(navLinks, 'nav-m-', true)}
          </nav>
          <DynamicIndex pathKey={currentPath} mode="menu" items={[]} />
          <div className="pt-nav-mobile-dir">
            <DirNav currentPath={currentPath} />
          </div>
        </div>
      </div>
    </header>
  )
}
