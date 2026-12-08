/**
 * Markdown <ChatRoom channel="…" /> → open shared Clevertree dock (#pt + [[t:N]]).
 * CleverScript-safe: no String.split during SSR (throws "Array index must be number").
 */
import React from 'react'
import { propStr } from 'hooks/client/propOr.jsx'

const CT_BASE = 'https://api.clevertree.chat'
const TOPICS_URL = CT_BASE + '/fronts/site-chrome/pt-topics.json'

const CT_SCRIPTS = [
  CT_BASE + '/fronts/room/context-tags.js',
  CT_BASE + '/fronts/room/channel-route.js',
  CT_BASE + '/fronts/room/clevertree-room.js?v=chatif2',
  CT_BASE + '/fronts/room/chat-launcher.js?v=chatif2',
  CT_BASE + '/fronts/room/clevertree-ces.js',
]

function replaceSlashesWithDash(s) {
  let raw = s
  while (raw.indexOf('/') >= 0) {
    const i = raw.indexOf('/')
    raw = raw.slice(0, i) + '-' + raw.slice(i + 1)
  }
  return raw
}

export function meshChannelFromChatRoom(channelProp) {
  let raw = ''
  if (typeof channelProp === 'string') raw = channelProp
  raw = raw.trim().toLowerCase()
  if (raw.charAt(0) === '#') raw = raw.slice(1)
  raw = replaceSlashesWithDash(raw)
  if (raw.length === 0 || raw === 'general' || raw === 'pt' || raw === 'pt-general') {
    return 'general'
  }
  if (raw.indexOf('pt-') === 0) raw = raw.slice(3)
  if (raw.length === 0) return 'general'
  return raw
}

function loadScriptSeq(i, done, fail) {
  if (i >= CT_SCRIPTS.length) {
    done()
    return
  }
  const src = CT_SCRIPTS[i]
  try {
    const existing = document.querySelector('script[data-ct-asset="' + src + '"]')
    if (existing && existing.getAttribute('data-loaded') === '1') {
      loadScriptSeq(i + 1, done, fail)
      return
    }
    const s = existing || document.createElement('script')
    if (!existing) {
      s.src = src
      s.setAttribute('data-ct-asset', src)
      document.head.appendChild(s)
    }
    s.onload = () => {
      s.setAttribute('data-loaded', '1')
      loadScriptSeq(i + 1, done, fail)
    }
    s.onerror = () => {
      fail()
    }
  } catch (e) {
    fail()
  }
}

function topicIdFromSlug(slug, topics) {
  const key = meshChannelFromChatRoom(slug)
  let listLen = 0
  try {
    if (topics && topics.topics && typeof topics.topics.length === 'number') {
      listLen = topics.topics.length
    }
  } catch (e) {}
  let i = 0
  while (i < listLen) {
    let item = null
    try {
      item = topics.topics[i]
    } catch (e2) {
      item = null
    }
    if (item && item.slug === key) return item.id
    i = i + 1
  }
  return 0
}

function openDock(topicId, topicSlug, title) {
  try {
    const g = globalThis
    const L = g && g.ClevertreeChatLauncher
    if (!L || !L.open) return
    let origin = ''
    try {
      if (g && g.location) origin = '' + g.location.origin
    } catch (e) {}
    L.open({
      channel: '#pt',
      title: title || 'Paradigm Threat',
      topicId: topicId,
      topicSlug: topicSlug,
      siteOrigin: origin,
      apiBase: 'https://api.clevertree.chat',
      dock: 'fullscreen',
      noFab: true,
    })
  } catch (e) {}
}

export default function ChatRoomLive(props) {
  const channel = propStr(props, 'channel', 'general')
  const titleIn = propStr(props, 'title', '')
  const topicSlug = meshChannelFromChatRoom(channel)
  let roomChannel = 'pt-general'
  if (topicSlug !== 'general') roomChannel = 'pt-' + topicSlug
  let label = 'Open chat · ' + topicSlug
  if (typeof titleIn === 'string' && titleIn.length > 0) label = titleIn

  function onOpen() {
    loadScriptSeq(
      0,
      () => {
        try {
          fetch(TOPICS_URL, { credentials: 'omit' })
            .then((r) => {
              if (!r || !r.ok) {
                openDock(0, topicSlug, label)
                return null
              }
              return r.json()
            })
            .then((index) => {
              if (!index) return
              const topicId = topicIdFromSlug(topicSlug, index)
              openDock(topicId, topicSlug, label)
            })
            .catch(() => {
              openDock(0, topicSlug, label)
            })
        } catch (e) {
          openDock(0, topicSlug, label)
        }
      },
      () => {
        openDock(0, topicSlug, label)
      },
    )
  }

  return (
    <div className="pt-chatroom-live" data-pt-chatroom="1" data-topic={topicSlug}>
      <div
        className="fb-live-chat-host"
        data-relay-park-native="fb-live-chat"
        data-channel={roomChannel}
        data-prefix="pt"
        data-title={label}
      />
      <p className="pt-chatroom-open">
        <button
          type="button"
          className="pt-chat-open-btn"
          data-clevertree-chat-open="1"
          data-channel="#pt"
          data-topic={topicSlug}
          onClick={onOpen}
        >
          {label}
        </button>
        <span className="pt-chat-open-meta">{' · #pt · topic ' + topicSlug}</span>
      </p>
    </div>
  )
}
