import { getNotificationStatus, notificationsStore } from "@/lib/notifications"
import { useSyncExternalStore } from "react"
import { useIsHydrated } from "./use-is-hydrated"

/** This browser's notification status and choices. The status is null until the browser can answer. */
export function useNotifications() {
  const isHydrated = useIsHydrated()
  const { choices } = useSyncExternalStore(
    notificationsStore.subscribe,
    notificationsStore.get,
    () => notificationsStore.emptyValue
  )
  return { status: isHydrated ? getNotificationStatus() : null, choices }
}
