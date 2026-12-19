import { Skeleton } from "@/components/ui/skeleton"

export default function FeedbackSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading the Feedback board"
      className="flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-9 w-28" />
      </div>
      <Skeleton className="h-10" />
      <Skeleton className="h-32" />
      <Skeleton className="h-32" />
    </div>
  )
}
