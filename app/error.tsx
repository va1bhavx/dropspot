"use client"

import FullPageMessage from "@/components/shared/full-page-message"
import { Button } from "@/components/ui/button"

interface AppErrorProps {
  retry: () => void
}

/** Shown when the map or the app's frame breaks, so nothing else can be used. */
export default function AppError({ retry }: AppErrorProps) {
  return (
    <FullPageMessage
      title="We took a wrong turn"
      description="Something went wrong on our side. Your saved spots are safe."
    >
      <Button className="h-10 px-4 text-sm" onClick={retry}>
        Try again
      </Button>
    </FullPageMessage>
  )
}
