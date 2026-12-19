import type { AccountData } from "@/lib/local-data"
import { eq, sql } from "drizzle-orm"
import type { BatchItem } from "drizzle-orm/batch"
import type { GuestData } from "./account-changes"
import { db } from "./db"
import {
  collections,
  collectionSpots,
  myPlaces,
  profiles,
  spots,
} from "./db/schema"
import { getSaveablePlaceIds } from "./places"

/**
 * Adds what someone saved before logging in to what their account already has.
 * It all happens or none of it does, and nothing in the account is removed.
 */
export async function addGuestData(
  userId: string,
  guest: GuestData,
  account: AccountData
) {
  const saveableIds = await getSaveablePlaceIds(Object.keys(guest.statuses))
  const guestPlaceIds = new Set(guest.myPlaces.map((place) => place.id))
  const isGuestSpot = (placeId: string) =>
    placeId in guest.statuses &&
    (saveableIds.has(placeId) || guestPlaceIds.has(placeId))

  const newSpots = Object.entries(guest.statuses)
    .filter(([placeId]) => isGuestSpot(placeId))
    .map(([placeId, status]) => ({ userId, placeId, status }))

  const lists = guest.lists.map((list) => ({
    ...list,
    // Two lists called "Date nights" become one
    id:
      account.lists.find(
        (item) => item.name.toLowerCase() === list.name.toLowerCase()
      )?.id ?? list.id,
  }))

  const newListSpots = lists.flatMap((list) =>
    list.placeIds
      .filter(isGuestSpot)
      .map((placeId) => ({ userId, collectionId: list.id, placeId }))
  )

  const steps: [BatchItem<"pg">, ...BatchItem<"pg">[]] = [
    db.insert(profiles).values({ userId }).onConflictDoNothing(),
  ]

  if (newSpots.length > 0) {
    steps.push(
      db
        .insert(spots)
        .values(newSpots)
        // "Visited" wins when a spot is in both places
        .onConflictDoUpdate({
          target: [spots.userId, spots.placeId],
          set: { status: "visited" },
          setWhere: sql`excluded.status = 'visited'`,
        })
    )
  }
  // After the spots, because each of these places belongs to its spot
  const newMyPlaces = guest.myPlaces
    .filter((place) => isGuestSpot(place.id))
    .map((place) => ({ userId, ...place }))
  if (newMyPlaces.length > 0) {
    steps.push(db.insert(myPlaces).values(newMyPlaces).onConflictDoNothing())
  }
  if (lists.length > 0) {
    steps.push(
      db
        .insert(collections)
        .values(lists.map(({ id, name }) => ({ userId, id, name })))
        .onConflictDoNothing()
    )
  }
  if (newListSpots.length > 0) {
    steps.push(
      db.insert(collectionSpots).values(newListSpots).onConflictDoNothing()
    )
  }
  if (account.favouriteVibes.length === 0) {
    steps.push(
      db
        .update(profiles)
        .set({ favouriteVibes: guest.favouriteVibes })
        .where(eq(profiles.userId, userId))
    )
  }

  if (!account.home && guest.home) {
    steps.push(
      db
        .update(profiles)
        .set({ homeLat: guest.home.lat, homeLng: guest.home.lng })
        .where(eq(profiles.userId, userId))
    )
  }

  await db.batch(steps)
}
