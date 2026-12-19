"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { SPOT_STATUSES, type SpotStatus } from "@/data/spot-statuses"
import { HugeiconsIcon } from "@hugeicons/react"

interface StatusPickerProps {
  value: SpotStatus
  onValueChange: (status: SpotStatus) => void
}

/** Want to go or Visited, chosen before saving. */
export default function StatusPicker({
  value,
  onValueChange,
}: StatusPickerProps) {
  return (
    <ToggleGroup
      aria-label="Have you been?"
      value={[value]}
      onValueChange={([next]) => {
        // Pressing the chosen one again sends an empty list, so ignore it
        if (next) onValueChange(next as SpotStatus)
      }}
      spacing={2}
      className="w-full"
    >
      {SPOT_STATUSES.map(({ value: status, label, icon }) => (
        <ToggleGroupItem
          key={status}
          value={status}
          variant="outline"
          className="h-10 flex-1 text-sm aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          <HugeiconsIcon icon={icon} aria-hidden="true" />
          {label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
