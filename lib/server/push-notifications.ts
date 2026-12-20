import {
  FEEDBACK_STATUS_LABELS,
  type FeedbackStatus,
} from "@/lib/feedback-rules"
import { getPlacePath } from "@/lib/seo"
import { and, eq, gt, inArray, sql, type SQL } from "drizzle-orm"
import { db } from "./db"
import { authUsers } from "./db/neon-auth"
import {
  areas,
  notifications,
  placeChanges,
  places,
  pushDevices,
} from "./db/schema"
import { getEditorEmails, getPlaceAuthor } from "./place-emails"
import { sendPush, type PushMessage } from "./push"

// Like the emails, these run after the change is saved (with `after()`), so a
// slow or failed notification never stops it.

const deviceColumns = {
  endpoint: pushDevices.endpoint,
  p256dh: pushDevices.p256dh,
  auth: pushDevices.auth,
}

function listDevices(where: SQL | undefined) {
  return db.select(deviceColumns).from(pushDevices).where(where)
}

const WANTS_KIND = {
  "new-place": pushDevices.wantsNewPlaces,
  message: pushDevices.wantsMessages,
  nudge: pushDevices.wantsNudges,
}

interface NotifyEveryoneOptions {
  /** Who wrote it, when a person did */
  userId?: string
  nudge?: { id: string; date: string }
  /** In seconds, for a phone that's off */
  keepTryingFor?: number
}

/**
 * Sends to every device that wants this kind, and keeps a record of it.
 * Returns null when that day's nudge was already sent.
 */
export async function notifyEveryone(
  kind: keyof typeof WANTS_KIND,
  message: PushMessage,
  { userId, nudge, keepTryingFor }: NotifyEveryoneOptions = {}
) {
  const { title, body, path } = message
  const [record] = await db
    .insert(notifications)
    .values({
      kind,
      title,
      body,
      path,
      userId,
      nudgeId: nudge?.id,
      nudgeDate: nudge?.date,
    })
    .onConflictDoNothing({ target: notifications.nudgeDate })
    .returning({ id: notifications.id })

  if (!record) return null

  const devices = await listDevices(eq(WANTS_KIND[kind], true))
  const sentCount = await sendPush(devices, message, keepTryingFor)
  await db
    .update(notifications)
    .set({ sentCount })
    .where(eq(notifications.id, record.id))
  return { sentCount, deviceCount: devices.length }
}

/**
 * Tells everyone about a new place. At most once a day, so publishing ten
 * places doesn't send ten notifications.
 */
export async function notifyAboutNewPlace(placeId: string) {
  const [[reopened], [sentToday], [place]] = await Promise.all([
    // A place that was closed and came back isn't new
    db
      .select({ id: placeChanges.id })
      .from(placeChanges)
      .where(
        and(
          eq(placeChanges.placeId, placeId),
          eq(placeChanges.action, "reopened")
        )
      )
      .limit(1),
    db
      .select({ id: notifications.id })
      .from(notifications)
      .where(
        and(
          eq(notifications.kind, "new-place"),
          gt(notifications.createdAt, sql`now() - interval '1 day'`)
        )
      )
      .limit(1),
    db
      .select({
        name: places.name,
        emoji: places.emoji,
        type: places.type,
        mustTry: places.mustTry,
        area: areas.name,
      })
      .from(places)
      .innerJoin(
        areas,
        and(eq(areas.cityId, places.cityId), eq(areas.id, places.areaId))
      )
      .where(eq(places.id, placeId)),
  ])
  if (reopened || sentToday || !place) return

  const [dish] = place.mustTry
  await notifyEveryone("new-place", {
    title: `${place.emoji} New on DropSpot: ${place.name}`,
    body: `${place.type} in ${place.area}.${dish ? ` Must try: ${dish}.` : ""}`,
    path: getPlacePath(placeId),
    tag: getPlaceTag(placeId),
  })
}

// Someone told that their own suggestion is live shouldn't also see it
// announced as new, so both use this tag and only one stays on screen
function getPlaceTag(placeId: string) {
  return `place-${placeId}`
}

/** Tells the people who suggested a place that it's now on DropSpot. */
export async function notifySuggestersAboutPublish(
  userIds: string[],
  place: { id: string; name: string }
) {
  if (userIds.length === 0) return
  const devices = await listDevices(
    and(
      inArray(pushDevices.userId, userIds),
      eq(pushDevices.wantsOwnUpdates, true)
    )
  )
  await sendPush(devices, {
    title: `${place.name} is on DropSpot 🎉`,
    body: "The place you suggested is live. Thank you for sharing it!",
    path: getPlacePath(place.id),
    tag: getPlaceTag(place.id),
  })
}

/** Tells whoever sent a report that it moved. */
export async function notifyReporterAboutMove(
  userId: string,
  move: { title: string; status: FeedbackStatus; note: string | null }
) {
  const devices = await listDevices(
    and(eq(pushDevices.userId, userId), eq(pushDevices.wantsOwnUpdates, true))
  )
  await sendPush(devices, {
    title: `Your feedback is now in ${FEEDBACK_STATUS_LABELS[move.status]}`,
    body: move.note ? `${move.title}: ${move.note}` : move.title,
    path: "/feedback",
  })
}

/** Tells every editor and super admin that there's something to check. */
export async function notifyEditors(message: PushMessage) {
  const emails = (await getEditorEmails()).map((email) => email.toLowerCase())
  const devices = await db
    .select(deviceColumns)
    .from(pushDevices)
    .innerJoin(authUsers, eq(authUsers.id, pushDevices.userId))
    .where(
      and(
        inArray(sql`lower(${authUsers.email})`, emails),
        // As for the admin itself: the email must be proven
        eq(authUsers.emailVerified, true),
        eq(pushDevices.wantsTeamAlerts, true)
      )
    )
  await sendPush(devices, message)
}

/** Tells whoever added a place that it's live, unless they published it. */
export async function notifyAuthorAboutPublish(
  publisherId: string,
  place: { id: string; name: string }
) {
  const author = await getPlaceAuthor(place.id)
  if (!author || author.id === publisherId) return

  const devices = await listDevices(
    and(
      eq(pushDevices.userId, author.id),
      eq(pushDevices.wantsTeamAlerts, true)
    )
  )
  await sendPush(devices, {
    title: `${place.name} is live`,
    body: "The place you added was checked and published.",
    path: getPlacePath(place.id),
    tag: getPlaceTag(place.id),
  })
}
