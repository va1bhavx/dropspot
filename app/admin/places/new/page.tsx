import AdminPage from "@/components/admin/admin-page"
import PlaceForm from "@/components/admin/place-form"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { canPublish } from "@/lib/admin-roles"
import { getAdminUser } from "@/lib/server/admin-access"
import { getPlaceFormOptions } from "@/lib/server/admin-places"
import { getWaitingSuggestion } from "@/lib/server/admin-suggestions"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Add a place" }

export default async function NewPlacePage({
  searchParams,
}: PageProps<"/admin/places/new">) {
  const admin = await getAdminUser()
  if (!admin) return null

  // ?suggestion=12 starts from a suggestion that's still waiting
  const { suggestion: suggestionParam } = await searchParams
  const suggestionId = Number(suggestionParam)
  const suggestion =
    canPublish(admin.role) && Number.isInteger(suggestionId) && suggestionId > 0
      ? await getWaitingSuggestion(suggestionId)
      : null

  return (
    <AdminPage
      parents={[
        { label: "Admin", href: "/admin" },
        { label: "Places", href: "/admin/places" },
      ]}
      title="Add a place"
      description="It's saved as a draft. Nothing is public until an editor publishes it."
    >
      {suggestion && (
        <Alert className="max-w-xl">
          <AlertTitle>From a suggestion: {suggestion.name}</AlertTitle>
          <AlertDescription>
            The name, pin and area came from someone&apos;s suggestion. Check
            them, and fill in the rest. When it&apos;s published, their spot
            becomes this place and we email them.
          </AlertDescription>
        </Alert>
      )}
      <PlaceForm
        options={await getPlaceFormOptions()}
        isLocked={false}
        suggestion={suggestion ?? undefined}
      />
    </AdminPage>
  )
}
