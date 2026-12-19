import PlaceBanner from "@/components/banners/place-banner"
import { createBannerImage, getBannerLogo } from "@/lib/server/banner-image"
import { getPublishedPlace, getPublishedPlaces } from "@/lib/server/places"

// Made when the site is built, or on first visit for newer places, then
// kept. Publishing a change refreshes them.
export const dynamic = "force-static"

export async function generateStaticParams() {
  const places = await getPublishedPlaces()
  return places.map(({ id }) => ({ id }))
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/banners/places/[id]">
) {
  const place = await getPublishedPlace((await params).id)
  if (!place) return new Response("Not found", { status: 404 })

  return createBannerImage(
    <PlaceBanner place={place} logo={await getBannerLogo()} />
  )
}
