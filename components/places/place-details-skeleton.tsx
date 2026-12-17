import { Skeleton } from "@/components/ui/skeleton"

export default function PlaceDetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading place"
      className="flex h-full flex-col gap-3"
    >
      <div className="flex justify-between">
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-8 w-18" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden px-1">
        <div className="flex items-center gap-3">
          <Skeleton className="size-12 rounded-xl" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-3.5 w-44" />
          </div>
        </div>
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-22" />
        <Skeleton className="h-14" />
        <Skeleton className="h-20" />
      </div>
      <Skeleton className="h-10 shrink-0" />
    </div>
  )
}
