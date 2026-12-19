import type { MapSearchResult } from "@/lib/map-search"
import { HYDERABAD_CENTER } from "@/lib/places"
import { z } from "zod"

export type ServiceAnswer =
  | { kind: "results"; results: MapSearchResult[] }
  | { kind: "failed"; isOverLimit: boolean }

const RESULT_COUNT = 10
const TIMEOUT_MS = 4000

// A box of about 40 km around the city, so results stay in Hyderabad
const BOX = {
  west: HYDERABAD_CENTER.lng - 0.35,
  south: HYDERABAD_CENTER.lat - 0.35,
  east: HYDERABAD_CENTER.lng + 0.35,
  north: HYDERABAD_CENTER.lat + 0.35,
}

async function getJson(url: string) {
  return fetch(url, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    // The same search reuses its answer for a day. Next.js stores only
    // successful answers, so an error is never repeated.
    next: { revalidate: 86400 },
  })
}

// Their data is checked, because a service can change what it sends
const geoapifyAnswer = z.object({
  results: z.array(
    z.object({
      place_id: z.string().optional(),
      name: z.string().optional(),
      address_line1: z.string().optional(),
      address_line2: z.string().optional(),
      suburb: z.string().optional(),
      district: z.string().optional(),
      lat: z.coerce.number(),
      lon: z.coerce.number(),
    })
  ),
})

/** Geoapify's free plan: https://www.geoapify.com/pricing */
export async function searchGeoapify(
  query: string,
  apiKey: string
): Promise<ServiceAnswer> {
  const params = new URLSearchParams({
    text: query,
    apiKey,
    format: "json",
    lang: "en",
    limit: String(RESULT_COUNT),
    filter: `rect:${BOX.west},${BOX.south},${BOX.east},${BOX.north}`,
    bias: `proximity:${HYDERABAD_CENTER.lng},${HYDERABAD_CENTER.lat}`,
  })
  try {
    const response = await getJson(
      `https://api.geoapify.com/v1/geocode/autocomplete?${params}`
    )
    if (!response.ok) {
      return { kind: "failed", isOverLimit: response.status === 429 }
    }
    const { results } = geoapifyAnswer.parse(await response.json())
    return {
      kind: "results",
      results: results.map((result) => ({
        id: result.place_id ?? `${result.lat},${result.lon}`,
        name: result.name ?? result.address_line1 ?? "Unnamed place",
        address: result.address_line2 ?? "",
        area: result.suburb ?? result.district ?? null,
        lat: result.lat,
        lng: result.lon,
      })),
    }
  } catch {
    return { kind: "failed", isOverLimit: false }
  }
}

const locationIqAnswer = z.array(
  z.object({
    place_id: z.string(),
    display_place: z.string().optional(),
    display_address: z.string().optional(),
    address: z
      .object({
        name: z.string().optional(),
        suburb: z.string().optional(),
        neighbourhood: z.string().optional(),
      })
      .optional(),
    lat: z.coerce.number(),
    lon: z.coerce.number(),
  })
)

/** LocationIQ's free plan: https://locationiq.com/pricing */
export async function searchLocationIq(
  query: string,
  apiKey: string
): Promise<ServiceAnswer> {
  const params = new URLSearchParams({
    key: apiKey,
    q: query,
    limit: String(RESULT_COUNT),
    countrycodes: "in",
    viewbox: `${BOX.west},${BOX.north},${BOX.east},${BOX.south}`,
    bounded: "1",
    dedupe: "1",
    "accept-language": "en",
  })
  try {
    const response = await getJson(
      `https://api.locationiq.com/v1/autocomplete?${params}`
    )
    // LocationIQ answers "Unable to geocode" with a 404 when nothing matches
    if (response.status === 404) return { kind: "results", results: [] }
    if (!response.ok) {
      return { kind: "failed", isOverLimit: response.status === 429 }
    }
    const results = locationIqAnswer.parse(await response.json())
    return {
      kind: "results",
      results: results.map((result) => ({
        id: result.place_id,
        name: result.display_place ?? result.address?.name ?? "Unnamed place",
        address: result.display_address ?? "",
        area: result.address?.suburb ?? result.address?.neighbourhood ?? null,
        lat: result.lat,
        lng: result.lon,
      })),
    }
  } catch {
    return { kind: "failed", isOverLimit: false }
  }
}
