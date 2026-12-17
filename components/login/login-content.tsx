"use client"

import { Button, buttonVariants } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft01Icon, GoogleIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { useState } from "react"
import EmailCodeForm from "./email-code-form"

export default function LoginContent() {
  const [showNotice, setShowNotice] = useState(false)

  // TODO: start Google sign-in or send the email code once Neon Auth is connected
  const handleLogin = () => setShowNotice(true)

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/profile"
        className={buttonVariants({
          variant: "ghost",
          size: "lg",
          className: "self-start",
        })}
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden="true" />
        Profile
      </Link>

      <header>
        <h1 className="text-base font-medium">Log in or sign up</h1>
        <p className="text-xs text-muted-foreground">
          No password needed, even for a new account.
        </p>
      </header>

      <Button variant="outline" className="h-10 text-sm" onClick={handleLogin}>
        <HugeiconsIcon icon={GoogleIcon} aria-hidden="true" />
        Continue with Google
      </Button>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <Separator className="flex-1" />
        or
        <Separator className="flex-1" />
      </div>

      <EmailCodeForm onSubmit={handleLogin} />

      {/* Always present, so screen readers announce the text when it appears */}
      <p role="status" className="text-center text-sm text-muted-foreground">
        {showNotice &&
          "Login isn't connected yet. Your spots are still saved on this device."}
      </p>
    </div>
  )
}
