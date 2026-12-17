import { Bookmark02Icon, Tick02Icon } from "@hugeicons/core-free-icons"

export const SPOT_STATUSES = [
  { value: "want-to-go", label: "Want to go", icon: Bookmark02Icon },
  { value: "visited", label: "Visited", icon: Tick02Icon },
] as const

export type SpotStatus = (typeof SPOT_STATUSES)[number]["value"]
