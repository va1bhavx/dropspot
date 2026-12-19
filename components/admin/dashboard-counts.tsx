import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import Link from "next/link"

interface DashboardCountsProps {
  counts: {
    drafts: number
    neverChecked: number
    oldChecks: number
    addedThisWeek: number
  }
}

export default function DashboardCounts({ counts }: DashboardCountsProps) {
  const cards = [
    {
      label: "Drafts waiting",
      value: counts.drafts,
      href: "/admin/places?status=draft",
    },
    {
      label: "Never checked",
      value: counts.neverChecked,
      href: "/admin/places?check=never",
    },
    {
      label: "Not checked in 6 months",
      value: counts.oldChecks,
      href: "/admin/places?check=old",
    },
    {
      label: "Added this week",
      value: counts.addedThisWeek,
      href: "/admin/places",
    },
  ]

  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ label, value, href }) => (
        <li key={label}>
          <Link
            href={href}
            className="block rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Card className="h-full transition-colors hover:bg-muted/50">
              <CardHeader>
                <CardDescription>{label}</CardDescription>
                <CardTitle className="text-2xl tabular-nums">{value}</CardTitle>
              </CardHeader>
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  )
}
