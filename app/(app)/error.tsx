"use client"

import EmptyState from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"

interface PageErrorProps {
  retry: () => void
}

/** Shown in the panel when one page breaks. The map and menu keep working. */
export default function PageError({ retry }: PageErrorProps) {
  return (
    <div role="alert">
      <EmptyState
        title="This page didn't load"
        description="Your saved spots are safe. Try again, or pick another page."
      >
        <Button className="h-10 px-4 text-sm" onClick={retry}>
          Try again
        </Button>
      </EmptyState>
    </div>
  )
}
