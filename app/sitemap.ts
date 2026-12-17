import { PAGE_SEO, type PageSeo } from "@/data/page-seo"
import { PLACES } from "@/lib/places"
import { getPlacePath, SITE_URL } from "@/lib/seo"
import type { MetadataRoute } from "next"

/** Every page search engines should know about. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = Object.values<PageSeo>(PAGE_SEO).filter(
    (page) => !page.isPrivate && !page.canonicalPath
  )
  const paths = [
    ...pages.map((page) => page.path),
    ...PLACES.map((place) => getPlacePath(place.id)),
  ]
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }))
}
