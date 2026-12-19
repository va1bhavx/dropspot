"use client"

import { PlacesContext } from "@/hooks/use-places"
import type { Place } from "@/lib/places"

interface PlacesProviderProps {
  places: Place[]
  children: React.ReactNode
}

/** Hands the places the server read to every component below it. */
export default function PlacesProvider({
  places,
  children,
}: PlacesProviderProps) {
  return <PlacesContext value={places}>{children}</PlacesContext>
}
