import ExploreLink from "@/components/places/explore-link"
import { Item } from "@/components/ui/item"
import type { SavedSpots } from "@/lib/saved-spots"
import Link from "next/link"

interface ProfileStatsProps {
  savedSpots: SavedSpots
}

export default function ProfileStats({ savedSpots }: ProfileStatsProps) {
  const statuses = Object.values(savedSpots.statuses)
  const stats = [
    { label: "Saved", count: statuses.length, href: "/collections" },
    {
      label: "Visited",
      count: statuses.filter((status) => status === "visited").length,
      href: "/collections?status=visited",
    },
    {
      label: "Lists",
      count: savedSpots.lists.length,
      href: "/collections?view=lists",
    },
  ]

  return (
    <div className="flex flex-col gap-3">
      <ul aria-label="Your map in numbers" className="grid grid-cols-3 gap-2">
        {stats.map(({ label, count, href }) => (
          <li key={label}>
            <Item
              variant="outline"
              render={<Link href={href} />}
              className="flex-col gap-0"
            >
              <span className="text-xl font-medium">{count}</span>
              <span className="text-muted-foreground">{label}</span>
            </Item>
          </li>
        ))}
      </ul>
      {statuses.length === 0 && (
        <div className="flex flex-col items-start gap-2">
          <p className="text-xs text-muted-foreground">
            Save your first spot from our Hyderabad picks.
          </p>
          <ExploreLink />
        </div>
      )}
    </div>
  )
}
