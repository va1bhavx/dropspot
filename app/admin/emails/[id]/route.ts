import { findEmailPreview } from "@/components/emails/email-previews"
import { canManageTeam } from "@/lib/admin-roles"
import { getAdminUser } from "@/lib/server/admin-access"
import { SITE_URL } from "@/lib/seo"
import { render } from "@react-email/components"

/**
 * One email as the inbox would get it, for the preview page's frame.
 * Add `?format=text` for the plain-text version sent alongside it.
 */
export async function GET(
  request: Request,
  { params }: RouteContext<"/admin/emails/[id]">
) {
  const admin = await getAdminUser()
  if (!admin || !canManageTeam(admin.role)) {
    return new Response("Not found", { status: 404 })
  }

  const preview = findEmailPreview((await params).id)
  if (!preview) return new Response("Not found", { status: 404 })

  const url = new URL(request.url)
  const isPlainText = url.searchParams.get("format") === "text"
  const email = await render(preview.email, { plainText: isPlainText })
  // Real emails load the logo from the live site. A new logo may not be
  // deployed yet, so the preview loads it from this server instead.
  const body = email.replaceAll(
    `${SITE_URL}/email-logo.png`,
    `${url.origin}/email-logo.png`
  )

  return new Response(body, {
    headers: {
      "Content-Type": `${isPlainText ? "text/plain" : "text/html"}; charset=utf-8`,
      "Cache-Control": "no-store",
    },
  })
}
