import FeedbackContent from "@/components/feedback/feedback-content"
import { getPageMetadata } from "@/lib/seo"

export const metadata = getPageMetadata("feedback")

export default function FeedbackPage() {
  return <FeedbackContent />
}
