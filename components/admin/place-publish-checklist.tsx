"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { usePlaceStatusChange } from "@/hooks/use-place-status-change"
import { PUBLISH_CHECKLIST } from "@/lib/place-input"
import { useState } from "react"

interface PlacePublishChecklistProps {
  placeId: string
}

/** Publishing a draft, once every check is ticked. */
export default function PlacePublishChecklist({
  placeId,
}: PlacePublishChecklistProps) {
  const { isChanging, changeStatus } = usePlaceStatusChange(placeId)
  const [ticked, setTicked] = useState<string[]>([])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ready to publish?</CardTitle>
        <CardDescription>
          Tick every check. The place appears on the site straight away.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-3 text-sm"
          onSubmit={(event) => {
            event.preventDefault()
            changeStatus("publish", {
              formData: new FormData(event.currentTarget),
            })
          }}
        >
          {PUBLISH_CHECKLIST.map((item) => (
            <Label
              key={item.name}
              className="flex items-start gap-2 font-normal"
            >
              <Checkbox
                name={item.name}
                checked={ticked.includes(item.name)}
                onCheckedChange={(isChecked) =>
                  setTicked((items) =>
                    isChecked
                      ? [...items, item.name]
                      : items.filter((name) => name !== item.name)
                  )
                }
              />
              {item.label}
            </Label>
          ))}
          <Button
            type="submit"
            className="h-9 self-start"
            disabled={isChanging || ticked.length < PUBLISH_CHECKLIST.length}
          >
            {isChanging ? "Publishing…" : "Publish"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
