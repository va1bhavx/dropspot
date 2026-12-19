import { Badge } from "@/components/ui/badge"
import { FEEDBACK_TYPE_LABELS, type FeedbackType } from "@/lib/feedback-rules"

const VARIANTS = {
  bug: "destructive",
  idea: "secondary",
  update: "outline",
  task: "outline",
} as const

interface FeedbackTypeBadgeProps {
  type: FeedbackType
}

/** Bug, Idea, Update or Task. Used on the public board and in the admin. */
export default function FeedbackTypeBadge({ type }: FeedbackTypeBadgeProps) {
  return <Badge variant={VARIANTS[type]}>{FEEDBACK_TYPE_LABELS[type]}</Badge>
}
