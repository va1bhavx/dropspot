"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

interface FilterChipsProps<Value extends string> {
  label: string
  /** With a `count`, the chip also shows how many things it holds. */
  options: readonly { value: Value; label: string; count?: number }[]
  value: Value
  onValueChange: (value: Value) => void
}

/** A single-choice row of filters that scrolls sideways when it runs out of space. */
export default function FilterChips<Value extends string>({
  label,
  options,
  value,
  onValueChange,
}: FilterChipsProps<Value>) {
  return (
    <div className="scrollbar-none overflow-x-auto mask-[linear-gradient(to_right,#000_calc(100%-3rem),transparent)] p-1">
      <ToggleGroup
        aria-label={label}
        value={[value]}
        onValueChange={([nextValue]) => {
          // Pressing the active filter again sends an empty list, so ignore it
          if (nextValue) onValueChange(nextValue as Value)
        }}
        className="pr-10"
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className="rounded-lg aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {option.label}
            {option.count !== undefined && (
              <span className="text-[0.85em] tabular-nums opacity-70">
                {option.count}
              </span>
            )}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}
