"use client"

import * as maplibregl from "maplibre-gl"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

/** Which markers are drawn over others. */
const LAYERS = { back: "0", middle: "1", front: "2" }

interface MapMarkerProps {
  map: maplibregl.Map
  lat: number
  lng: number
  layer?: keyof typeof LAYERS
  /** "bottom" points at the spot from above. "center" sits on it, with no pointer. */
  anchor?: "bottom" | "center"
  children: React.ReactNode
}

/** Pins any React content to a point on the map. */
export default function MapMarker({
  map,
  lat,
  lng,
  layer = "middle",
  anchor = "bottom",
  children,
}: MapMarkerProps) {
  const [element] = useState(() => document.createElement("div"))

  useEffect(() => {
    const marker = new maplibregl.Marker({ element, anchor })
      .setLngLat([lng, lat])
      .addTo(map)
    marker.getElement().style.zIndex = LAYERS[layer]
    return () => {
      marker.remove()
    }
  }, [map, element, lat, lng, layer, anchor])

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
