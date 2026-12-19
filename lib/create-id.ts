/** A short random id. Not crypto.randomUUID, which fails when testing on a phone over http. */
export function createId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}
