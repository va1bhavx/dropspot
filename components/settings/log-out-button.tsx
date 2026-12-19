"use client"

import { Button } from "@/components/ui/button"
import { authClient, didAuthSucceed } from "@/lib/auth-client"
import { useState } from "react"
import { toast } from "sonner"

export default function LogOutButton() {
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleClick = async () => {
    setIsLoggingOut(true)
    const isLoggedOut = await didAuthSucceed(authClient.signOut())
    setIsLoggingOut(false)
    if (!isLoggedOut) toast.error("Couldn't log you out. Please try again.")
  }

  return (
    <Button
      variant="outline"
      className="h-10 text-sm"
      onClick={handleClick}
      disabled={isLoggingOut}
    >
      {isLoggingOut ? "Logging out…" : "Log out"}
    </Button>
  )
}
