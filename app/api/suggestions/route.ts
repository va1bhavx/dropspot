import { myPlaceSchema, status } from "@/lib/server/account-changes"
import { auth } from "@/lib/server/auth"
import { suggestPlace } from "@/lib/server/suggest-place"
import { z } from "zod"

const suggestionSchema = z.object({ place: myPlaceSchema, status })

/** Suggests one of someone's own places to DropSpot. Needs a login. */
export async function POST(request: Request) {
  const { data: session } = await auth.getSession()
  if (!session) {
    return Response.json(
      { isSent: false, error: "Log in to suggest a place." },
      { status: 401 }
    )
  }

  const body: unknown = await request.json().catch(() => null)
  const suggestion = suggestionSchema.safeParse(body)
  if (!suggestion.success) {
    return Response.json(
      { isSent: false, error: "We can't send that. Check the name and link." },
      { status: 400 }
    )
  }

  const { place, status: spotStatus } = suggestion.data
  const result = await suggestPlace(session.user.id, place, spotStatus)
  return Response.json(result, { status: result.isSent ? 200 : 429 })
}
