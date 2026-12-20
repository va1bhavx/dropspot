import { and, count, desc, eq } from "drizzle-orm"
import { requireAdmin } from "./admin-access"
import { db } from "./db"
import { authUsers } from "./db/neon-auth"
import { areas, placeChanges, places } from "./db/schema"

/** The latest changes, newest first, with who made them. */
export async function listPlaceChanges({ limit }: { limit: number }) {
  await requireAdmin()
  const rows = await db
    .select({
      id: placeChanges.id,
      placeId: placeChanges.placeId,
      placeName: places.name,
      placeEmoji: places.emoji,
      areaName: areas.name,
      action: placeChanges.action,
      before: placeChanges.before,
      after: placeChanges.after,
      createdAt: placeChanges.createdAt,
      userName: authUsers.name,
      userEmail: authUsers.email,
    })
    .from(placeChanges)
    .innerJoin(places, eq(places.id, placeChanges.placeId))
    .innerJoin(
      areas,
      and(eq(areas.cityId, places.cityId), eq(areas.id, places.areaId))
    )
    .leftJoin(authUsers, eq(authUsers.id, placeChanges.userId))
    .orderBy(desc(placeChanges.id))
    .limit(limit)

  return rows.map(({ before, after, ...row }) => ({
    ...row,
    changedFields: getChangedFields(before, after),
  }))
}

export async function countPlaceChanges() {
  await requireAdmin()
  const [{ total }] = await db.select({ total: count() }).from(placeChanges)
  return total
}

export type PlaceChange = Awaited<ReturnType<typeof listPlaceChanges>>[number]

function getChangedFields(before: unknown, after: unknown) {
  if (!before || typeof before !== "object" || !after) return []
  const old = before as Record<string, unknown>
  return Object.entries(after as Record<string, unknown>)
    .filter(
      ([key, value]) => JSON.stringify(old[key]) !== JSON.stringify(value)
    )
    .map(([key]) => key)
}
