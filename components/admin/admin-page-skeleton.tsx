import { Skeleton } from "@/components/ui/skeleton"

export default function AdminPageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col">
      <div className="flex h-12 items-center gap-2 border-b px-3">
        <Skeleton className="size-7" />
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="flex flex-col gap-5 p-4 md:p-6">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-9 w-full max-w-xl" />
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </div>
      </div>
    </div>
  )
}
