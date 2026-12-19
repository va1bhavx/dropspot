import { toPlace } from "@/lib/my-places"
import { useMemo } from "react"
import { useMyPlaces } from "./use-my-places"
import { usePlaces } from "./use-places"

/**
 * DropSpot's places and the ones this person added. Use it where saved spots
 * are shown. Explore uses `usePlaces()`, so it shows only ours.
 */
export function useAllPlaces() {
  const places = usePlaces()
  const myPlaces = useMyPlaces()
  return useMemo(
    () => [...places, ...myPlaces.map(toPlace)],
    [places, myPlaces]
  )
}
