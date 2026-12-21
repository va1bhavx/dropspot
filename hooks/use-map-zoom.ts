import type { Map } from "maplibre-gl"
import { useCallback, useSyncExternalStore } from "react"

/** The map's zoom, rounded down to a quarter so it doesn't change every frame. */
export function useMapZoom(map: Map) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      map.on("zoom", onChange)
      return () => {
        map.off("zoom", onChange)
      }
    },
    [map]
  )

  return useSyncExternalStore(
    subscribe,
    () => Math.floor(map.getZoom() * 4) / 4
  )
}
