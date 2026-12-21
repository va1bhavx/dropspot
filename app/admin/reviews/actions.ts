"use server"

import { AdminError } from "@/lib/server/admin-access"
import { decideReview, type ReviewDecision } from "@/lib/server/admin-reviews"
import { revalidatePath } from "next/cache"

export async function decideReviewAction(
  id: number,
  decision: ReviewDecision
): Promise<{ message?: string }> {
  try {
    await decideReview(id, decision)
  } catch (error) {
    if (error instanceof AdminError) return { message: error.message }
    console.error(error)
    return { message: "Something went wrong. Try again." }
  }
  revalidatePath("/admin/reviews")
  return {}
}
