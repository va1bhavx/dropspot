"use server"

import { AdminError } from "@/lib/server/admin-access"
import {
  messageSchema,
  sendMessageToEveryone,
  type MessageInput,
} from "@/lib/server/admin-notifications"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import type { ActionResult } from "../places/actions"

export interface SendMessageResult extends ActionResult {
  sentCount?: number
  deviceCount?: number
}

export async function sendMessageAction(
  message: MessageInput
): Promise<SendMessageResult> {
  const input = messageSchema.safeParse(message)
  if (!input.success) {
    return {
      message: "Check the message.",
      fieldErrors: z.flattenError(input.error).fieldErrors,
    }
  }
  try {
    const result = await sendMessageToEveryone(input.data)
    revalidatePath("/admin/notifications")
    return result
  } catch (error) {
    if (error instanceof AdminError) return { message: error.message }
    console.error(error)
    return { message: "Something went wrong. Check below if it was sent." }
  }
}
