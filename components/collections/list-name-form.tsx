"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSavedSpots } from "@/hooks/use-saved-spots"
import { useState } from "react"

interface ListNameFormProps {
  initialName?: string
  nameIdeas?: string[]
  submitLabel: string
  onSubmit: (name: string) => void
}

export default function ListNameForm({
  initialName = "",
  nameIdeas = [],
  submitLabel,
  onSubmit,
}: ListNameFormProps) {
  const { lists } = useSavedSpots()
  const [name, setName] = useState(initialName)
  const [isTaken, setIsTaken] = useState(false)

  const isNameTaken = (text: string) =>
    text !== initialName &&
    lists.some((list) => list.name.toLowerCase() === text.toLowerCase())

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmedName = name.trim()
    if (isNameTaken(trimmedName)) {
      setIsTaken(true)
      return
    }
    onSubmit(trimmedName)
    // Ready for another new list, but unchanged while renaming
    if (!initialName) setName("")
  }

  const changeName = (nextName: string) => {
    setName(nextName)
    setIsTaken(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="list-name">List name</Label>
        <Input
          id="list-name"
          autoComplete="off"
          maxLength={40}
          placeholder="Best biryani"
          value={name}
          onChange={(event) => changeName(event.target.value)}
          aria-invalid={isTaken}
          aria-describedby={isTaken ? "list-name-error" : undefined}
          className="h-10 px-3 text-base md:text-sm"
        />
        {isTaken && (
          <p id="list-name-error" role="alert" className="text-destructive">
            You already have a list with this name. Choose another.
          </p>
        )}
        {nameIdeas.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {nameIdeas
              .filter((idea) => !isNameTaken(idea))
              .map((idea) => (
                <Button
                  key={idea}
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => changeName(idea)}
                >
                  {idea}
                </Button>
              ))}
          </div>
        )}
      </div>
      <Button type="submit" className="h-10 text-sm" disabled={!name.trim()}>
        {submitLabel}
      </Button>
    </form>
  )
}
