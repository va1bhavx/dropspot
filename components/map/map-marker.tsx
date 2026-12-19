"use client"

import * as maplibregl from "maplibre-gl"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

interface MapMarkerProps {
  map: maplibregl.Map
  lat: number
  lng: number
  isOnTop?: boolean
  /** "bottom" points at the spot from above. "center" sits on it, with no pointer. */
  anchor?: "bottom" | "center"
  children: React.ReactNode
}

/** Pins any React content to a point on the map. */
export default function MapMarker({
  map,
  lat,
  lng,
  isOnTop = false,
  anchor = "bottom",
  children,
}: MapMarkerProps) {
  const [element] = useState(() => document.createElement("div"))

  useEffect(() => {
    const marker = new maplibregl.Marker({ element, anchor })
      .setLngLat([lng, lat])
      .addTo(map)
    if (isOnTop) marker.getElement().style.zIndex = "1"
    return () => {
      marker.remove()
    }
  }, [map, element, lat, lng, isOnTop, anchor])

  if (anchor === "center") return createPortal(children, element)

  return createPortal(
    <div className="flex flex-col items-center">
      {children}
      <span
        aria-hidden="true"
        className="-mt-px border-x-[5px] border-t-[6px] border-x-transparent border-t-popover"
      />
    </div>,
    element
  )
}
