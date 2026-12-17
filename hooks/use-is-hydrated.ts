import { useSyncExternalStore } from "react"

const noopSubscribe = () => () => {}

/**
 * False on the server and during hydration, so both render the same HTML.
 * Use it for content that only the browser knows, such as saved spots.
 */
export function useIsHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  )
}
