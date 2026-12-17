const SUPPORTED_HOSTS = [
  "instagram.com",
  "youtube.com",
  "youtu.be",
  "x.com",
  "twitter.com",
]

/** Returns a clean URL for a supported link, or `null` if we can't use it. */
export function parseSpotLink(input: string): string | null {
  const text = input.trim()
  const withProtocol = /^https?:\/\//i.test(text) ? text : `https://${text}`

  if (!URL.canParse(withProtocol)) return null

  const url = new URL(withProtocol)
  const isSupported = SUPPORTED_HOSTS.some(
    (host) => url.hostname === host || url.hostname.endsWith(`.${host}`)
  )
  return isSupported && url.pathname !== "/" ? url.href : null
}
