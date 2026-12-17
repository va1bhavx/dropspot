"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useState } from "react"

interface EmailCodeFormProps {
  onSubmit: (email: string) => void
}

export default function EmailCodeForm({ onSubmit }: EmailCodeFormProps) {
  const [email, setEmail] = useState("")
  const [hasError, setHasError] = useState(false)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // The browser's own email check, shown with our message
    const isValid = event.currentTarget.checkValidity()
    setHasError(!isValid)
    if (isValid) onSubmit(email.trim())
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
            setHasError(false)
          }}
          aria-invalid={hasError}
          aria-describedby="login-email-hint"
          className="h-10 px-3 text-base md:text-sm"
        />
        <p
          id="login-email-hint"
          role={hasError ? "alert" : undefined}
          className={cn(
            "text-xs",
            hasError ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {hasError
            ? "Enter a full email address, such as you@example.com."
            : "We'll email you a code to log in."}
        </p>
      </div>
      <Button type="submit" className="h-10 text-sm" disabled={!email.trim()}>
        Email me a code
      </Button>
    </form>
  )
}
