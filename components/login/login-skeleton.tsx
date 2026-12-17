import { Skeleton } from "@/components/ui/skeleton"

export default function LoginSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading the login page"
      className="flex flex-col gap-5"
    >
      <Skeleton className="h-8 w-20" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-56" />
      </div>
      <Skeleton className="h-10" />
      <Skeleton className="h-3" />
      <Skeleton className="h-32" />
    </div>
  )
}
