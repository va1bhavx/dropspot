"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient, didAuthSucceed } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { useState } from "react"

interface EmailFormProps {
  onCodeSent: (email: string) => void
}

/** Step 1 of email login: asks for the email and sends a code to it. */
export default function EmailForm({ onCodeSent }: EmailFormProps) {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [isSending, setIsSending] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // The browser's own email check, shown with our message
    if (!event.currentTarget.checkValidity()) {
      setError("Enter a full email address, such as you@example.com.")
      return
    }

    setIsSending(true)
    const isSent = await didAuthSucceed(
      authClient.emailOtp.sendVerificationOtp({
        email: email.trim(),
        type: "sign-in",
      })
    )
    setIsSending(false)

    if (!isSent) {
      setError("We couldn't send the code. Wait a minute, then try again.")
      return
    }
    onCodeSent(email.trim())
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="login-email">Email</Label>
        <Input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setError("")
          }}
          aria-invalid={Boolean(error)}
          aria-describedby="login-email-hint"
          className="h-10 px-3 text-base md:text-sm"
        />
        <p
          id="login-email-hint"
          role={error ? "alert" : undefined}
          className={cn(
            "text-xs",
            error ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {error || "We'll email you a code to log in."}
        </p>
      </div>
      <Button
        type="submit"
        className="h-10 text-sm"
        disabled={!email.trim() || isSending}
      >
        {isSending ? "Sending…" : "Email me a code"}
      </Button>
    </form>
  )
}
