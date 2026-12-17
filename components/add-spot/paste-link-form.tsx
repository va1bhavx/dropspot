"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { parseSpotLink } from "@/lib/spot-link"
import { useState } from "react"

interface PasteLinkFormProps {
  value: string
  onChange: (value: string) => void
  onSubmit: (link: string) => void
}

export default function PasteLinkForm({
  value,
  onChange,
  onSubmit,
}: PasteLinkFormProps) {
  const [hasError, setHasError] = useState(false)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const link = parseSpotLink(value)
    setHasError(!link)
    if (link) onSubmit(link)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="spot-link">Link to the post or video</Label>
        <Input
          id="spot-link"
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder="https://www.instagram.com/reel/..."
          value={value}
          onChange={(event) => {
            onChange(event.target.value)
            setHasError(false)
          }}
          aria-invalid={hasError}
          aria-describedby="spot-link-hint"
          className="h-10 px-3 text-base md:text-sm"
        />
        <p
          id="spot-link-hint"
          role={hasError ? "alert" : undefined}
          className={hasError ? "text-destructive" : "text-muted-foreground"}
        >
          {hasError
            ? "Paste a full link to an Instagram, YouTube or X post."
            : "Works with Instagram, YouTube and X."}
        </p>
      </div>
      <Button type="submit" className="h-10 text-sm" disabled={!value.trim()}>
        Find this spot
      </Button>
    </form>
  )
}
