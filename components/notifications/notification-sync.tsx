"use client"

import { authClient } from "@/lib/auth-client"
// Starts listening for the browser's install event as soon as the app opens
import "@/lib/install-prompt"
import { refreshNotificationDevice } from "@/lib/notifications"
import { useEffect } from "react"

/**
 * Shows nothing. Keeps the server's record of this device right when the app
 * opens, and when someone logs in or out, so the next person on this device
 * never gets the last one's personal notifications.
 */
export default function NotificationSync() {
  const { data: session, isPending, error } = authClient.useSession()
  const userId = session?.user.id ?? null
  // Being offline also gives no session, but doesn't mean they logged out
  const isKnown = !isPending && !error

  useEffect(() => {
    if (!isKnown) return
    // Nothing to tell the person: it tries again the next time the app opens
    refreshNotificationDevice().catch(console.error)
  }, [isKnown, userId])

  return null
}
