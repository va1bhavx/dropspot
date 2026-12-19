import { authClient } from "@/lib/auth-client"
import { useEffect, useState } from "react"

// Remembered while the page is open, so moving between pages doesn't ask again
const answers = new Map<string, boolean>()

/** Whether the logged-in person is on the DropSpot team. Only for showing the Admin link. */
export function useIsTeamMember() {
  const userId = authClient.useSession().data?.user.id ?? null
  const [latest, setLatest] = useState<{
    userId: string
    isTeamMember: boolean
  } | null>(null)

  useEffect(() => {
    if (!userId || answers.has(userId)) return

    const controller = new AbortController()
    fetch("/api/admin-access", { signal: controller.signal, cache: "no-store" })
      .then((reply) => reply.json())
      .then(({ isTeamMember }: { isTeamMember: boolean }) => {
        answers.set(userId, isTeamMember)
        setLatest({ userId, isTeamMember })
      })
      // No link is the safe answer if the check fails
      .catch(() => {})
    return () => controller.abort()
  }, [userId])

  if (!userId) return false
  return (
    answers.get(userId) ?? (latest?.userId === userId && latest.isTeamMember)
  )
}
