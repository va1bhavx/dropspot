import PlaceListSkeleton from "@/components/places/place-list-skeleton"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

export default function ExploreSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading places"
      className="flex h-full flex-col gap-3 overflow-hidden"
    >
      <Skeleton className="h-10 shrink-0" />
      <div className="flex shrink-0 gap-2 overflow-hidden p-1">
        <Skeleton className="h-7 w-9 shrink-0 rounded-lg" />
        <Skeleton className="h-7 w-24 shrink-0 rounded-lg" />
        <Skeleton className="h-7 w-20 shrink-0 rounded-lg" />
        <Skeleton className="h-7 w-20 shrink-0 rounded-lg" />
      </div>
      <Separator />
      <div>
        <div className="flex h-11 flex-col gap-2 px-2 pt-1">
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="h-3 w-56" />
        </div>
        <PlaceListSkeleton />
      </div>
    </div>
  )
}
