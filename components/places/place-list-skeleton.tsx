import { Skeleton } from "@/components/ui/skeleton"

const ROW_COUNT = 8

/** Matches the row layout in `place-list.tsx`, so nothing jumps when it loads. */
export default function PlaceListSkeleton() {
  return (
    <div className="flex flex-col gap-1 overflow-hidden">
      {Array.from({ length: ROW_COUNT }, (_, index) => (
        <div
          key={index}
          className="flex h-15.5 shrink-0 items-center gap-2.5 px-2"
        >
          <Skeleton className="size-10 shrink-0 rounded-lg" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-8 w-16 shrink-0" />
        </div>
      ))}
    </div>
  )
}
