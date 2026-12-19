import type { Place } from "@/lib/places"
import { createContext, use } from "react"

export const PlacesContext = createContext<Place[]>([])

/** Every published place. `PlacesProvider` in the app layout fills it. */
export function usePlaces() {
  return use(PlacesContext)
}
