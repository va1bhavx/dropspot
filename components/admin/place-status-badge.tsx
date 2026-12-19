import { Badge } from "@/components/ui/badge"

const STATUS_BADGES = {
  draft: { label: "Draft", variant: "outline" },
  published: { label: "Published", variant: "default" },
  closed: { label: "Closed", variant: "secondary" },
} as const

interface PlaceStatusBadgeProps {
  status: keyof typeof STATUS_BADGES
}

export default function PlaceStatusBadge({ status }: PlaceStatusBadgeProps) {
  const { label, variant } = STATUS_BADGES[status]
  return <Badge variant={variant}>{label}</Badge>
}
