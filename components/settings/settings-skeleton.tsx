import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

export default function SettingsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your settings"
      className="flex flex-col gap-5"
    >
      <Skeleton className="h-5 w-20" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-10" />
      </div>
      <Separator />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
      </div>
    </div>
  )
}
