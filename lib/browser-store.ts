/**
 * Keeps a value in the browser's storage and tells React when it changes.
 * `isValid` guards against old or damaged data.
 */
export function createBrowserStore<Value>(
  key: string,
  emptyValue: Value,
  isValid: (data: unknown) => data is Value
) {
  let current: Value | null = null
  const listeners = new Set<() => void>()

  function readStorage(): Value {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(key) ?? "")
      return isValid(data) ? data : emptyValue
    } catch {
      // Nothing saved yet, or the browser blocks storage
      return emptyValue
    }
  }

  function notifyListeners() {
    listeners.forEach((listener) => listener())
  }

  function handleStorageChange(event: StorageEvent) {
    // The key is null when all storage was cleared
    if (event.key !== null && event.key !== key) return
    current = readStorage()
    notifyListeners()
  }

  return {
    emptyValue,

    get(): Value {
      current ??= readStorage()
      return current
    },

    set(value: Value) {
      current = value
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch {
        // Storage is full or blocked: changes still work until the page closes
      }
      notifyListeners()
    },

    subscribe(listener: () => void) {
      // Keeps other open tabs up to date
      if (listeners.size === 0) {
        window.addEventListener("storage", handleStorageChange)
      }
      listeners.add(listener)

      return () => {
        listeners.delete(listener)
        if (listeners.size === 0) {
          window.removeEventListener("storage", handleStorageChange)
        }
      }
    },
  }
}
