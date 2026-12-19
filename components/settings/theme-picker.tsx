"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { ComputerIcon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useTheme } from "next-themes"
import PageSection from "@/components/shared/page-section"

const THEMES = [
  { value: "system", label: "Auto", icon: ComputerIcon },
  { value: "light", label: "Light", icon: Sun03Icon },
  { value: "dark", label: "Dark", icon: Moon02Icon },
]

export default function ThemePicker() {
  const { theme, setTheme } = useTheme()

  return (
    <PageSection
      title="Appearance"
      description="Auto follows your device's setting."
    >
      <ToggleGroup
        aria-label="Appearance"
        value={theme ? [theme] : []}
        onValueChange={([nextTheme]) => {
          // Pressing the active theme again sends an empty list, so ignore it
          if (nextTheme) setTheme(nextTheme)
        }}
        className="w-full"
      >
        {THEMES.map(({ value, label, icon }) => (
          <ToggleGroupItem
            key={value}
            value={value}
            variant="outline"
            className="h-10 flex-1 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            <HugeiconsIcon icon={icon} aria-hidden="true" />
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </PageSection>
  )
}
