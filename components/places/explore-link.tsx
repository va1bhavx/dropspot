import { buttonVariants } from "@/components/ui/button"
import Link from "next/link"

export default function ExploreLink() {
  return (
    <Link
      href="/explore"
      className={buttonVariants({ variant: "outline", size: "lg" })}
    >
      Explore places
    </Link>
  )
}
