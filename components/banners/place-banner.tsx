import { formatPrice, getVibeLabel, type Place } from "@/lib/places"
import BannerFrame from "./banner-frame"
import BannerPin from "./banner-pin"

interface PlaceBannerProps {
  place: Place
  logo: string
}

export default function PlaceBanner({ place, logo }: PlaceBannerProps) {
  return (
    <BannerFrame
      logo={logo}
      picture={<BannerPin emoji={place.emoji} size={330} />}
    >
      <span tw="text-7xl leading-tight" style={{ fontFamily: "Merriweather" }}>
        {place.name}
      </span>
      <span tw="mt-5 text-4xl text-[#d4d4d8]">
        {`${place.area} · ${place.type} · ${formatPrice(place.priceLevel)}`}
      </span>
      <div tw="mt-8 flex">
        {place.vibes.slice(0, 3).map((vibe) => (
          <span
            key={vibe}
            tw="mr-3 rounded-full border-2 border-[#3f3f46] bg-[#1f1f25] px-6 py-2 text-2xl"
          >
            {getVibeLabel(vibe)}
          </span>
        ))}
      </div>
    </BannerFrame>
  )
}
