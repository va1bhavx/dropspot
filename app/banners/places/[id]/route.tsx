import PlaceBanner from "@/components/banners/place-banner"
import { getPlace, PLACES } from "@/lib/places"
import { createBannerImage, getBannerLogo } from "@/lib/server/banner-image"

// The banners are made once, when the site is built
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return PLACES.map(({ id }) => ({ id }))
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/banners/places/[id]">
) {
  const place = getPlace((await params).id)
  if (!place) return new Response("Not found", { status: 404 })

  return createBannerImage(
    <PlaceBanner place={place} logo={await getBannerLogo()} />
  )
}
