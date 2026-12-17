import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Share01Icon,
  SmartPhone01Icon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"

const BENEFITS = [
  { icon: SmartPhone01Icon, text: "Keep your spots and lists on every device" },
  { icon: Share01Icon, text: "Share a list with friends using a link" },
  { icon: UserCircleIcon, text: "Add your name and photo to lists you share" },
]

export default function LoginCard() {
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>
          <h2>Take your map with you</h2>
        </CardTitle>
        <CardDescription>
          With an account, you&apos;ll be able to:
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2">
          {BENEFITS.map(({ icon, text }) => (
            <li key={text} className="flex items-center gap-2">
              <HugeiconsIcon
                icon={icon}
                size={16}
                aria-hidden="true"
                className="shrink-0 text-muted-foreground"
              />
              {text}
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Link
          href="/login"
          className={buttonVariants({ className: "h-10 w-full text-sm" })}
        >
          Log in or sign up
        </Link>
      </CardFooter>
    </Card>
  )
}
