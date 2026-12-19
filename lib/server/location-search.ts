import { AdminError, requireAdmin } from "./admin-access"

export interface LocationResult {
  name: string
  lat: number
  lng: number
}

interface NominatimResult {
  display_name: string
  lat: string
  lon: string
}

/**
 * Searches OpenStreetMap's free Nominatim service, near a city. Its rules
 * (https://operations.osmfoundation.org/policies/nominatim/): at most one
 * search a second, only when someone presses Search (never while typing),
 * name our app in each request, and keep results. Set
 * LOCATION_SEARCH_DISABLED=true to switch it off if they ask us to.
 */
export async function searchLocations(
  query: string,
  near: { lat: number; lng: number }
): Promise<LocationResult[]> {
  await requireAdmin()
  if (process.env.LOCATION_SEARCH_DISABLED === "true") return []

  // A box of about 40 km around the city
  const viewbox = [
    near.lng - 0.35,
    near.lat + 0.35,
    near.lng + 0.35,
    near.lat - 0.35,
  ]
  const params = new URLSearchParams({
    q: query,
    format: "jsonv2",
    limit: "5",
    viewbox: viewbox.join(","),
    bounded: "1",
  })

  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?${params}`,
    {
      headers: { "User-Agent": "DropSpot admin (https://dropspot.space)" },
      // Repeating a search reuses the answer for a day
      next: { revalidate: 86400 },
    }
  )
  if (!response.ok)
    throw new AdminError("Location search isn't working right now.")

  const results: NominatimResult[] = await response.json()
  return results.map((result) => ({
    name: result.display_name,
    lat: Number(result.lat),
    lng: Number(result.lon),
  }))
}
