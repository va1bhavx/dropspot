"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ImageUploadIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { useEffect, useRef, useState } from "react"

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"]

interface ImageDropzoneProps {
  label: string
  value: File | null
  onChange: (file: File | null) => void
  maxSizeMb?: number
}

function ImagePreview({ file }: { file: File }) {
  const imageRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const url = URL.createObjectURL(file)
    if (imageRef.current) imageRef.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    // next/image can't optimise a local file that hasn't been uploaded
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imageRef}
      alt="Selected image preview"
      className="h-48 w-full rounded-lg bg-muted object-contain"
    />
  )
}

/** Picks one image by clicking or dragging, and previews it. */
export default function ImageDropzone({
  label,
  value,
  onChange,
  maxSizeMb = 10,
}: ImageDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selectFile = (file: File | undefined) => {
    if (!file) return
    if (!IMAGE_TYPES.includes(file.type)) {
      setError("Choose a PNG, JPG or WebP image.")
      return
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      setError(`Choose an image under ${maxSizeMb} MB.`)
      return
    }
    setError(null)
    onChange(file)
  }

  return (
    <div className="flex flex-col gap-2">
      {value ? (
        <>
          <ImagePreview file={value} />
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0 truncate text-muted-foreground">
              {value.name}
            </span>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => onChange(null)}
            >
              Remove
            </Button>
          </div>
        </>
      ) : (
        <label
          onDragOver={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setIsDragging(false)
            selectFile(event.dataTransfer.files[0])
          }}
          className={cn(
            "flex h-48 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input p-4 text-center transition-colors hover:bg-muted/50 has-focus-visible:border-ring has-focus-visible:ring-2 has-focus-visible:ring-ring/30",
            isDragging && "border-ring bg-muted"
          )}
        >
          <HugeiconsIcon icon={ImageUploadIcon} size={28} aria-hidden="true" />
          <span className="text-sm font-medium">{label}</span>
          <span className="text-muted-foreground">
            PNG, JPG or WebP, up to {maxSizeMb} MB
          </span>
          <input
            type="file"
            accept={IMAGE_TYPES.join(",")}
            className="sr-only"
            onChange={(event) => selectFile(event.target.files?.[0])}
          />
        </label>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
