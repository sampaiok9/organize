interface LiveState {
  active: boolean
  urls: string[]
  primaryUrl?: string
  lastUpdate: number
  expiresAt: number
  source?: "telegram" | "admin"
}

interface SSEClient {
  id: string
  controller: ReadableStreamDefaultController
  lastPing: number
}

const DEFAULT_TTL_MINUTES = Number(process.env.LIVE_TTL_MINUTES || 70)
const LIVE_TTL_MS = DEFAULT_TTL_MINUTES * 60 * 1000
const MAX_LINKS = Number(process.env.LIVE_MAX_LINKS || 4)
const ALLOWED_HOSTS = (process.env.LIVE_ALLOWED_HOSTS || "meet.google.com,g.co").split(",").map((s) => s.trim())

const allowedHosts = [
  "meet.google.com",
  "youtube.com",
  "youtu.be",
  "zoom.us",
  "twitch.tv",
  "live.google.com",
  "vimeo.com",
  ...ALLOWED_HOSTS,
]

const MEET_REGEXPS = [/https?:\/\/meet\.google\.com\/[^\s")]+/gi, /https?:\/\/g\.co\/meet\/[^\s")]+/gi]

function tryNormalize(u: string): string | null {
  try {
    // remove pontuação final que às vezes gruda
    const cleaned = u.replace(/[),.;]+$/, "")
    const url = new URL(cleaned)
    return url.toString()
  } catch {
    return null
  }
}

function hostnameAllowed(u: string): boolean {
  try {
    const h = new URL(u).hostname
    return allowedHosts.some((dom) => h === dom || h.endsWith(`.${dom}`))
  } catch {
    return false
  }
}

function getEntitiesLinks(text: string | undefined, entities?: any[]): string[] {
  const out: string[] = []
  if (!entities) return out

  for (const e of entities) {
    // hyperlinks camuflados
    if (e.type === "text_link" && e.url) out.push(e.url)

    // entidades 'url' com offset/length dentro do texto
    if (e.type === "url" && typeof text === "string") {
      out.push(text.substring(e.offset, e.offset + e.length))
    }
  }
  return out
}

export function extractMeetLinksFromUpdate(update: any): string[] {
  const msgs = [update.message, update.edited_message, update.channel_post, update.edited_channel_post].filter(Boolean)

  const out: string[] = []

  for (const m of msgs) {
    const text = m?.text ?? m?.caption ?? ""

    // entities e caption_entities
    out.push(...getEntitiesLinks(text, m?.entities))
    out.push(...getEntitiesLinks(text, m?.caption_entities))

    // inline keyboard buttons com URL
    const kb = m?.reply_markup?.inline_keyboard
    if (Array.isArray(kb)) {
      for (const row of kb) {
        for (const btn of row) {
          if (btn?.url) out.push(btn.url)
        }
      }
    }

    // regex no texto/caption
    for (const rgx of MEET_REGEXPS) {
      const matches = text?.match?.(rgx)
      if (matches) out.push(...matches)
    }
  }

  // normaliza, deduplica, filtra por domínios permitidos e limita
  const norm = Array.from(new Set(out.map(tryNormalize).filter(Boolean) as string[]))
    .filter(hostnameAllowed)
    .slice(0, MAX_LINKS)

  return norm
}

function extractMeetLink(message: any): string | null {
  const links = extractMeetLinksFromUpdate({ message })
  return links.length > 0 ? links[0] : null
}

function isAllowed(url: string): boolean {
  try {
    const u = new URL(url)
    return allowedHosts.some((h) => u.hostname.endsWith(h))
  } catch {
    return false
  }
}

function sendSSEMessage(controller: ReadableStreamDefaultController, event: string, data: any): void {
  try {
    const message = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
    controller.enqueue(new TextEncoder().encode(message))
  } catch (error) {
    console.error("[LIVE] Error sending SSE message:", error)
  }
}

function broadcastToSSEClients(event: string, data: any): void {
  sseClients = sseClients.filter((client) => {
    try {
      sendSSEMessage(client.controller, event, data)
      return true
    } catch (error) {
      console.log(`[LIVE] Removing disconnected SSE client: ${client.id}`)
      return false
    }
  })
}

