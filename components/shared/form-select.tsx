"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

interface FormSelectProps {
  id?: string
  /** Sent with the form under this name */
  name?: string
  options: { value: string; label: string }[]
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  isInvalid?: boolean
  isDisabled?: boolean
  className?: string
  "aria-label"?: string
}

/** shadcn's Select, filled from a list of options. */
export default function FormSelect({
  id,
  name,
  options,
  defaultValue,
  value,
  onValueChange,
  placeholder,
  isInvalid,
  isDisabled,
  className,
  "aria-label": ariaLabel,
}: FormSelectProps) {
  return (
    <Select
      name={name}
      items={options}
      defaultValue={defaultValue}
      value={value}
      onValueChange={(newValue) => onValueChange?.(String(newValue ?? ""))}
      disabled={isDisabled}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={isInvalid || undefined}
        // shadcn sets the height through data-size, so ours must too to win
        className={cn("w-full text-sm data-[size=default]:h-9", className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
