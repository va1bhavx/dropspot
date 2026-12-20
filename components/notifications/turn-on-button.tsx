"use client"

import { Button } from "@/components/ui/button"
import { turnOnNotifications } from "@/lib/notifications"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { toast } from "sonner"

interface TurnOnButtonProps {
  className?: string
}

/** Asks the browser's permission, then turns notifications on. */
export default function TurnOnButton({ className }: TurnOnButtonProps) {
  const [isTurningOn, setIsTurningOn] = useState(false)

  const handleClick = async () => {
    setIsTurningOn(true)
    try {
      await turnOnNotifications()
    } catch {
      toast.error(
        "Couldn't turn notifications on. Check your connection and try again."
      )
    }
    setIsTurningOn(false)
  }

  return (
    <Button
      className={cn("h-10 text-sm", className)}
      disabled={isTurningOn}
      onClick={handleClick}
    >
      {isTurningOn ? "Turning on…" : "Turn on notifications"}
    </Button>
  )
}
