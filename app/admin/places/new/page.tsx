import AdminPage from "@/components/admin/admin-page"
import PlaceForm from "@/components/admin/place-form"
import { getAdminUser } from "@/lib/server/admin-access"
import { getPlaceFormOptions } from "@/lib/server/admin-places"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Add a place" }

export default async function NewPlacePage() {
  const admin = await getAdminUser()
  if (!admin) return null

  return (
    <AdminPage
      parents={[
        { label: "Admin", href: "/admin" },
        { label: "Places", href: "/admin/places" },
      ]}
      title="Add a place"
      description="It's saved as a draft. Nothing is public until an editor publishes it."
    >
      <PlaceForm options={await getPlaceFormOptions()} isLocked={false} />
    </AdminPage>
  )
}
