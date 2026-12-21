import AdminPage from "@/components/admin/admin-page"
import ClosePlaceModal from "@/components/admin/close-place-modal"
import PeopleAlsoLove from "@/components/admin/people-also-love"
import PlaceForm from "@/components/admin/place-form"
import PlacePublishChecklist from "@/components/admin/place-publish-checklist"
import PlaceStatusActions from "@/components/admin/place-status-actions"
import PlaceStatusBadge from "@/components/admin/place-status-badge"
import { canEditPlace, canPublish } from "@/lib/admin-roles"
import { formatDate } from "@/lib/format-date"
import { getAdminUser } from "@/lib/server/admin-access"
import { getAdminPlace, getPlaceFormOptions } from "@/lib/server/admin-places"
import { getOwnPicks } from "@/lib/server/reviews"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"

export const metadata: Metadata = { title: "Edit place" }

export default async function EditPlacePage({
  params,
}: PageProps<"/admin/places/[id]">) {
  const admin = await getAdminUser()
  if (!admin) return null

  const { id } = await params
  const [place, options] = await Promise.all([
    getAdminPlace(id),
    getPlaceFormOptions(),
  ])
  if (!place) notFound()

  const isLocked = !canEditPlace(admin.role, place.status)
  const isPublisher = canPublish(admin.role)
  const ownPicks = isPublisher ? await getOwnPicks(id) : []
  const lastChecked = `Last checked: ${
    place.lastCheckedAt ? formatDate(place.lastCheckedAt) : "never"
  }.`
  const note = isLocked
    ? "Only editors can change a place once it's published or closed."
    : !isPublisher && place.status === "draft"
      ? "An editor checks drafts and publishes them."
      : ""

  return (
    <AdminPage
      parents={[
        { label: "Admin", href: "/admin" },
        { label: "Places", href: "/admin/places" },
      ]}
      title={place.name}
      badge={<PlaceStatusBadge status={place.status} />}
      description={`${lastChecked} ${note}`.trim()}
      actions={
        <PlaceStatusActions
          placeId={place.id}
          status={place.status}
          canPublish={isPublisher}
        />
      }
    >
      {isPublisher && place.status !== "closed" && (
        <Suspense>
          <ClosePlaceModal placeId={place.id} placeName={place.name} />
        </Suspense>
      )}
      {isPublisher && place.status === "draft" && (
        <PlacePublishChecklist placeId={place.id} />
      )}
      {ownPicks.length > 0 && (
        <PeopleAlsoLove placeId={place.id} picks={ownPicks} />
      )}
      <PlaceForm
        // Shows the saved values again after a restore elsewhere
        key={`${place.id}-${JSON.stringify(place)}`}
        place={place}
        options={options}
        isLocked={isLocked}
      />
    </AdminPage>
  )
}
