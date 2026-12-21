import { auth } from "@/lib/server/auth"
import { reportInputSchema, reportReview } from "@/lib/server/reviews"

/** Asks the team to look at a review. Needs a login. */
export async function POST(
  request: Request,
  { params }: RouteContext<"/api/reviews/[id]/report">
) {
  const { data: session } = await auth.getSession()
  if (!session) {
    return Response.json({ error: "Log in to report it." }, { status: 401 })
  }

  const id = Number((await params).id)
  const body: unknown = await request.json().catch(() => null)
  const input = reportInputSchema.safeParse(body)
  if (!Number.isSafeInteger(id) || !input.success) {
    return Response.json(
      { error: "Pick a reason, then try again." },
      { status: 400 }
    )
  }

  const { error } = await reportReview(session.user.id, id, input.data.reason)
  if (error) return Response.json({ error }, { status: 422 })
  return Response.json({ isSent: true })
}
