interface BannerPinProps {
  emoji: string
  /** Width of the round part, in pixels */
  size: number
}

/** A map pin holding an emoji. */
export default function BannerPin({ emoji, size }: BannerPinProps) {
  return (
    <div
      tw="relative flex items-center justify-center"
      style={{ width: size, height: size * 1.22, paddingBottom: size * 0.22 }}
    >
      <svg
        width={size}
        height={size * 1.22}
        viewBox="0 0 100 122"
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <path d="M50 122 L18 88.4 A49.5 49.5 0 1 1 82 88.4 Z" fill="#f0f0eb" />
        <circle cx="50" cy="50" r="40" fill="#1f1f25" />
      </svg>
      <span style={{ fontSize: size * 0.44 }}>{emoji}</span>
    </div>
  )
}
