import { Skeleton } from "@/components/ui/skeleton"

export default function ProfileLoading() {
  return (
    <div role="status" aria-label="Loading your profile">
      <Skeleton className="h-6 w-16" />
    </div>
  )
}
