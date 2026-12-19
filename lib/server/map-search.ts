import type { MapSearchResponse, MapSearchSource } from "@/lib/map-search"
import {
  searchGeoapify,
  searchLocationIq,
  type ServiceAnswer,
} from "./map-search-services"

const SERVICES: {
  source: MapSearchSource
  apiKey: string | undefined
  search: (query: string, apiKey: string) => Promise<ServiceAnswer>
}[] = [
  // Geoapify first: 3,000 free a day. Then LocationIQ: 5,000 free a day.
  {
    source: "geoapify",
    apiKey: process.env.GEOAPIFY_API_KEY,
    search: searchGeoapify,
  },
  {
    source: "locationiq",
    apiKey: process.env.LOCATIONIQ_API_KEY,
    search: searchLocationIq,
  },
]

const PAUSE_MS = 15 * 60 * 1000
/**
 * When a service says we've used its free allowance, skip it for a while.
 * Kept in memory, so each server copy learns this on its own. That costs at
 * most a few refused requests.
 */
const pausedUntil = new Map<MapSearchSource, number>()

/** Searches places and areas in Hyderabad, trying each free service in turn. */
export async function searchMap(query: string): Promise<MapSearchResponse> {
  const services = SERVICES.filter((service) => service.apiKey)
  if (services.length === 0) {
    return { results: [], source: null, problem: "not-set-up" }
  }

  for (const { source, apiKey, search } of services) {
    if ((pausedUntil.get(source) ?? 0) > Date.now()) continue

    const answer = await search(query, apiKey!)
    if (answer.kind === "results") {
      return { results: answer.results, source, problem: null }
    }
    if (answer.isOverLimit) pausedUntil.set(source, Date.now() + PAUSE_MS)
  }
  return { results: [], source: null, problem: "busy" }
}
