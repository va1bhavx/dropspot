import PlacePage from "@/components/places/place-page"
import { getPlaceJsonLd, getPlaceMetadata } from "@/lib/seo"
import { getPublishedPlace, getPublishedPlaces } from "@/lib/server/places"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

// Any other id shows the not-found page
export const dynamicParams = false

export async function generateStaticParams() {
  const places = await getPublishedPlaces()
  return places.map(({ id }) => ({ id }))
}

export async function generateMetadata({
  params,
}: PageProps<"/place/[id]">): Promise<Metadata> {
  const place = await getPublishedPlace((await params).id)
  return place ? getPlaceMetadata(place) : {}
}

export default async function Page({ params }: PageProps<"/place/[id]">) {
  const place = await getPublishedPlace((await params).id)
  if (!place) notFound()

  // Replacing "<" stops text in the data from closing the script tag
  const jsonLd = JSON.stringify(getPlaceJsonLd(place)).replace(/</g, "\\u003c")

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <PlacePage place={place} />
    </>
  )
}
