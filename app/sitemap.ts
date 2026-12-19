import { PAGE_SEO, type PageSeo } from "@/data/page-seo"
import { getPlacePath, SITE_URL } from "@/lib/seo"
import { getPublishedPlaces } from "@/lib/server/places"
import type { MetadataRoute } from "next"

/** Every page search engines should know about. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const places = await getPublishedPlaces()
  const pages = Object.values<PageSeo>(PAGE_SEO).filter(
    (page) => !page.isPrivate && !page.canonicalPath
  )
  const paths = [
    ...pages.map((page) => page.path),
    ...places.map((place) => getPlacePath(place.id)),
  ]
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }))
}
