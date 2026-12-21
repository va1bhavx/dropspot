"use client"

import type { Place } from "@/lib/places"
import { useRouter } from "next/navigation"
import PlaceDetails from "./place-details"

interface PlacePageProps {
  place: Place
}

/** A place's own page, which people reach from a shared link or a search. */
export default function PlacePage({ place }: PlacePageProps) {
  const router = useRouter()

  return (
    <PlaceDetails
      key={place.id}
      place={place}
      onBack={() => router.push("/explore")}
    />
  )
}
