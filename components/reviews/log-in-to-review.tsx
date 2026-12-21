import EmptyState from "@/components/shared/empty-state"
import { buttonVariants } from "@/components/ui/button"
import { getLoginPath } from "@/lib/login-path"
import Link from "next/link"

interface LogInToReviewProps {
  title: string
  description: string
  /** Where to come back to afterwards */
  nextPath: string
}

/** Shown to guests in place of the review and report forms. */
export default function LogInToReview({
  title,
  description,
  nextPath,
}: LogInToReviewProps) {
  return (
    <EmptyState title={title} description={description}>
      <Link
        href={getLoginPath(nextPath)}
        className={buttonVariants({ className: "h-10 text-sm" })}
      >
        Log in or sign up
      </Link>
    </EmptyState>
  )
}
