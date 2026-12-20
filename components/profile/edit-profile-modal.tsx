"use client"

import ResponsiveModal from "@/components/shared/responsive-modal"
import { useUrlModal } from "@/hooks/use-url-modal"
import { authClient } from "@/lib/auth-client"
import EditProfileForm from "./edit-profile-form"

export default function EditProfileModal() {
  const { isOpen, close } = useUrlModal("edit-profile")
  const { data: session } = authClient.useSession()
  if (!session) return null

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={close}
      title="Edit your profile"
      description="Both are optional. Only you and the DropSpot team can see them."
    >
      {/* Made fresh each time, so it starts with what's saved */}
      {isOpen && <EditProfileForm user={session.user} onDone={close} />}
    </ResponsiveModal>
  )
}
