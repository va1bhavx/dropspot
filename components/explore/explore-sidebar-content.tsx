import { Input } from "@/components/ui/input"
import { Search01FreeIcons } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

export default function ExploreSidebarContent() {
  return (
    <div className="relative">
      <HugeiconsIcon
        icon={Search01FreeIcons}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2"
        size={20}
      />
      <Input
        aria-label="Search spots, areas, dishes"
        placeholder="Search spots, areas, dishes..."
        className="h-10 pl-9"
      />
    </div>
  )
}
