import { accountChangeSchema } from "@/lib/server/account-changes"
import { changeAccountData, getAccountData } from "@/lib/server/account-data"
import { auth } from "@/lib/server/auth"
import { deleteAccount } from "@/lib/server/delete-account"

async function getUserId() {
  const { data: session } = await auth.getSession()
  return session?.user.id
}

const pleaseLogIn = () =>
  Response.json({ error: "Please log in." }, { status: 401 })

/** Everything the logged-in person saved. */
export async function GET() {
  const userId = await getUserId()
  if (!userId) return pleaseLogIn()

  return Response.json(await getAccountData(userId))
}

/** Makes one change, then replies with everything they saved. */
export async function POST(request: Request) {
  const userId = await getUserId()
  if (!userId) return pleaseLogIn()

  const body: unknown = await request.json().catch(() => null)
  const change = await accountChangeSchema.safeParseAsync(body)
  if (!change.success) {
    return Response.json({ error: "We can't save that." }, { status: 400 })
  }

  await changeAccountData(userId, change.data)
  return Response.json(await getAccountData(userId))
}

/** Deletes the logged-in person's account and everything in it. */
export async function DELETE() {
  const userId = await getUserId()
  if (!userId) return pleaseLogIn()

  await deleteAccount(userId)
  return new Response(null, { status: 204 })
}
