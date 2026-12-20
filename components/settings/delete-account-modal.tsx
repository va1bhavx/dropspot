"use client"

import ResponsiveModal from "@/components/shared/responsive-modal"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useUrlModal } from "@/hooks/use-url-modal"
import { authClient, didAuthSucceed } from "@/lib/auth-client"
import { clearLocalData } from "@/lib/local-data"
import { turnOffNotifications } from "@/lib/notifications"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

const CONFIRM_WORD = "DELETE"

export default function DeleteAccountModal() {
  const { isOpen, close } = useUrlModal("delete-account")
  const router = useRouter()
  const [typed, setTyped] = useState("")
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    setIsDeleting(true)
    const reply = await fetch("/api/account", { method: "DELETE" }).catch(
      () => null
    )
    if (!reply?.ok) {
      setIsDeleting(false)
      toast.error("Couldn't delete your account. Please try again.")
      return
    }

    clearLocalData()
    // The server forgot this device with the account, so the browser should too
    await turnOffNotifications().catch(console.error)
    // The login is already gone, so this only clears the browser's cookie
    await didAuthSucceed(authClient.signOut())
    // Replace, so Back doesn't reopen this modal on a deleted account
    router.replace("/explore")
    toast("Your account was deleted")
  }

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={close}
      title="Delete your account?"
      description="This deletes your login, spots, lists, own places, suggestions and settings. You can't undo it."
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (typed === CONFIRM_WORD) handleDelete()
        }}
      >
        <Field>
          <FieldLabel htmlFor="delete-confirm">
            Type {CONFIRM_WORD} to confirm
          </FieldLabel>
          <Input
            id="delete-confirm"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            className="h-10 text-base md:text-sm"
          />
          <FieldDescription>
            To keep a copy first, use Download my data.
          </FieldDescription>
        </Field>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-10 flex-1 text-sm"
            onClick={close}
          >
            Keep my account
          </Button>
          <Button
            type="submit"
            variant="destructive"
            className="h-10 flex-1 text-sm"
            disabled={typed !== CONFIRM_WORD || isDeleting}
          >
            {isDeleting ? "Deleting…" : "Delete my account"}
          </Button>
        </div>
      </form>
    </ResponsiveModal>
  )
}
