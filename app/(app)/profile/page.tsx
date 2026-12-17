import ProfileContent from "@/components/profile/profile-content"
import { getPageMetadata } from "@/lib/seo"

export const metadata = getPageMetadata("profile")

export default function ProfilePage() {
  return <ProfileContent />
}
