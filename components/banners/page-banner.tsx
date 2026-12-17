import type { PageSeo } from "@/data/page-seo"
import BannerFrame from "./banner-frame"
import BannerPin from "./banner-pin"

interface PageBannerProps {
  page: PageSeo
  logo: string
}

const PIN_SPOTS = [
  { left: 50, top: 60, size: 150 },
  { left: 250, top: 170, size: 190 },
  { left: 60, top: 350, size: 160 },
]

export default function PageBanner({ page, logo }: PageBannerProps) {
  return (
    <BannerFrame
      logo={logo}
      picture={page.bannerEmojis.map((emoji, index) => {
        const { left, top, size } = PIN_SPOTS[index]
        return (
          <div key={emoji} tw="absolute flex" style={{ left, top }}>
            <BannerPin emoji={emoji} size={size} />
          </div>
        )
      })}
    >
      <span tw="text-7xl leading-tight" style={{ fontFamily: "Merriweather" }}>
        {page.bannerTitle}
      </span>
    </BannerFrame>
  )
}
