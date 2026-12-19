import { auth } from "@/lib/server/auth"
import {
  emailSettingsSchema,
  getEmailSettings,
  saveEmailSettings,
} from "@/lib/server/email-settings"

async function getUserId() {
  const { data: session } = await auth.getSession()
  return session?.user.id
}

const pleaseLogIn = () =>
  Response.json({ error: "Please log in." }, { status: 401 })

/** Which emails the logged-in person wants. */
export async function GET() {
  const userId = await getUserId()
  if (!userId) return pleaseLogIn()

  return Response.json(await getEmailSettings(userId))
}

/** Saves their choice, then replies with it. */
export async function POST(request: Request) {
  const userId = await getUserId()
  if (!userId) return pleaseLogIn()

  const body: unknown = await request.json().catch(() => null)
  const settings = emailSettingsSchema.safeParse(body)
  if (!settings.success) {
    return Response.json({ error: "We can't save that." }, { status: 400 })
  }

  await saveEmailSettings(userId, settings.data)
  return Response.json(settings.data)
}
