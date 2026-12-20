"use client"

import { Button, buttonVariants } from "@/components/ui/button"
import { useNotifications } from "@/hooks/use-notifications"
import { createBrowserStore } from "@/lib/browser-store"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { useSyncExternalStore } from "react"
import TurnOnButton from "./turn-on-button"

const dismissedStore = createBrowserStore<boolean>(
  "dropspot-notification-invite-dismissed",
  false,
  (data): data is boolean => typeof data === "boolean"
)

/**
 * Offers notifications on Explore, until someone answers. We explain first,
 * because a "no" in the browser's own question can't be asked again.
 */
export default function NotificationInvite() {
  const { status } = useNotifications()
  const isDismissed = useSyncExternalStore(
    dismissedStore.subscribe,
    dismissedStore.get,
    () => true
  )
  const needsInstall = status === "needs-install"

  if (isDismissed || (status !== "off" && !needsInstall)) return null

  return (
    <section
      aria-labelledby="notification-invite"
      className="mb-3 flex flex-col gap-3 rounded-xl border bg-card p-3"
    >
      <div>
        <h2 id="notification-invite" className="text-sm font-medium">
          Hear about new hidden gems 🔔
        </h2>
        <p className="text-xs text-muted-foreground">
          {needsInstall
            ? "Add DropSpot to your Home Screen first. iPhones need that for notifications."
            : "New spots, and a food idea a few times a week. Turn it off at any time."}
        </p>
      </div>
      <div className="flex gap-2">
        {needsInstall ? (
          <Link
            href="/settings"
            className={cn(buttonVariants(), "h-10 flex-1 text-sm")}
          >
            Show me how
          </Link>
        ) : (
          <TurnOnButton className="flex-1" />
        )}
        <Button
          variant="ghost"
          className="h-10 text-sm"
          onClick={() => dismissedStore.set(true)}
        >
          Not now
        </Button>
      </div>
    </section>
  )
}
