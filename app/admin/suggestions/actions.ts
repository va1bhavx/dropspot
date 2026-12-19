"use server"

import { AdminError } from "@/lib/server/admin-access"
import { declineSuggestion } from "@/lib/server/admin-suggestions"
import { revalidatePath } from "next/cache"

export async function declineSuggestionAction(
  id: number,
  reason: string
): Promise<{ message?: string }> {
  try {
    await declineSuggestion(id, reason)
  } catch (error) {
    if (error instanceof AdminError) return { message: error.message }
    console.error(error)
    return { message: "Something went wrong. Try again." }
  }
  revalidatePath("/admin", "layout")
  return {}
}
