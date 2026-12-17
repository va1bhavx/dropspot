import BrandLogo from "@/components/shared/brand-logo"
import { Skeleton } from "@/components/ui/skeleton"

const PIN_POSITIONS = [
  "top-[6%] left-[70%]",
  "top-[30%] left-[18%]",
  "top-[36%] left-[64%]",
  "top-[58%] left-[28%]",
  "top-[70%] left-[62%]",
]

/**
 * Covers the map area until the map is ready. It's the first thing people see,
 * so it shows our name.
 */
export default function MapSkeleton() {
  return (
    <div
      role="status"
      className="relative h-full min-w-0 flex-1 overflow-hidden bg-muted"
    >
      {PIN_POSITIONS.map((position) => (
        <Skeleton
          key={position}
          className={`absolute h-7 w-28 rounded-full bg-foreground/10 ${position}`}
        />
      ))}
      {/* Higher on phones, where page panels cover the lower part of the map */}
      <div className="absolute inset-x-0 top-[14%] flex -translate-y-1/2 flex-col items-center gap-3 md:top-1/2">
        <BrandLogo className="size-12 rounded-2xl shadow-lg motion-safe:animate-bounce" />
        <p className="text-sm font-medium">Loading your map…</p>
      </div>
    </div>
  )
}
