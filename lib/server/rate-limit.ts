// Counts requests in memory for a short time. Nothing is stored or logged.
// Each server copy counts on its own, which is enough to stop one person
// from using up a free allowance.

const requests = new Map<string, number[]>()

/** True when `key` made `limit` requests or more in the last `windowMs`. */
export function isRateLimited(key: string, limit: number, windowMs: number) {
  const now = Date.now()
  const recent = (requests.get(key) ?? []).filter(
    (time) => now - time < windowMs
  )

  if (recent.length >= limit) {
    requests.set(key, recent)
    return true
  }
  requests.set(key, [...recent, now])

  // Drop people who've gone quiet, so the map doesn't grow forever
  if (requests.size > 5000) {
    for (const [otherKey, times] of requests) {
      if (times.every((time) => now - time >= windowMs))
        requests.delete(otherKey)
    }
  }
  return false
}
