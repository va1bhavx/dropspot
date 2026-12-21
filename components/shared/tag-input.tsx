"use client"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Cancel01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"

interface TagInputProps {
  id: string
  /** Each tag is sent with the form under this name */
  name: string
  defaultTags: string[]
  maxTags: number
  maxLength: number
  placeholder?: string
  /** Changes how a tag looks, not what's sent */
  formatTag?: (tag: string) => string
  isInvalid?: boolean
}

/** A box for typing several short things. Enter or a comma adds each one. */
export default function TagInput({
  id,
  name,
  defaultTags,
  maxTags,
  maxLength,
  placeholder,
  formatTag = (tag) => tag,
  isInvalid,
}: TagInputProps) {
  const [tags, setTags] = useState(defaultTags)
  const [text, setText] = useState("")
  const isFull = tags.length >= maxTags

  const add = (typed: string) => {
    const next = [...tags]
    for (const part of typed.split(/[,\n]/)) {
      const tag = part.trim().replace(/\s+/g, " ").slice(0, maxLength)
      const isRepeated = next.some(
        (item) => item.toLowerCase() === tag.toLowerCase()
      )
      if (tag && !isRepeated && next.length < maxTags) next.push(tag)
    }
    setTags(next)
    setText("")
  }

  return (
    <div className="flex flex-col gap-2">
      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li key={tag}>
              <input type="hidden" name={name} value={tag} />
              <Badge variant="secondary" className="h-7 gap-1 pr-1 text-sm">
                {formatTag(tag)}
                <button
                  type="button"
                  aria-label={`Remove ${formatTag(tag)}`}
                  onClick={() => setTags(tags.filter((item) => item !== tag))}
                  className="grid size-5 place-items-center rounded-full hover:bg-muted-foreground/20 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <HugeiconsIcon icon={Cancel01Icon} size={12} />
                </button>
              </Badge>
            </li>
          ))}
        </ul>
      )}
      <Input
        id={id}
        value={text}
        disabled={isFull}
        onChange={({ target }) =>
          target.value.includes(",") ? add(target.value) : setText(target.value)
        }
        onKeyDown={(event) => {
          // Enter would send the whole form
          if (event.key !== "Enter" || event.nativeEvent.isComposing) return
          event.preventDefault()
          add(text)
        }}
        // So a name isn't lost when someone saves without pressing Enter
        onBlur={() => add(text)}
        placeholder={isFull ? `That's all ${maxTags}` : placeholder}
        aria-invalid={isInvalid || undefined}
        className="h-9 text-sm"
      />
    </div>
  )
}
