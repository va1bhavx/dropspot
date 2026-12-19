"use client"

import { Button } from "@/components/ui/button"
import { authClient, didAuthSucceed } from "@/lib/auth-client"
import { getLoginPath } from "@/lib/login-path"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

/** Logs out, then opens the login page set to come back here. */
export default function SwitchAccountButton() {
  const router = useRouter()
  const pathname = usePathname()
  const [isSwitching, setIsSwitching] = useState(false)

  const handleClick = async () => {
    setIsSwitching(true)
    // The app's AccountSync clears the old account's spots from this browser
    if (await didAuthSucceed(authClient.signOut())) {
      router.push(getLoginPath(pathname))
      return
    }
    setIsSwitching(false)
    toast.error("Couldn't log you out. Please try again.")
  }

  return (
    <Button
      className="h-10 px-4 text-sm"
      onClick={handleClick}
      disabled={isSwitching}
    >
      {isSwitching ? "Logging out…" : "Log in with another email"}
    </Button>
  )
}
