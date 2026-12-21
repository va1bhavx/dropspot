import type { Place } from "@/lib/places"
import { and, asc, eq, inArray, ne } from "drizzle-orm"
import { cache } from "react"
import { db } from "./db"
import { areas, places } from "./db/schema"

/** Every published place, in the order they were added. */
export const getPublishedPlaces = cache(async (): Promise<Place[]> => {
  const rows = await db
    .select({
      id: places.id,
      name: places.name,
      area: areas.name,
      type: places.type,
      emoji: places.emoji,
      lat: places.lat,
      lng: places.lng,
      priceLevel: places.priceLevel,
      vibes: places.vibes,
      description: places.description,
      mustTry: places.mustTry,
      bestTime: places.bestTime,
      tip: places.tip,
      lastCheckedAt: places.lastCheckedAt,
      nearbyPlaces: places.nearbyPlaces,
      howToFind: places.howToFind,
      mapsLink: places.mapsLink,
    })
    .from(places)
    .innerJoin(
      areas,
      and(eq(areas.cityId, places.cityId), eq(areas.id, places.areaId))
    )
    .where(eq(places.status, "published"))
    .orderBy(asc(places.position))
  return rows.map(({ lastCheckedAt, ...place }) => ({
    ...place,
    checkedAt: lastCheckedAt?.toISOString() ?? null,
  }))
})

export async function getPublishedPlace(id: string) {
  const allPlaces = await getPublishedPlaces()
  return allPlaces.find((place) => place.id === id) ?? null
}

/**
 * Which of these ids people may save. Closed places count, so people can
 * still remove them or keep them in lists. Drafts don't.
 */
export async function getSaveablePlaceIds(ids: string[]) {
  if (ids.length === 0) return new Set<string>()
  const rows = await db
    .select({ id: places.id })
    .from(places)
    .where(and(inArray(places.id, ids), ne(places.status, "draft")))
  return new Set(rows.map((row) => row.id))
}
