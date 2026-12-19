"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { useState } from "react"

interface EmailPreviewFrameProps {
  /** The address that returns the email's HTML */
  src: string
  title: string
}

const VIEWS = [
  { value: "desktop", label: "Desktop" },
  { value: "phone", label: "Phone" },
  { value: "text", label: "Plain text" },
] as const

type View = (typeof VIEWS)[number]["value"]

/** Shows an email at desktop or phone width, or as plain text. */
export default function EmailPreviewFrame({
  src,
  title,
}: EmailPreviewFrameProps) {
  const [view, setView] = useState<View>("desktop")

  return (
    <div className="flex flex-col gap-3">
      <ToggleGroup
        aria-label="How to show the email"
        value={[view]}
        onValueChange={(values: string[]) => {
          // Keeps one view picked when the active one is pressed again
          if (values[0]) setView(values[0] as View)
        }}
        variant="outline"
        className="self-start"
      >
        {VIEWS.map((item) => (
          <ToggleGroupItem key={item.value} value={item.value}>
            {item.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <div className="flex justify-center rounded-xl border bg-muted/40 p-3 md:p-6">
        <iframe
          key={view}
          title={title}
          src={view === "text" ? `${src}?format=text` : src}
          // Scripts are blocked. Same origin is needed for the email to load,
          // and links still open in a new tab.
          sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          className={cn(
            "h-[720px] w-full rounded-lg bg-white shadow-sm",
            view === "phone" && "max-w-[375px]"
          )}
        />
      </div>
    </div>
  )
}
