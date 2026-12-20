import { PAGE_SEO, type PageSeo, type SeoPage } from "@/data/page-seo"
import type { Place } from "@/lib/places"
import type { Metadata } from "next"

export const SITE_NAME = "DropSpot"
export const SITE_URL = "https://dropspot.space"
/** The dark square behind the logo, as hex because phones need it that way */
export const APP_COLOUR = "#18181b"
export const BANNER_SIZE = { width: 1200, height: 630 }

interface ShareMetadata {
  title: string
  description: string
  path: string
  bannerUrl: string
  bannerAlt: string
}

function createMetadata({
  title,
  description,
  path,
  bannerUrl,
  bannerAlt,
}: ShareMetadata): Metadata {
  const images = [{ url: bannerUrl, alt: bannerAlt, ...BANNER_SIZE }]
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      images,
      url: path,
      siteName: SITE_NAME,
      locale: "en_IN",
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description, images },
  }
}

/** A page's title, description and banner, from `data/page-seo.ts`. */
export function getPageMetadata(page: SeoPage): Metadata {
  const seo: PageSeo = PAGE_SEO[page]
  return {
    ...createMetadata({
      title: seo.title,
      description: seo.description,
      path: seo.canonicalPath ?? seo.path,
      bannerUrl: `/banners/${page}`,
      bannerAlt: `${seo.bannerTitle} | ${SITE_NAME}`,
    }),
    ...(seo.isPrivate && { robots: { index: false, follow: true } }),
  }
}

export function getPlaceMetadata(place: Place): Metadata {
  return createMetadata({
    title: `${place.name}, ${place.area}, Hyderabad`,
    description: `${place.description} Must try: ${place.mustTry.join(", ")}. Best time: ${place.bestTime.toLowerCase()}.`,
    path: getPlacePath(place.id),
    bannerUrl: getPlaceBannerPath(place.id),
    bannerAlt: `${place.name}, ${place.type} in ${place.area}, Hyderabad`,
  })
}

/** The place's own page, which is the link people share. */
export function getPlacePath(id: string) {
  return `/place/${id}`
}

/** The picture apps show with the place's link. */
export function getPlaceBannerPath(id: string) {
  return `/banners/places/${id}`
}

/** Describes a place to search engines. See https://schema.org/Place */
export function getPlaceJsonLd(place: Place) {
  return {
    "@context": "https://schema.org",
    "@type": "Place",
    name: place.name,
    description: place.description,
    url: `${SITE_URL}${getPlacePath(place.id)}`,
    image: `${SITE_URL}${getPlaceBannerPath(place.id)}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: place.area,
      addressLocality: "Hyderabad",
      addressRegion: "Telangana",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: place.lat,
      longitude: place.lng,
    },
  }
}
