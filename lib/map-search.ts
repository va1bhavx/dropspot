// What the map search returns, shared by the browser and the server.

export type MapSearchSource = "geoapify" | "locationiq"

export interface MapSearchResult {
  id: string
  name: string
  /** The rest of the address, under the name */
  address: string
  /** The neighbourhood, when the service knows it */
  area: string | null
  lat: number
  lng: number
}

export interface MapSearchResponse {
  results: MapSearchResult[]
  /** Which service answered, so we can credit it. Null when none did. */
  source: MapSearchSource | null
  problem: "not-set-up" | "busy" | "too-many" | null
}

export const MAP_SEARCH_MIN_LENGTH = 3
export const MAP_SEARCH_MAX_LENGTH = 80
