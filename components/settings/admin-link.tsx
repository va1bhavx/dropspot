"use client"

import { buttonVariants } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useIsTeamMember } from "@/hooks/use-is-team-member"
import { UserShield01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import PageSection from "@/components/shared/page-section"

/** A way into the admin from Settings, for the team. On phones it's the only one. */
export default function AdminLink() {
  if (!useIsTeamMember()) return null

  return (
    <>
      <Separator />
      <PageSection
        title="DropSpot team"
        description="Add and check places, and see suggestions."
      >
        <Link
          href="/admin"
          className={buttonVariants({
            variant: "outline",
            className: "h-10 text-sm",
          })}
        >
          <HugeiconsIcon icon={UserShield01Icon} aria-hidden="true" />
          Open the admin
        </Link>
      </PageSection>
    </>
  )
}
