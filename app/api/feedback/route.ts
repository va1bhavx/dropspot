import { auth } from "@/lib/server/auth"
import {
  feedbackInputSchema,
  listFeedback,
  sendFeedback,
} from "@/lib/server/feedback"

async function getUserId() {
  const { data: session } = await auth.getSession()
  return session?.user.id
}

const pleaseLogIn = () =>
  Response.json({ error: "Log in to see and send feedback." }, { status: 401 })

/** Every report on the board, for someone logged in. */
export async function GET() {
  const userId = await getUserId()
  if (!userId) return pleaseLogIn()

  return Response.json(await listFeedback(userId))
}

/** Sends a new report to the New column. */
export async function POST(request: Request) {
  const userId = await getUserId()
  if (!userId) return pleaseLogIn()

  const body: unknown = await request.json().catch(() => null)
  const input = feedbackInputSchema.safeParse(body)
  if (!input.success) {
    return Response.json(
      { error: "Add a title and a description, then try again." },
      { status: 400 }
    )
  }

  const browser = request.headers.get("user-agent")
  const { error } = await sendFeedback(userId, input.data, browser)
  if (error) return Response.json({ error }, { status: 429 })
  return Response.json({ isSent: true })
}
