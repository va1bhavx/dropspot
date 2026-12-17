import CollectionsContent from "@/components/collections/collections-content"
import { Suspense } from "react"

export default function CollectionsPage() {
  return (
    <Suspense>
      <CollectionsContent />
    </Suspense>
  )
}
