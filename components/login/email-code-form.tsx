"use client"

import { Button } from "@/components/ui/button"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { Label } from "@/components/ui/label"
import { authClient, didAuthSucceed } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { useState } from "react"

// Neon Auth sends 6 digits
const CODE_LENGTH = 6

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

  // Runs by itself when the last digit is entered, and from the button
  const checkCode = async (fullCode: string) => {
    if (isChecking) return
    setIsChecking(true)
    const isCorrect = await didAuthSucceed(
      authClient.signIn.emailOtp({ email, otp: fullCode })
    )
    setIsChecking(false)
    if (isCorrect) return
    setHasError(true)
    setCode("")
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        checkCode(code)
      }}
      className="flex flex-col gap-5"
    >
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
        <InputOTP
          id="login-code"
          autoFocus
          maxLength={CODE_LENGTH}
          pattern={REGEXP_ONLY_DIGITS}
          // Copied codes often include spaces or dashes
          pasteTransformer={(text) => text.replace(/\D/g, "")}
          value={code}
          onChange={(newCode) => {
            setCode(newCode)
            setHasError(false)
          }}
          onComplete={checkCode}
          aria-invalid={hasError}
          aria-describedby="login-code-hint"
        >
          <InputOTPGroup className="w-full">
            {Array.from({ length: CODE_LENGTH }, (_, index) => (
              <InputOTPSlot
                key={index}
                index={index}
                aria-invalid={hasError}
                className="h-12 flex-1 text-lg"
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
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
        disabled={code.length < CODE_LENGTH || isChecking}
      >
        {isChecking ? "Checking…" : "Log in"}
      </Button>
    </form>
  )
}
