"use client"

import { setAccount } from "@/lib/account-sync"
import { authClient } from "@/lib/auth-client"
import { useEffect } from "react"

/** Shows nothing. Tells the saved data who is logged in. */
export default function AccountSync() {
  const { data: session, isPending, error } = authClient.useSession()
  const userId = session?.user.id ?? null
  // Being offline also gives no session, but doesn't mean they logged out
  const isKnown = !isPending && !error

  useEffect(() => {
    if (isKnown) setAccount(userId)
  }, [isKnown, userId])

  return null
}
