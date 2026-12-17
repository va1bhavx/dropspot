import PageBanner from "@/components/banners/page-banner"
import { PAGE_SEO, type SeoPage } from "@/data/page-seo"
import { createBannerImage, getBannerLogo } from "@/lib/server/banner-image"

// The banners are made once, when the site is built
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(PAGE_SEO).map((page) => ({ page }))
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/banners/[page]">
) {
  // Only the pages listed above get here
  const page = PAGE_SEO[(await params).page as SeoPage]
  return createBannerImage(
    <PageBanner page={page} logo={await getBannerLogo()} />
  )
}
