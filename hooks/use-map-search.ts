import { MAP_SEARCH_MIN_LENGTH, type MapSearchResponse } from "@/lib/map-search"
import { useEffect, useState } from "react"

/** Waits for a pause in typing, so each word doesn't use up a free search */
const TYPING_PAUSE_MS = 400

// Answers already fetched while the page is open, so going back costs nothing
const answers = new Map<string, MapSearchResponse>()

/** Searches the map for places and areas, once someone pauses typing. */
export function useMapSearch(query: string) {
  const text = query.trim()
  const key = text.toLowerCase()
  const isLongEnough = text.length >= MAP_SEARCH_MIN_LENGTH
  const [latest, setLatest] = useState<{
    key: string
    response: MapSearchResponse
  } | null>(null)

  useEffect(() => {
    if (!isLongEnough || answers.has(key)) return

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const reply = await fetch(
          `/api/map-search?q=${encodeURIComponent(text)}`,
          { signal: controller.signal }
        )
        const response: MapSearchResponse = await reply.json()
        if (reply.ok) answers.set(key, response)
        setLatest({ key, response })
      } catch {
        if (controller.signal.aborted) return
        setLatest({
          key,
          response: { results: [], source: null, problem: "busy" },
        })
      }
    }, TYPING_PAUSE_MS)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [text, key, isLongEnough])

  const response =
    answers.get(key) ?? (latest?.key === key ? latest.response : null)
  return {
    response: isLongEnough ? response : null,
    isSearching: isLongEnough && response === null,
  }
}
