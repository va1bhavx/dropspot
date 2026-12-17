import ExploreSidebarContent from "@/components/explore/explore-sidebar-content"
import { getPageMetadata } from "@/lib/seo"

export const metadata = getPageMetadata("map")

export default function MapPage() {
  return <ExploreSidebarContent />
}
