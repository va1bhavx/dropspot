import AdminPage from "@/components/admin/admin-page"
import HideFeedbackButton from "@/components/admin/hide-feedback-button"
import MoveFeedbackForm from "@/components/admin/move-feedback-form"
import FeedbackTypeBadge from "@/components/feedback/feedback-type-badge"
import EmptyState from "@/components/shared/empty-state"
import { Badge } from "@/components/ui/badge"
import { canPublish } from "@/lib/admin-roles"
import { FEEDBACK_STATUS_LABELS } from "@/lib/feedback-rules"
import { formatDateTime } from "@/lib/format-date"
import { getAdminUser } from "@/lib/server/admin-access"
import { getAdminFeedback } from "@/lib/server/admin-feedback"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = { title: "Feedback" }

function Detail({
  label,
  children,
  isWide,
}: {
  label: string
  children: React.ReactNode
  isWide?: boolean
}) {
  return (
    <div
      className={
        isWide ? "flex flex-col gap-0.5 sm:col-span-2" : "flex flex-col gap-0.5"
      }
    >
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm break-words whitespace-pre-line">{children}</dd>
    </div>
  )
}

const ACTION_LABELS = {
  hidden: "Hidden from the board",
  shown: "Shown on the board again",
}

export default async function AdminFeedbackReportPage({
  params,
}: PageProps<"/admin/feedback/[id]">) {
  const admin = await getAdminUser()
  if (!admin) return null

  const parents = [
    { label: "Admin", href: "/admin" },
    { label: "Feedback", href: "/admin/feedback" },
  ]
  if (!canPublish(admin.role)) {
    return (
      <AdminPage parents={parents} title="Feedback">
        <EmptyState
          title="Only editors look after feedback"
          description="Ask an editor if you'd like to help with it."
        />
      </AdminPage>
    )
  }

  const { id } = await params
  const numericId = Number(id)
  const report = Number.isInteger(numericId)
    ? await getAdminFeedback(numericId)
    : null
  if (!report) notFound()

  return (
    <AdminPage
      parents={parents}
      title={report.title}
      badge={
        <span className="flex gap-1.5">
          <FeedbackTypeBadge type={report.type} />
          <Badge variant="outline">
            {FEEDBACK_STATUS_LABELS[report.status]}
          </Badge>
          {report.isHidden && <Badge variant="secondary">Hidden</Badge>}
        </span>
      }
      description="Only the team sees who sent it and their browser. The board shows everything else, without their name."
      actions={
        <HideFeedbackButton feedbackId={report.id} isHidden={report.isHidden} />
      }
    >
      <div className="flex flex-col gap-6">
        <dl className="grid max-w-xl gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2">
          <Detail label="Sent by">
            {report.senderName ? `${report.senderName}, ` : ""}
            {report.senderEmail}
          </Detail>
          <Detail label="Sent">{formatDateTime(report.createdAt)}</Detail>
          <Detail label="Description" isWide>
            {report.description}
          </Detail>
          {report.extra && (
            <Detail label="Anything else" isWide>
              {report.extra}
            </Detail>
          )}
          {report.latestNote && (
            <Detail label="Note on the board" isWide>
              {report.latestNote}
            </Detail>
          )}
          <Detail label="Browser" isWide>
            <span className="text-xs text-muted-foreground">
              {report.browser ?? "Unknown"}
            </span>
          </Detail>
        </dl>

        <MoveFeedbackForm
          // A new form after each move, so the choices match the new column
          key={report.status}
          feedbackId={report.id}
          status={report.status}
        />

        {report.changes.length > 0 && (
          <section className="flex max-w-xl flex-col gap-2">
            <h2 className="text-sm font-medium">What happened</h2>
            <ol className="flex flex-col gap-2 text-sm">
              {report.changes.map((change) => (
                <li key={change.id} className="rounded-lg border p-3">
                  <p>
                    {change.action === "moved" && change.toStatus
                      ? `Moved to ${FEEDBACK_STATUS_LABELS[change.toStatus]}`
                      : ACTION_LABELS[change.action as "hidden" | "shown"]}
                    {change.note && (
                      <span className="text-muted-foreground">
                        : {change.note}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {change.byName || "A former team member"} ·{" "}
                    {formatDateTime(change.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </AdminPage>
  )
}
