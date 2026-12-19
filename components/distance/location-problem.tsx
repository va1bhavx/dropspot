"use client"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { LOCATION_PROBLEMS } from "@/data/location-problems"
import type { LocationStatus } from "@/lib/current-location"
import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

interface LocationProblemProps {
  status: LocationStatus
  onRetry: () => void
  /** More ways forward, shown next to Try again */
  children?: React.ReactNode
}

/** Says why the location can't be used, with a way to try again. */
export default function LocationProblem({
  status,
  onRetry,
  children,
}: LocationProblemProps) {
  const problem = LOCATION_PROBLEMS[status]
  if (!problem) return null

  return (
    <Alert>
      <HugeiconsIcon icon={Alert02Icon} aria-hidden="true" />
      <AlertTitle>{problem.title}</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-2">
        <p>{problem.description}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
          {children}
        </div>
      </AlertDescription>
    </Alert>
  )
}
