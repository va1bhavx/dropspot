import FullPageMessage from "@/components/shared/full-page-message"
import { buttonVariants } from "@/components/ui/button"
import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Page not found | DropSpot" }

export default function NotFound() {
  return (
    <FullPageMessage
      title="This spot isn't on our map"
      description="The link may be old or mistyped. There's still plenty to find in Hyderabad."
    >
      <Link
        href="/explore"
        className={buttonVariants({ className: "h-10 px-4 text-sm" })}
      >
        Explore places
      </Link>
    </FullPageMessage>
  )
}
