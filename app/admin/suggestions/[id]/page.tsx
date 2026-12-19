import AdminPage from "@/components/admin/admin-page"
import DeclineSuggestionModal from "@/components/admin/decline-suggestion-modal"
import SuggestionActions from "@/components/admin/suggestion-actions"
import SuggestionStatusBadge from "@/components/admin/suggestion-status-badge"
import EmptyState from "@/components/shared/empty-state"
import { buttonVariants } from "@/components/ui/button"
import { canPublish } from "@/lib/admin-roles"
import { formatDateTime } from "@/lib/format-date"
import { isWebLink } from "@/lib/my-place-rules"
import { getPinMapsUrl } from "@/lib/places"
import { getAdminUser } from "@/lib/server/admin-access"
import { getSuggestion } from "@/lib/server/admin-suggestions"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"

export const metadata: Metadata = { title: "Suggestion" }

function Detail({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  )
}

export default async function AdminSuggestionPage({
  params,
}: PageProps<"/admin/suggestions/[id]">) {
  const admin = await getAdminUser()
  if (!admin) return null

  const parents = [
    { label: "Admin", href: "/admin" },
    { label: "Suggestions", href: "/admin/suggestions" },
  ]
  if (!canPublish(admin.role)) {
    return (
      <AdminPage parents={parents} title="Suggestion">
        <EmptyState
          title="Only editors check suggestions"
          description="Ask an editor if you'd like to help with them."
        />
      </AdminPage>
    )
  }

  const { id } = await params
  const numericId = Number(id)
  const suggestion = Number.isInteger(numericId)
    ? await getSuggestion(numericId)
    : null
  if (!suggestion) notFound()

  const isWaiting = suggestion.status === "waiting"
  const linkClass = buttonVariants({ variant: "link", className: "h-auto p-0" })

  return (
    <AdminPage
      parents={parents}
      title={suggestion.name}
      badge={<SuggestionStatusBadge status={suggestion.status} />}
      description="Check the pin and the post. If it's a gem, turn it into a draft and fill in the rest."
      actions={isWaiting && <SuggestionActions suggestionId={suggestion.id} />}
    >
      {isWaiting && (
        <Suspense>
          <DeclineSuggestionModal
            suggestionId={suggestion.id}
            placeName={suggestion.name}
          />
        </Suspense>
      )}
      <dl className="grid max-w-xl gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2">
        <Detail label="Area">{suggestion.area ?? "Unknown"}</Detail>
        <Detail label="Suggested">
          {formatDateTime(suggestion.createdAt)}
        </Detail>
        <Detail label="Pin">
          <a
            href={getPinMapsUrl(suggestion)}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            Open the pin in Google Maps
          </a>
        </Detail>
        <Detail label="Post it came from">
          {suggestion.link && isWebLink(suggestion.link) ? (
            <a
              href={suggestion.link}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className={linkClass}
            >
              Open the post
            </a>
          ) : (
            "None"
          )}
        </Detail>
        {suggestion.placeId && (
          <Detail label="Draft">
            <Link
              href={`/admin/places/${suggestion.placeId}`}
              className={linkClass}
            >
              Open the draft
            </Link>
          </Detail>
        )}
        {suggestion.declineReason && (
          <Detail label="Why it wasn't added">
            {suggestion.declineReason}
          </Detail>
        )}
      </dl>
    </AdminPage>
  )
}
