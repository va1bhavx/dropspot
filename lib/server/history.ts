import { canManageTeam } from "@/lib/admin-roles"
import { getPageRange, type PageRequest } from "@/lib/pagination"
import { requireAdmin } from "./admin-access"
import {
  countPlaceChanges,
  listPlaceChanges,
  type PlaceChange,
} from "./place-changes"
import {
  countTeamChanges,
  listTeamChanges,
  type TeamChange,
} from "./team-changes"

export type HistoryEntry =
  ({ kind: "place" } & PlaceChange) | ({ kind: "team" } & TeamChange)

/**
 * One page of place changes and, for super admins, team changes, newest first.
 * Only super admins see the team, so only they see its changes.
 */
export async function listHistory(request: PageRequest) {
  const admin = await requireAdmin()
  const canSeeTeam = canManageTeam(admin.role)
  const [placeTotal, teamTotal] = await Promise.all([
    countPlaceChanges(),
    canSeeTeam ? countTeamChanges() : 0,
  ])
  const total = placeTotal + teamTotal
  const { page, offset } = getPageRange(request, total)

  // The two tables are mixed by date, so this page's rows could all come from
  // either one. Reading both up to the end of the page is sure to include them.
  const limit = offset + request.pageSize
  const [placeChanges, teamChanges] = await Promise.all([
    listPlaceChanges({ limit }),
    canSeeTeam ? listTeamChanges({ limit }) : [],
  ])

  const entries: HistoryEntry[] = [
    ...placeChanges.map((change) => ({ kind: "place" as const, ...change })),
    ...teamChanges.map((change) => ({ kind: "team" as const, ...change })),
  ]
  const rows = entries
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(offset, limit)

  return { rows, total, page }
}
