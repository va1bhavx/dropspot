"use client"

import FullPageMessage from "@/components/shared/full-page-message"
import { buttonVariants } from "@/components/ui/button"
import { getLoginPath } from "@/lib/login-path"
import Link from "next/link"
import { usePathname } from "next/navigation"
import SwitchAccountButton from "./switch-account-button"

interface AdminAccessMessageProps {
  /** Leave out for someone who isn't logged in */
  email?: string
}

/** Shown instead of the admin to anyone who may not use it. */
export default function AdminAccessMessage({ email }: AdminAccessMessageProps) {
  // Logging in brings them back to the page they opened, such as a link in an email
  const pathname = usePathname()

  if (!email) {
    return (
      <FullPageMessage
        title="Log in to use the admin"
        description="The admin area is for the DropSpot team. Log in with the email you were invited with."
      >
        <Link
          href={getLoginPath(pathname)}
          className={buttonVariants({ className: "h-10 px-4 text-sm" })}
        >
          Log in
        </Link>
      </FullPageMessage>
    )
  }

  return (
    <FullPageMessage
      title="You don't have access"
      description={`You're logged in as ${email}. If you were invited with another email, log in with that one. Otherwise, ask a super admin to invite this email.`}
    >
      <SwitchAccountButton />
      <Link
        href="/explore"
        className={buttonVariants({
          variant: "outline",
          className: "h-10 px-4 text-sm",
        })}
      >
        Back to DropSpot
      </Link>
    </FullPageMessage>
  )
}
