import ExploreSidebarContent from "@/components/explore/explore-sidebar-content"
import { Suspense } from "react"

export default function MapPage() {
  return (
    <Suspense>
      <ExploreSidebarContent />
    </Suspense>
  )
}
