import {
  MAP_SEARCH_MAX_LENGTH,
  MAP_SEARCH_MIN_LENGTH,
  type MapSearchResponse,
} from "@/lib/map-search"
import { searchMap } from "@/lib/server/map-search"
import { isRateLimited } from "@/lib/server/rate-limit"

const SEARCHES_PER_MINUTE = 30

/** Searches places and areas on the map. Works for guests too. */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? ""
  if (
    query.length < MAP_SEARCH_MIN_LENGTH ||
    query.length > MAP_SEARCH_MAX_LENGTH
  ) {
    return Response.json({ error: "Type 3 to 80 letters." }, { status: 400 })
  }

  const visitor =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"
  if (isRateLimited(visitor, SEARCHES_PER_MINUTE, 60_000)) {
    const tooMany: MapSearchResponse = {
      results: [],
      source: null,
      problem: "too-many",
    }
    return Response.json(tooMany, { status: 429 })
  }

  return Response.json(await searchMap(query))
}