let liveState: LiveState = {
  active: false,
  urls: [],
  primaryUrl: undefined,
  lastUpdate: 0,
  expiresAt: 0,
  source: undefined,
}
let sseClients: SSEClient[] = []

export function getLive(): LiveState & { url?: string } {
  if (liveState.active && liveState.expiresAt && Date.now() > liveState.expiresAt) {
    liveState = {
      active: false,
      urls: [],
      primaryUrl: undefined,
      lastUpdate: 0,
      expiresAt: 0,
      source: undefined,
    }
  }

  // Return with legacy compatibility
  return {
    ...liveState,
    url: liveState.primaryUrl || null, // Legacy compatibility
    updatedAt: liveState.lastUpdate || null, // Legacy compatibility
  }
}

export function setLiveFromLinks(urls: string[], source: "telegram" | "admin" = "telegram"): void {
  if (!urls?.length) return

  const now = Date.now()
  const previousState = { ...liveState }

  liveState = {
    active: true,
    urls: urls,
    primaryUrl: urls[0],
    lastUpdate: now,
    expiresAt: now + LIVE_TTL_MS,
    source: source,
  }

  console.log(`[LIVE] Live state updated with ${urls.length} URLs: ${urls.join(", ")} (source: ${source})`)

  if (JSON.stringify(previousState.urls) !== JSON.stringify(urls)) {
    broadcastToSSEClients("live-update", getLive())
  }
}

export function setLive(url: string, source = "telegram"): void {
  setLiveFromLinks([url], source as "telegram" | "admin")
}

export function clearLive(): void {
  const hadLive = liveState.active
  liveState = {
    active: false,
    urls: [],
    primaryUrl: undefined,
    lastUpdate: 0,
    expiresAt: 0,
    source: undefined,
  }

  console.log("[LIVE] Live state cleared")

  if (hadLive) {
    broadcastToSSEClients("live-update", getLive())
  }
}

export function addSSEClient(controller: ReadableStreamDefaultController): string {
  const clientId = Math.random().toString(36).substring(2, 15)
  sseClients.push({ id: clientId, controller, lastPing: Date.now() })

  const currentState = getLive()
  sendSSEMessage(controller, "live-update", currentState)

  console.log(`[LIVE] SSE client connected: ${clientId}`)
  return clientId
}

export function removeSSEClient(clientId: string): void {
  sseClients = sseClients.filter((client) => client.id !== clientId)
  console.log(`[LIVE] SSE client disconnected: ${clientId}`)
}

export function handleTelegramUpdate(update: any): void {
  const msg = update?.channel_post || update?.message
  const chatId = msg?.chat?.id

  console.log(`[LIVE] Telegram update received from chat ${chatId}`)

  const expectedChannelId = process.env.TELEGRAM_CHANNEL_ID
  if (expectedChannelId && String(chatId) !== String(expectedChannelId)) {
    console.log(`[LIVE] Ignoring message from chat ${chatId} (expected: ${expectedChannelId})`)
    return
  }

  // Extract all Meet links from the update
  const urls = extractMeetLinksFromUpdate(update)
  if (urls.length > 0) {
    console.log(`[LIVE] Found ${urls.length} valid Meet links: ${urls.join(", ")}`)
    setLiveFromLinks(urls, "telegram")
    return
  }

  console.log("[LIVE] No valid Meet links found in message")
}

export function checkTTLExpiration(): void {
  if (liveState.active && liveState.expiresAt && Date.now() > liveState.expiresAt) {
    console.log("[LIVE] Live session expired due to TTL")
    clearLive()
  }
}

setInterval(checkTTLExpiration, 60000) // Check every minute

export function timeAgo(ts: number | null): string {
  if (!ts) return ""
  const s = Math.floor((Date.now() - ts) / 1000)
  if (s < 60) return `${s}s atrás`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m atrás`
  const h = Math.floor(m / 60)
  return `${h}h atrás`
}
