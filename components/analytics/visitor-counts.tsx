"use client"

import { isMyPlaceId } from "@/lib/my-place-rules"
import { getPlacePath } from "@/lib/seo"
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/react"
import { usePathname, useSearchParams } from "next/navigation"

/** Sends only the page's address, and nothing from the admin. */
function cleanEvent(event: BeforeSendEvent) {
  const { origin, pathname } = new URL(event.url)
  if (pathname.startsWith("/admin")) return null
  // Searches and other choices after the "?" stay private
  return { ...event, url: origin + pathname }
}

/**
 * Counts page views with Vercel Web Analytics, without cookies. Opening a
 * place in Explore only changes the part after the "?", so we count it as a
 * view of the place's own page. Render it inside `<Suspense>`.
 */
export default function VisitorCounts() {
  const pathname = usePathname()
  const openPlaceId = useSearchParams().get("place")
  // Places people add themselves are private
  const isPlaceOpen = openPlaceId !== null && !isMyPlaceId(openPlaceId)

  const path = isPlaceOpen ? getPlacePath(openPlaceId) : pathname
  const route = path.startsWith("/place/") ? "/place/[id]" : path

  return (
    <Analytics
      path={path}
      route={route}
      beforeSend={cleanEvent}
      // Set by Vercel when it builds the site
      basePath={process.env.NEXT_PUBLIC_VERCEL_OBSERVABILITY_BASEPATH}
      configString={process.env.NEXT_PUBLIC_VERCEL_OBSERVABILITY_CLIENT_CONFIG}
    />
  )
}
