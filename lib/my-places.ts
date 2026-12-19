import type { SpotStatus } from "@/data/spot-statuses"
import { saveToAccount } from "./account-sync"
import { createId } from "./create-id"
import { myPlacesStore, savedSpotsStore, type MyPlace } from "./local-data"
import { MY_PLACE_ID_PREFIX } from "./my-place-rules"
import type { Place } from "./places"

export function createMyPlaceId() {
  return `${MY_PLACE_ID_PREFIX}${createId()}`
}

/** Saves a place someone added, as a spot with this status. */
export function addMyPlace(place: MyPlace, status: SpotStatus) {
  const otherPlaces = myPlacesStore.get().filter((item) => item.id !== place.id)
  myPlacesStore.set([...otherPlaces, place])

  const { statuses, lists } = savedSpotsStore.get()
  savedSpotsStore.set({ statuses: { ...statuses, [place.id]: status }, lists })
  saveToAccount({ type: "add-my-place", place, status })
}

/**
 * Forgets the place in this browser. The account forgets it on its own when
 * the spot is removed. Returns the place, so it can be put back.
 */
export function forgetMyPlace(id: string) {
  const places = myPlacesStore.get()
  myPlacesStore.set(places.filter((place) => place.id !== id))
  return places.find((place) => place.id === id) ?? null
}

/** Shapes someone's own place like one of ours, so every screen can show it. */
export function toPlace(myPlace: MyPlace): Place {
  return {
    id: myPlace.id,
    name: myPlace.name,
    area: myPlace.area ?? "Hyderabad",
    type: "Your spot",
    emoji: "📍",
    lat: myPlace.lat,
    lng: myPlace.lng,
    priceLevel: 0,
    vibes: [],
    description: myPlace.note ?? "",
    mustTry: [],
    bestTime: "",
    tip: "",
    isOwn: true,
    sourceLink: myPlace.link,
  }
}

/**
 * Sends one of their own places to the team to check. Needs a login. Returns
 * a message to show when it wasn't sent.
 */
export async function suggestMyPlace(
  place: MyPlace,
  status: SpotStatus
): Promise<{ error: string | null }> {
  try {
    const response = await fetch("/api/suggestions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ place, status }),
    })
    const reply: { isSent: boolean; error?: string } = await response.json()
    if (!reply.isSent) {
      return { error: reply.error ?? "We couldn't send it. Try again." }
    }
  } catch {
    return {
      error: "We couldn't send it. Check your connection and try again.",
    }
  }

  myPlacesStore.set(
    myPlacesStore
      .get()
      .map((item) =>
        item.id === place.id ? { ...item, suggestion: "waiting" } : item
      )
  )
  return { error: null }
}
