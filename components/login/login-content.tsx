"use client"

import { buttonVariants } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { authClient } from "@/lib/auth-client"
import { getNextPath } from "@/lib/login-path"
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import EmailForm from "./email-form"
import EmailCodeForm from "./email-code-form"
import GoogleLoginButton from "./google-login-button"

export default function LoginContent() {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const [codeSentTo, setCodeSentTo] = useState<string | null>(null)
  // Set when another page sent them here, such as the admin
  const nextPath = getNextPath(useSearchParams().get("next"))
  const isForAdmin = nextPath.startsWith("/admin")

  // Runs after a correct code, and when someone already logged in opens this page
  useEffect(() => {
    if (session) router.replace(nextPath)
  }, [session, router, nextPath])

  if (codeSentTo) {
    return (
      <EmailCodeForm
        email={codeSentTo}
        onChangeEmail={() => setCodeSentTo(null)}
      />
    )
  }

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
          {isForAdmin
            ? "To use the admin, log in with the email you were invited with."
            : "No password needed, even for a new account."}
        </p>
      </header>

      <GoogleLoginButton nextPath={nextPath} />

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <Separator className="flex-1" />
        or
        <Separator className="flex-1" />
      </div>

      <EmailForm onCodeSent={setCodeSentTo} />

      <p className="text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4">
        By continuing, you agree to our <Link href="/terms">terms</Link> and{" "}
        <Link href="/privacy">privacy policy</Link>.
      </p>
    </div>
  )
}
