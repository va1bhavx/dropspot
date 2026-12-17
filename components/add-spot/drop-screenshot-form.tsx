"use client"

import ImageDropzone from "@/components/shared/image-dropzone"
import { Button } from "@/components/ui/button"

interface DropScreenshotFormProps {
  value: File | null
  onChange: (file: File | null) => void
  onSubmit: (screenshot: File) => void
}

export default function DropScreenshotForm({
  value,
  onChange,
  onSubmit,
}: DropScreenshotFormProps) {
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (value) onSubmit(value)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <ImageDropzone
        label="Choose or drop a screenshot"
        value={value}
        onChange={onChange}
      />
      <Button type="submit" className="h-10 text-sm" disabled={!value}>
        Find this spot
      </Button>
    </form>
  )
}
