"use client"

import { sendMessageAction } from "@/app/admin/notifications/actions"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { MESSAGE_LIMITS } from "@/lib/notification-choices"
import { useState, useTransition } from "react"
import { toast } from "sonner"

interface SendMessageFormProps {
  /** How many devices would get it */
  deviceCount: number
}

const EMPTY_MESSAGE = { title: "", body: "", path: "/explore" }

export default function SendMessageForm({ deviceCount }: SendMessageFormProps) {
  const [message, setMessage] = useState(EMPTY_MESSAGE)
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({})
  const [isConfirming, setIsConfirming] = useState(false)
  const [isSending, startSending] = useTransition()
  const devices = `${deviceCount} ${deviceCount === 1 ? "device" : "devices"}`

  const change = (field: keyof typeof message, value: string) =>
    setMessage({ ...message, [field]: value })

  const send = () =>
    startSending(async () => {
      const result = await sendMessageAction(message)
      setIsConfirming(false)
      setErrors(result.fieldErrors ?? {})
      if (result.message) {
        toast.error(result.message)
        return
      }
      setMessage(EMPTY_MESSAGE)
      toast.success(
        `Delivered to ${result.sentCount} of ${result.deviceCount} devices.`
      )
    })

  return (
    <form
      className="flex max-w-xl flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setIsConfirming(true)
      }}
    >
      {/* Locked while confirming, so what is sent is what was checked */}
      <fieldset disabled={isConfirming} className="flex flex-col gap-4">
        <Field data-invalid={Boolean(errors.title) || undefined}>
          <FieldLabel htmlFor="message-title">Title</FieldLabel>
          <Input
            id="message-title"
            required
            maxLength={MESSAGE_LIMITS.title}
            value={message.title}
            onChange={(event) => change("title", event.target.value)}
            placeholder="5 late-night spots for this weekend 🌙"
            className="h-9 text-sm"
          />
          <FieldError>{errors.title?.[0]}</FieldError>
        </Field>
        <Field data-invalid={Boolean(errors.body) || undefined}>
          <FieldLabel htmlFor="message-body">Message</FieldLabel>
          <Textarea
            id="message-body"
            required
            maxLength={MESSAGE_LIMITS.body}
            value={message.body}
            onChange={(event) => change("body", event.target.value)}
            className="text-sm"
          />
          <FieldDescription>
            Up to {MESSAGE_LIMITS.body} letters. Phones show about the first
            100.
          </FieldDescription>
          <FieldError>{errors.body?.[0]}</FieldError>
        </Field>
        <Field data-invalid={Boolean(errors.path) || undefined}>
          <FieldLabel htmlFor="message-path">Opens</FieldLabel>
          <Input
            id="message-path"
            required
            value={message.path}
            onChange={(event) => change("path", event.target.value)}
            className="h-9 text-sm"
          />
          <FieldDescription>
            A DropSpot page, such as /explore?vibe=late-night or a place&apos;s
            link.
          </FieldDescription>
          <FieldError>{errors.path?.[0]}</FieldError>
        </Field>
      </fieldset>

      {isConfirming ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="text-sm">
            Send this to {devices}? You can&apos;t undo it.
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-9"
              disabled={isSending}
              onClick={() => setIsConfirming(false)}
            >
              Keep editing
            </Button>
            <Button
              type="button"
              className="h-9"
              disabled={isSending}
              onClick={send}
            >
              {isSending ? "Sending…" : "Send now"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" className="h-9" disabled={deviceCount === 0}>
            Send to {devices}
          </Button>
          {deviceCount === 0 && (
            <p className="text-sm text-muted-foreground">
              Nobody has turned notifications on yet.
            </p>
          )}
        </div>
      )}
    </form>
  )
}
