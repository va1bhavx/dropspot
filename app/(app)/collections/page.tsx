import CollectionsContent from "@/components/collections/collections-content"
import { getPageMetadata } from "@/lib/seo"

export const metadata = getPageMetadata("collections")

export default function CollectionsPage() {
  return <CollectionsContent />
}
