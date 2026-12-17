import ExploreSidebarContent from "@/components/explore/explore-sidebar-content"
import { Suspense } from "react"

export default function ExplorePage() {
  return (
    <Suspense>
      <ExploreSidebarContent />
    </Suspense>
  )
}
