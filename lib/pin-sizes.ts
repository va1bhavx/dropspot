import type { Place } from "@/lib/places"
import { MercatorCoordinate } from "maplibre-gl"

/** "label" shows the emoji and name, "icon" only the emoji, and "dot" neither. */
export type PinSize = "label" | "icon" | "dot"

interface Box {
  left: number
  right: number
  top: number
  bottom: number
}

// Pixels, matching how PlacePin and MapMarker draw a pin
const PIN_HEIGHT = 36
const ICON_WIDTH = 38
const STATUS_WIDTH = 18
const DOT_SIZE = 12
const LETTER_WIDTH = 6.5
const LONGEST_NAME_WIDTH = 128
const GAP = 2

/** MapLibre draws the whole world this wide at zoom 0. */
const WORLD_WIDTH = 512

function getPinBox(x: number, y: number, width: number): Box {
  return {
    left: x - width / 2 - GAP,
    right: x + width / 2 + GAP,
    top: y - PIN_HEIGHT - GAP,
    bottom: y,
  }
}

function getDotBox(x: number, y: number): Box {
  const half = DOT_SIZE / 2
  return { left: x - half, right: x + half, top: y - half, bottom: y + half }
}

function isOverlapping(a: Box, b: Box) {
  return (
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  )
}

/**
 * Picks how much each pin can show at this zoom without covering another.
 * Emojis get their space first, then names go where there's room left.
 */
export function getPinSizes(
  places: Place[],
  zoom: number,
  savedIds: Set<string>
) {
  const worldWidth = WORLD_WIDTH * 2 ** zoom
  const sizes = new Map<string, PinSize>()
  const boxes = new Map<string, Box>()

  const pins = places.map((place) => {
    const point = MercatorCoordinate.fromLngLat([place.lng, place.lat])
    return {
      place,
      x: point.x * worldWidth,
      y: point.y * worldWidth,
      iconWidth: ICON_WIDTH + (savedIds.has(place.id) ? STATUS_WIDTH : 0),
    }
  })

  function hasRoom(id: string, box: Box) {
    for (const [otherId, other] of boxes) {
      if (otherId !== id && isOverlapping(box, other)) return false
    }
    return true
  }

  for (const { place, x, y, iconWidth } of pins) {
    const box = getPinBox(x, y, iconWidth)
    const isIcon = hasRoom(place.id, box)
    sizes.set(place.id, isIcon ? "icon" : "dot")
    boxes.set(place.id, isIcon ? box : getDotBox(x, y))
  }

  for (const { place, x, y, iconWidth } of pins) {
    if (sizes.get(place.id) !== "icon") continue
    const nameWidth = Math.min(
      place.name.length * LETTER_WIDTH,
      LONGEST_NAME_WIDTH
    )
    const box = getPinBox(x, y, iconWidth + nameWidth)
    if (!hasRoom(place.id, box)) continue
    sizes.set(place.id, "label")
    boxes.set(place.id, box)
  }

  return sizes
}
