type UpdateParams = (params: URLSearchParams) => void

function urlWith(update: UpdateParams) {
  const params = new URLSearchParams(window.location.search)
  update(params)
  const query = params.toString()
  return `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`
}

/** Changes the query string as a new history entry, so Back undoes it. */
export function pushUrl(update: UpdateParams) {
  window.history.pushState({ addedEntry: true }, "", urlWith(update))
}

/** Changes the query string without adding a history entry. */
export function replaceUrl(update: UpdateParams) {
  // Pass only our own flag: Next.js ignores updates that carry its internal state
  const addedEntry = window.history.state?.addedEntry === true
  window.history.replaceState({ addedEntry }, "", urlWith(update))
}

/** Closes something `pushUrl` opened, and removes the history entry it added. */
export function closeUrl(update: UpdateParams) {
  const addedEntry = window.history.state?.addedEntry === true
  window.history.replaceState(null, "", urlWith(update))
  // Something opened from a shared link has no entry of ours to remove
  if (addedEntry) window.history.back()
}
