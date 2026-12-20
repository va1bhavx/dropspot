import { canManageTeam } from "@/lib/admin-roles"
import { MESSAGE_LIMITS } from "@/lib/notification-choices"
import { getPageRange, type PageRequest } from "@/lib/pagination"
import { SITE_URL } from "@/lib/seo"
import { count, desc, eq } from "drizzle-orm"
import { z } from "zod"
import { requireAdmin } from "./admin-access"
import { db } from "./db"
import { authUsers } from "./db/neon-auth"
import { notifications, pushDevices } from "./db/schema"
import { notifyEveryone } from "./push-notifications"

// Only super admins write to everyone

/** Turns "/explore" or a pasted dropspot.space link into a path on our site. */
const pathSchema = z
  .string()
  .trim()
  .transform((link, context) => {
    const url = URL.parse(link, SITE_URL)
    if (url?.origin === SITE_URL) return `${url.pathname}${url.search}`
    context.addIssue({
      code: "custom",
      message: "Use a DropSpot page, such as /explore or /place/concu.",
    })
    return z.NEVER
  })

export const messageSchema = z.object({
  title: z.string().trim().min(1, "Write a title.").max(MESSAGE_LIMITS.title),
  body: z.string().trim().min(1, "Write a message.").max(MESSAGE_LIMITS.body),
  path: pathSchema,
})

export type MessageInput = z.input<typeof messageSchema>

export async function sendMessageToEveryone(
  message: z.output<typeof messageSchema>
) {
  const admin = await requireAdmin(canManageTeam)
  return notifyEveryone("message", message, { userId: admin.id })
}

/** How many devices would get a message sent now. */
export async function countMessageDevices() {
  await requireAdmin(canManageTeam)
  const [{ total }] = await db
    .select({ total: count() })
    .from(pushDevices)
    .where(eq(pushDevices.wantsMessages, true))
  return total
}

/** One page of everything sent to everyone, newest first. */
export async function listNotifications(request: PageRequest) {
  await requireAdmin(canManageTeam)
  const [{ total }] = await db.select({ total: count() }).from(notifications)
  const { page, offset } = getPageRange(request, total)

  const rows = await db
    .select({
      id: notifications.id,
      kind: notifications.kind,
      title: notifications.title,
      body: notifications.body,
      path: notifications.path,
      sentCount: notifications.sentCount,
      createdAt: notifications.createdAt,
      userName: authUsers.name,
    })
    .from(notifications)
    .leftJoin(authUsers, eq(authUsers.id, notifications.userId))
    .orderBy(desc(notifications.id))
    .limit(request.pageSize)
    .offset(offset)

  return { rows, total, page }
}

export type SentNotification = Awaited<
  ReturnType<typeof listNotifications>
>["rows"][number]
