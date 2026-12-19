import AdminPage from "@/components/admin/admin-page"
import EmailPreviewFrame from "@/components/admin/email-preview-frame"
import {
  EMAIL_PREVIEWS,
  findEmailPreview,
} from "@/components/emails/email-previews"
import EmptyState from "@/components/shared/empty-state"
import { canManageTeam } from "@/lib/admin-roles"
import { EMAIL_FROM } from "@/lib/emails"
import { getAdminUser } from "@/lib/server/admin-access"
import { cn } from "@/lib/utils"
import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Emails" }

export default async function AdminEmailsPage({
  searchParams,
}: PageProps<"/admin/emails">) {
  const admin = await getAdminUser()
  if (!admin) return null

  const parents = [{ label: "Admin", href: "/admin" }]
  if (!canManageTeam(admin.role)) {
    return (
      <AdminPage parents={parents} title="Emails">
        <EmptyState
          title="Only super admins can see the emails"
          description="Ask a super admin if you need to check one."
        />
      </AdminPage>
    )
  }

  const { email } = await searchParams
  const selected =
    findEmailPreview(typeof email === "string" ? email : undefined) ??
    EMAIL_PREVIEWS[0]

  return (
    <AdminPage
      parents={parents}
      title="Emails"
      description="Every email DropSpot sends, shown with sample details. Nothing is sent from here."
    >
      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        <nav aria-label="Emails" className="flex flex-col gap-1">
          {EMAIL_PREVIEWS.map((preview) => (
            <Link
              key={preview.id}
              href={`/admin/emails?email=${preview.id}`}
              aria-current={preview.id === selected.id ? "page" : undefined}
              className={cn(
                "flex flex-col gap-0.5 rounded-lg px-3 py-2 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring",
                preview.id === selected.id && "bg-muted"
              )}
            >
              <span className="font-medium">{preview.name}</span>
              <span className="text-xs text-muted-foreground">
                {preview.whenSent}
              </span>
            </Link>
          ))}
        </nav>

        <div className="flex min-w-0 flex-col gap-4">
          <dl className="grid grid-cols-[4.5rem_1fr] gap-x-3 gap-y-1 rounded-xl border bg-card p-4 text-sm">
            <dt className="text-muted-foreground">From</dt>
            <dd>{EMAIL_FROM}</dd>
            <dt className="text-muted-foreground">To</dt>
            <dd>{selected.to}</dd>
            <dt className="text-muted-foreground">Subject</dt>
            <dd className="font-medium">{selected.subject}</dd>
          </dl>
          <EmailPreviewFrame
            src={`/admin/emails/${selected.id}`}
            title={`${selected.name} email`}
          />
        </div>
      </div>
    </AdminPage>
  )
}
