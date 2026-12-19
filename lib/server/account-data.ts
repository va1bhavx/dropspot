import type { AccountData } from "@/lib/local-data"
import { and, asc, eq } from "drizzle-orm"
import type { AccountChange } from "./account-changes"
import { addGuestData } from "./add-guest-data"
import { db } from "./db"
import { isMyPlaceId } from "@/lib/my-place-rules"
import {
  collections,
  collectionSpots,
  myPlaces,
  placeSuggestions,
  profiles,
  spots,
} from "./db/schema"

function getHome(profile?: typeof profiles.$inferSelect) {
  if (profile?.homeLat == null || profile.homeLng == null) return null
  return { lat: profile.homeLat, lng: profile.homeLng }
}

/** Everything one person saved. */
export async function getAccountData(userId: string): Promise<AccountData> {
  const [
    profileRows,
    spotRows,
    listRows,
    listSpotRows,
    myPlaceRows,
    suggestionRows,
  ] = await db.batch([
    db.select().from(profiles).where(eq(profiles.userId, userId)),
    db
      .select()
      .from(spots)
      .where(eq(spots.userId, userId))
      .orderBy(asc(spots.position)),
    db
      .select()
      .from(collections)
      .where(eq(collections.userId, userId))
      .orderBy(asc(collections.position)),
    db
      .select()
      .from(collectionSpots)
      .where(eq(collectionSpots.userId, userId))
      .orderBy(asc(collectionSpots.position)),
    db
      .select()
      .from(myPlaces)
      .where(eq(myPlaces.userId, userId))
      .orderBy(asc(myPlaces.createdAt)),
    db
      .select({
        myPlaceId: placeSuggestions.myPlaceId,
        status: placeSuggestions.status,
      })
      .from(placeSuggestions)
      .where(eq(placeSuggestions.userId, userId)),
  ])
  const getSuggestion = (myPlaceId: string) => {
    const row = suggestionRows.find((item) => item.myPlaceId === myPlaceId)
    // Once a draft is made it's still waiting, as far as they know
    if (row?.status === "waiting" || row?.status === "drafted") return "waiting"
    return row?.status === "declined" ? "declined" : null
  }

  return {
    statuses: Object.fromEntries(
      spotRows.map((spot) => [spot.placeId, spot.status])
    ),
    lists: listRows.map(({ id, name }) => ({
      id,
      name,
      placeIds: listSpotRows
        .filter((row) => row.collectionId === id)
        .map((row) => row.placeId),
    })),
    favouriteVibes: profileRows[0]?.favouriteVibes ?? [],
    home: getHome(profileRows[0]),
    myPlaces: myPlaceRows.map(({ id, name, lat, lng, area, link, note }) => ({
      id,
      name,
      lat,
      lng,
      area,
      link,
      note,
      suggestion: getSuggestion(id),
    })),
  }
}

/**
 * Makes one change to one person's data. `userId` must come from the session,
 * never from the request. Repeating a change is safe.
 */
export async function changeAccountData(userId: string, change: AccountChange) {
  // Spots and lists need a profile row to belong to
  const addProfile = db
    .insert(profiles)
    .values({ userId })
    .onConflictDoNothing()

  switch (change.type) {
    case "save-spot": {
      const { placeId, status } = change
      // Someone's own place is saved with "add-my-place". Here it only changes status.
      if (isMyPlaceId(placeId)) {
        return db
          .update(spots)
          .set({ status })
          .where(and(eq(spots.userId, userId), eq(spots.placeId, placeId)))
      }
      return db.batch([
        addProfile,
        db
          .insert(spots)
          .values({ userId, placeId, status })
          .onConflictDoUpdate({
            target: [spots.userId, spots.placeId],
            set: { status },
          }),
      ])
    }

    case "remove-spot":
      return db
        .delete(spots)
        .where(and(eq(spots.userId, userId), eq(spots.placeId, change.placeId)))

    case "set-spot-in-list": {
      const { listId, placeId, isInList } = change
      if (!isInList) {
        return db
          .delete(collectionSpots)
          .where(
            and(
              eq(collectionSpots.userId, userId),
              eq(collectionSpots.collectionId, listId),
              eq(collectionSpots.placeId, placeId)
            )
          )
      }
      return db.batch([
        addProfile,
        db
          .insert(spots)
          .values({ userId, placeId, status: "want-to-go" })
          .onConflictDoNothing(),
        db
          .insert(collectionSpots)
          .values({ userId, collectionId: listId, placeId })
          .onConflictDoNothing(),
      ])
    }

    case "create-list":
      return db.batch([
        addProfile,
        db
          .insert(collections)
          .values({ userId, id: change.listId, name: change.name })
          .onConflictDoNothing(),
      ])

    case "rename-list":
      return db
        .update(collections)
        .set({ name: change.name })
        .where(
          and(eq(collections.userId, userId), eq(collections.id, change.listId))
        )

    case "delete-list":
      return db
        .delete(collections)
        .where(
          and(eq(collections.userId, userId), eq(collections.id, change.listId))
        )

    case "set-favourite-vibes": {
      const { favouriteVibes } = change
      return db
        .insert(profiles)
        .values({ userId, favouriteVibes })
        .onConflictDoUpdate({
          target: profiles.userId,
          set: { favouriteVibes },
        })
    }

    case "add-my-place": {
      const { place, status } = change
      const details = {
        name: place.name,
        lat: place.lat,
        lng: place.lng,
        area: place.area,
        link: place.link,
        note: place.note,
      }
      return db.batch([
        addProfile,
        // The spot first: the place belongs to it
        db
          .insert(spots)
          .values({ userId, placeId: place.id, status })
          .onConflictDoUpdate({
            target: [spots.userId, spots.placeId],
            set: { status },
          }),
        db
          .insert(myPlaces)
          .values({ userId, id: place.id, ...details })
          .onConflictDoUpdate({
            target: [myPlaces.userId, myPlaces.id],
            set: details,
          }),
      ])
    }

    case "set-home": {
      const home = {
        homeLat: change.home?.lat ?? null,
        homeLng: change.home?.lng ?? null,
      }
      return db
        .insert(profiles)
        .values({ userId, ...home })
        .onConflictDoUpdate({ target: profiles.userId, set: home })
    }

    case "clear":
      // The database also deletes the spots and lists that belong to it
      return db.delete(profiles).where(eq(profiles.userId, userId))

    case "add-guest-data":
      return addGuestData(userId, change, await getAccountData(userId))
  }
}
