import PlaceListSkeleton from "@/components/places/place-list-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

export default function CollectionsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your collections"
      className="flex h-full flex-col gap-3 overflow-hidden"
    >
      <div className="flex h-10 shrink-0 items-start justify-between">
        <div className="flex flex-col gap-2 pt-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-44" />
        </div>
        <Skeleton className="h-8 w-20" />
      </div>
      <Skeleton className="h-10 shrink-0 rounded-lg" />
      <div className="flex shrink-0 gap-2 p-1">
        <Skeleton className="h-7 w-9 rounded-lg" />
        <Skeleton className="h-7 w-20 rounded-lg" />
        <Skeleton className="h-7 w-16 rounded-lg" />
      </div>
      <PlaceListSkeleton />
    </div>
  )
}
