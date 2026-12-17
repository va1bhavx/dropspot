"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient, didAuthSucceed } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"

interface EmailCodeFormProps {
  email: string
  onChangeEmail: () => void
}

/** Step 2 of email login: checks the code. LoginContent moves on once it's right. */
export default function EmailCodeForm({
  email,
  onChangeEmail,
}: EmailCodeFormProps) {
  const [code, setCode] = useState("")
  const [hasError, setHasError] = useState(false)
  const [isChecking, setIsChecking] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsChecking(true)
    const isCorrect = await didAuthSucceed(
      authClient.signIn.emailOtp({ email, otp: code })
    )
    setHasError(!isCorrect)
    setIsChecking(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Button
        type="button"
        variant="ghost"
        size="lg"
        className="self-start"
        onClick={onChangeEmail}
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden="true" />
        Change email or resend
      </Button>

      <header>
        <h1 className="text-base font-medium">Check your email</h1>
        <p className="text-xs break-words text-muted-foreground">
          We sent a code to {email}. It may be in your spam folder.
        </p>
      </header>

      <div className="flex flex-col gap-2">
        <Label htmlFor="login-code">Code</Label>
        <Input
          id="login-code"
          autoFocus
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={(event) => {
            // Copied codes often include spaces
            setCode(event.target.value.replace(/\s/g, ""))
            setHasError(false)
          }}
          aria-invalid={hasError}
          aria-describedby="login-code-hint"
          className="h-10 px-3 text-base md:text-sm"
        />
        <p
          id="login-code-hint"
          role={hasError ? "alert" : undefined}
          className={cn(
            "text-xs",
            hasError ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {hasError
            ? "That code didn't work. Check it, or go back to get a new one."
            : "Use the newest code if you asked for more than one."}
        </p>
      </div>

      <Button
        type="submit"
        className="h-10 text-sm"
        disabled={!code || isChecking}
      >
        {isChecking ? "Checking…" : "Log in"}
      </Button>
    </form>
  )
}
