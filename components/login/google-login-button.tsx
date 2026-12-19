"use client"

import { Button } from "@/components/ui/button"
import { authClient, didAuthSucceed } from "@/lib/auth-client"
import { getLoginPath } from "@/lib/login-path"
import { GoogleIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useSearchParams } from "next/navigation"
import { useState } from "react"

interface GoogleLoginButtonProps {
  /** Where to go once Google has logged them in */
  nextPath: string
}

export default function GoogleLoginButton({
  nextPath,
}: GoogleLoginButtonProps) {
  // Neon Auth adds ?error= when someone cancels or Google turns them away
  const cameBackWithError = useSearchParams().has("error")
  const [isOpening, setIsOpening] = useState(false)
  const [hasFailed, setHasFailed] = useState(cameBackWithError)

  const handleClick = async () => {
    setIsOpening(true)
    setHasFailed(false)
    // On success the browser leaves for Google, so only a failure continues
    const isLeaving = await didAuthSucceed(
      authClient.signIn.social({
        provider: "google",
        callbackURL: nextPath,
        errorCallbackURL: getLoginPath(nextPath),
      })
    )
    if (!isLeaving) {
      setHasFailed(true)
      setIsOpening(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="outline"
        className="h-10 text-sm"
        onClick={handleClick}
        disabled={isOpening}
      >
        <HugeiconsIcon icon={GoogleIcon} aria-hidden="true" />
        {isOpening ? "Opening Google…" : "Continue with Google"}
      </Button>
      {hasFailed && (
        <p role="alert" className="text-xs text-destructive">
          Google login didn&apos;t finish. Try again, or use your email.
        </p>
      )}
    </div>
  )
}
