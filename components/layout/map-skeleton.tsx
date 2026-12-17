import { Skeleton } from "@/components/ui/skeleton"

const PIN_POSITIONS = [
  "top-[14%] left-[60%]",
  "top-[30%] left-[18%]",
  "top-[42%] left-[52%]",
  "top-[58%] left-[28%]",
  "top-[70%] left-[62%]",
]

/** Covers the map area with placeholder pins until the map is ready. */
export default function MapSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading map"
      className="relative h-full min-w-0 flex-1 overflow-hidden bg-muted"
    >
      {PIN_POSITIONS.map((position) => (
        <Skeleton
          key={position}
          className={`absolute h-7 w-28 rounded-full bg-foreground/10 ${position}`}
        />
      ))}
    </div>
  )
}
