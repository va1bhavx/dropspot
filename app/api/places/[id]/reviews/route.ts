import { auth } from "@/lib/server/auth"
import { getPublishedPlace } from "@/lib/server/places"
import {
  deleteReview,
  getPlaceReviews,
  reviewInputSchema,
  saveReview,
} from "@/lib/server/reviews"

type Context = RouteContext<"/api/places/[id]/reviews">

async function getUserId() {
  const { data: session } = await auth.getSession()
  return session?.user.id ?? null
}

const refuse = (error: string, status: number) =>
  Response.json({ error }, { status })

/** A place's reviews. Guests can read them too. */
export async function GET(_request: Request, { params }: Context) {
  const { id } = await params
  return Response.json(await getPlaceReviews(id, await getUserId()))
}

/** Adds the person's review, or changes the one they have. */
export async function PUT(request: Request, { params }: Context) {
  const userId = await getUserId()
  if (!userId) return refuse("Log in to review a place.", 401)

  const place = await getPublishedPlace((await params).id)
  if (!place) return refuse("This place isn't on DropSpot anymore.", 404)

  const body: unknown = await request.json().catch(() => null)
  const input = reviewInputSchema.safeParse(body)
  if (!input.success) {
    return refuse("Say if it's worth it, then try again.", 400)
  }

  const { error } = await saveReview(userId, place, input.data)
  return error ? refuse(error, 422) : Response.json({ isSaved: true })
}

/** Deletes the person's own review. */
export async function DELETE(_request: Request, { params }: Context) {
  const userId = await getUserId()
  if (!userId) return refuse("Log in to delete your review.", 401)

  await deleteReview(userId, (await params).id)
  return Response.json({ isDeleted: true })
}
