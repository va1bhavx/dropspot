"use server"

import type { FeedbackStatus } from "@/lib/feedback-rules"
import { AdminError } from "@/lib/server/admin-access"
import { moveFeedback, setFeedbackHidden } from "@/lib/server/admin-feedback"
import { revalidatePath } from "next/cache"

async function run(change: () => Promise<void>): Promise<{ message?: string }> {
  try {
    await change()
  } catch (error) {
    if (error instanceof AdminError) return { message: error.message }
    console.error(error)
    return { message: "Something went wrong. Try again." }
  }
  revalidatePath("/admin/feedback", "layout")
  return {}
}

export async function moveFeedbackAction(
  id: number,
  status: FeedbackStatus,
  note: string
) {
  return run(() => moveFeedback(id, status, note))
}

export async function setFeedbackHiddenAction(id: number, isHidden: boolean) {
  return run(() => setFeedbackHidden(id, isHidden))
}
