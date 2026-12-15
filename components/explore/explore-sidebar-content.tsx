import { Input } from "@/components/ui/input"
import { Search01FreeIcons } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

export default function ExploreSidebarContent() {
  return (
    <div>
      <div className="border-b pb-3">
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
        <div className="mt-4 flex w-full scrollbar-none items-center gap-2 overflow-x-auto [mask-image:linear-gradient(to_right,#000_calc(100%-3rem),transparent)]">
          <span className="shrink-0 rounded-lg bg-sidebar-primary px-1.5 py-1 font-sans text-xs text-secondary">
            Tab - 1
          </span>
          <span className="shrink-0 cursor-pointer rounded-lg px-1 py-1 font-sans text-xs hover:bg-muted">
            Tab - 2
          </span>
          <span className="shrink-0 cursor-pointer rounded-lg px-1 py-1 font-sans text-xs hover:bg-muted">
            Tab - 3
          </span>
          <span className="shrink-0 cursor-pointer rounded-lg px-1 py-1 font-sans text-xs hover:bg-muted">
            Tab - 4
          </span>
          <span className="shrink-0 cursor-pointer rounded-lg px-1 py-1 font-sans text-xs hover:bg-muted">
            Tab - 5
          </span>
          <span className="shrink-0 cursor-pointer rounded-lg px-1 py-1 font-sans text-xs hover:bg-muted">
            Tab - 6
          </span>
          <span className="shrink-0 cursor-pointer rounded-lg px-1 py-1 font-sans text-xs hover:bg-muted">
            Tab - 7
          </span>
          <span className="shrink-0 cursor-pointer rounded-lg px-1 py-1 font-sans text-xs hover:bg-muted">
            Tab - 8
          </span>
        </div>
      </div>
    </div>
  )
}
