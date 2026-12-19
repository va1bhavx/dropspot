"use server"

import { AdminError } from "@/lib/server/admin-access"
import { restoreChange } from "@/lib/server/admin-places"
import { revalidatePath } from "next/cache"
import type { ActionResult } from "../places/actions"

export async function restoreChangeAction(
  changeId: number
): Promise<ActionResult> {
  try {
    await restoreChange(Number(changeId))
  } catch (error) {
    if (error instanceof AdminError) return { message: error.message }
    console.error(error)
    return { message: "Something went wrong. Try again." }
  }
  revalidatePath("/admin", "layout")
  return {}
}
