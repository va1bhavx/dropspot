"use client"

import { addToMustTryAction } from "@/app/admin/places/actions"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { OwnPick } from "@/lib/server/reviews"
import { useTransition } from "react"
import { toast } from "sonner"

interface PeopleAlsoLoveProps {
  placeId: string
  picks: OwnPick[]
}

/** What reviewers typed as their favourite, which "Must try" doesn't have. */
export default function PeopleAlsoLove({
  placeId,
  picks,
}: PeopleAlsoLoveProps) {
  const [isAdding, startAdding] = useTransition()

  const add = (name: string) =>
    startAdding(async () => {
      const { message } = await addToMustTryAction(placeId, name)
      if (message) toast.error(message)
      else toast.success(`${name} is in Must try now.`)
    })

  return (
    <Card>
      <CardHeader>
        <CardTitle>People also love</CardTitle>
        <CardDescription>
          Typed by reviewers. Check it&apos;s real before you add it, and save
          any changes below first.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2 text-sm">
          {picks.map(({ name, total }) => (
            <li key={name} className="flex items-center gap-3">
              <span className="min-w-0 flex-1 wrap-anywhere">
                {name}{" "}
                <span className="text-muted-foreground">
                  ({total} {total === 1 ? "person" : "people"})
                </span>
              </span>
              <Button
                variant="outline"
                size="lg"
                disabled={isAdding}
                aria-label={`Add ${name} to Must try`}
                onClick={() => add(name)}
              >
                Add to Must try
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
