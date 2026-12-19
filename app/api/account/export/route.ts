import { getAccountExport } from "@/lib/server/account-export"
import { auth } from "@/lib/server/auth"

/** Everything we keep about the logged-in person, as a file to download. */
export async function GET() {
  const { data: session } = await auth.getSession()
  const userId = session?.user.id
  if (!userId) {
    return Response.json({ error: "Please log in." }, { status: 401 })
  }

  const data = await getAccountExport(userId)
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="dropspot-data.json"',
      "Cache-Control": "no-store",
    },
  })
}
