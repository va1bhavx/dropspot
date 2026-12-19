import PlaceBanner from "@/components/banners/place-banner"
import { createBannerImage, getBannerLogo } from "@/lib/server/banner-image"
import { getPublishedPlace, getPublishedPlaces } from "@/lib/server/places"

// The banners are made once, when the site is built
export const dynamic = "force-static"
export const dynamicParams = false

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
