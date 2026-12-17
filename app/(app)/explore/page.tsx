import ExploreSidebarContent from "@/components/explore/explore-sidebar-content"
import { getPageMetadata } from "@/lib/seo"

export const metadata = getPageMetadata("explore")

export default function ExplorePage() {
  return <ExploreSidebarContent />
}
