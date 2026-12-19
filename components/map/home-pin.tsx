import { Home01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

/** The person's home on the map. */
export default function HomePin() {
  return (
    <span
      role="img"
      aria-label="Your home"
      className="grid size-7 place-items-center rounded-full border border-border bg-popover text-popover-foreground shadow-md"
    >
      <HugeiconsIcon
        icon={Home01Icon}
        size={14}
        strokeWidth={2.2}
        aria-hidden="true"
      />
    </span>
  )
}
