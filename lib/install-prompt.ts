// Chrome and Edge tell a page when it can be installed, with an event we have
// to keep until someone taps our button. Safari and Firefox have no such event.

/** Not in TypeScript's own types, because only some browsers have it. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
}

let savedEvent: InstallPromptEvent | null = null
const listeners = new Set<() => void>()

function setSavedEvent(event: InstallPromptEvent | null) {
  savedEvent = event
  listeners.forEach((listener) => listener())
}

// Here and not in a component, because the event can come before one is shown
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) =>
    setSavedEvent(event as InstallPromptEvent)
  )
  window.addEventListener("appinstalled", () => setSavedEvent(null))
}

export function subscribeToInstallPrompt(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function canPromptInstall() {
  return savedEvent !== null
}

/** Opens the browser's own "Install app?" window. */
export async function promptInstall() {
  await savedEvent?.prompt()
  // The browser lets each event be used only once
  setSavedEvent(null)
}
