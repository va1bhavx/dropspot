import { Badge } from "@/components/ui/badge"
import type { AdminSuggestion } from "@/lib/server/admin-suggestions"

const STATUS_BADGES = {
  waiting: { label: "Waiting", variant: "default" },
  drafted: { label: "Draft made", variant: "outline" },
  added: { label: "Added", variant: "secondary" },
  declined: { label: "Not added", variant: "secondary" },
} as const

interface SuggestionStatusBadgeProps {
  status: AdminSuggestion["status"]
}

export default function SuggestionStatusBadge({
  status,
}: SuggestionStatusBadgeProps) {
  const { label, variant } = STATUS_BADGES[status]
  return <Badge variant={variant}>{label}</Badge>
}
