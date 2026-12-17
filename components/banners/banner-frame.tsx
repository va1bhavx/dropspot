import { SITE_NAME, SITE_URL } from "@/lib/seo"

interface BannerFrameProps {
  /** The logo as a data URL */
  logo: string
  /** The text on the left */
  children: React.ReactNode
  /** The picture on the right, 480px wide */
  picture: React.ReactNode
}

// A made-up street pattern, not a real map
const STREETS = [
  "M 560 -20 C 640 180 600 330 720 650",
  "M 900 -20 C 860 160 980 300 940 650",
  "M 1120 -20 C 1060 220 1160 420 1090 650",
  "M 540 120 C 760 90 940 190 1220 130",
  "M 560 330 C 780 300 980 400 1220 330",
  "M 600 540 C 800 480 1010 570 1220 510",
]

/**
 * The shared look of every banner. Banners become images through `next/og`,
 * which supports only flexbox and needs `tw` instead of `className`.
 */
export default function BannerFrame({
  logo,
  children,
  picture,
}: BannerFrameProps) {
  return (
    <div tw="flex h-full w-full bg-[#131316] text-[#f0f0eb]">
      <svg
        width="1200"
        height="630"
        viewBox="0 0 1200 630"
        style={{ position: "absolute" }}
      >
        {STREETS.map((street) => (
          <path
            key={street}
            d={street}
            fill="none"
            stroke="#2b2b34"
            strokeWidth="14"
          />
        ))}
      </svg>
      {/* Fades the streets out behind the text */}
      <div
        tw="absolute top-0 left-0 flex h-full w-[900px]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #131316 62%, rgba(19, 19, 22, 0))",
        }}
      />

      <div tw="flex w-[720px] flex-col justify-between py-16 pl-16">
        <div tw="flex items-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- next/og can't use next/image */}
          <img src={logo} alt="" width={64} height={64} />
          <span tw="ml-4 text-4xl">{SITE_NAME}</span>
        </div>
        <div tw="flex flex-col">{children}</div>
        <span tw="text-3xl text-[#a1a1aa]">{new URL(SITE_URL).host}</span>
      </div>
      <div tw="relative flex w-[480px] items-center justify-center">
        {picture}
      </div>
    </div>
  )
}
