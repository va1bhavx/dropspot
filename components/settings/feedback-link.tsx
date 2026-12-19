import PageSection from "@/components/shared/page-section"
import { buttonVariants } from "@/components/ui/button"
import { Message01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"

/** The way to the Feedback board on phones, where the dock has no room. */
export default function FeedbackLink() {
  return (
    <PageSection
      title="Feedback"
      description="Report a bug or share an idea, and see what the team is working on."
    >
      <Link
        href="/feedback"
        className={buttonVariants({
          variant: "outline",
          className: "h-10 text-sm",
        })}
      >
        <HugeiconsIcon icon={Message01Icon} aria-hidden="true" />
        Open the Feedback board
      </Link>
    </PageSection>
  )
}
