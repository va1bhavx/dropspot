"use client"

import { useMapZoom } from "@/hooks/use-map-zoom"
import { useSavedSpots } from "@/hooks/use-saved-spots"
import { getPinSizes } from "@/lib/pin-sizes"
import type { Place } from "@/lib/places"
import type { Map } from "maplibre-gl"
import { useMemo } from "react"
import MapMarker from "./map-marker"
import PlacePin from "./place-pin"

interface PlacePinsProps {
  map: Map
  places: Place[]
  onSelect: (id: string) => void
}

/** Every place's pin. In crowded areas some shrink, so they don't cover each other. */
export default function PlacePins({ map, places, onSelect }: PlacePinsProps) {
  const zoom = useMapZoom(map)
  const { statuses } = useSavedSpots()
  const sizes = useMemo(
    () => getPinSizes(places, zoom, new Set(Object.keys(statuses))),
    [places, zoom, statuses]
  )

  return places.map((place) => {
    const size = sizes.get(place.id) ?? "label"
    const isDot = size === "dot"

    return (
      <MapMarker
        key={place.id}
        map={map}
        lat={place.lat}
        lng={place.lng}
        anchor={isDot ? "center" : "bottom"}
        layer={isDot ? "back" : "middle"}
      >
        <PlacePin place={place} size={size} onSelect={onSelect} />
      </MapMarker>
    )
  })
}
