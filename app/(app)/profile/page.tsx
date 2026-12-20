import EditProfileModal from "@/components/profile/edit-profile-modal"
import ProfileContent from "@/components/profile/profile-content"
import { getPageMetadata } from "@/lib/seo"
import { Suspense } from "react"

export const metadata = getPageMetadata("profile")

export default function ProfilePage() {
  return (
    <>
      <ProfileContent />
      <Suspense>
        <EditProfileModal />
      </Suspense>
    </>
  )
}
