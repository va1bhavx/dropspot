"use client"

import UserAvatar from "@/components/shared/user-avatar"
import { authClient } from "@/lib/auth-client"
import Link from "next/link"

/** The avatar on the map's top right corner. It opens the profile. */
export default function MapProfileLink() {
  const { data: session, isPending } = authClient.useSession()

  // Wait, so logged-in people don't see "GU" first
  if (isPending) return null

  return (
    <Link
      href="/profile"
      aria-label={session ? "Your profile" : "Guest profile"}
      className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] z-10 rounded-full shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <UserAvatar user={session?.user} className="size-9" />
    </Link>
  )
}
