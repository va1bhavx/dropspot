"use client"

import { getInitials } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { isOurAvatar } from "@/data/avatars"
import { authClient, didAuthSucceed } from "@/lib/auth-client"
import { useState } from "react"
import { toast } from "sonner"
import AvatarPicker from "./avatar-picker"

const NAME_LIMIT = 50

interface EditProfileFormProps {
  user: { name: string; email: string; image?: string | null }
  onDone: () => void
}

/** A name and a picture. Both can be left empty. */
export default function EditProfileForm({
  user,
  onDone,
}: EditProfileFormProps) {
  const [name, setName] = useState(user.name)
  const [image, setImage] = useState(user.image ?? "")
  const [isSaving, setIsSaving] = useState(false)
  const photo = user.image && !isOurAvatar(user.image) ? user.image : null

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsSaving(true)
    const isSaved = await didAuthSucceed(
      authClient.updateUser({ name: name.trim(), image: image || null })
    )
    setIsSaving(false)
    if (!isSaved) {
      toast.error("Couldn't save that. Check your connection and try again.")
      return
    }
    toast.success("Profile saved")
    onDone()
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-5">
      <Field>
        <FieldLabel htmlFor="profile-name">Name (optional)</FieldLabel>
        <Input
          id="profile-name"
          value={name}
          maxLength={NAME_LIMIT}
          autoComplete="name"
          onChange={(event) => setName(event.target.value)}
          className="h-10 text-base md:text-sm"
        />
      </Field>
      <Field>
        <FieldTitle id="profile-picture">Picture (optional)</FieldTitle>
        <AvatarPicker
          labelledBy="profile-picture"
          value={image}
          onChange={setImage}
          initials={getInitials({ name, email: user.email })}
          photo={photo}
        />
        {photo && image !== photo && (
          <FieldDescription>
            This replaces your Google photo. You can&apos;t switch back to it
            here later.
          </FieldDescription>
        )}
      </Field>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-10 flex-1 text-sm"
          onClick={onDone}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="h-10 flex-1 text-sm"
          disabled={isSaving}
        >
          {isSaving ? "Saving…" : "Save"}
        </Button>
      </div>
    </form>
  )
}
