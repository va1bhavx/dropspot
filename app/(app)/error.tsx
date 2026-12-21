"use client"

import EmptyState from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { useReportCrash } from "@/hooks/use-report-crash"

interface PageErrorProps {
  error: unknown

  retry: () => void
}

/** Shown in the panel when one page breaks. The map and menu keep working. */
export default function PageError({ error, retry }: PageErrorProps) {
  useReportCrash(error)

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
