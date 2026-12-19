import { canManageTeam } from "@/lib/admin-roles"
import { requireAdmin } from "./admin-access"
import { listPlaceChanges, type PlaceChange } from "./place-changes"
import { listTeamChanges, type TeamChange } from "./team-changes"

export type HistoryEntry =
  ({ kind: "place" } & PlaceChange) | ({ kind: "team" } & TeamChange)

/**
 * Place changes and, for super admins, team changes, newest first.
 * Only super admins see the team, so only they see its changes.
 */
export async function listHistory({ limit }: { limit: number }) {
  const admin = await requireAdmin()
  const [placeChanges, teamChanges] = await Promise.all([
    listPlaceChanges({ limit }),
    canManageTeam(admin.role) ? listTeamChanges({ limit }) : [],
  ])

  const entries: HistoryEntry[] = [
    ...placeChanges.map((change) => ({ kind: "place" as const, ...change })),
    ...teamChanges.map((change) => ({ kind: "team" as const, ...change })),
  ]
  return entries
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit)
}
