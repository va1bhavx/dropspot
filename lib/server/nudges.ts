import { NUDGES, type Nudge } from "@/data/nudges"
import { canManageTeam } from "@/lib/admin-roles"
import {
  doesNudgeFit,
  getNextNudgeDay,
  getNudgeDay,
  type NudgeDay,
} from "@/lib/nudge-schedule"
import { getPlacePath } from "@/lib/seo"
import { desc, eq, isNotNull, max, sql } from "drizzle-orm"
import { requireAdmin } from "./admin-access"
import { db } from "./db"
import { notifications, nudgeChanges, places } from "./db/schema"
import { notifyEveryone } from "./push-notifications"

// A dinner idea at midnight is just noise
const FOUR_HOURS_IN_SECONDS = 4 * 60 * 60

/**
 * Sends today's nudge, if there should be one. Called by the timer, which can
 * run twice, so the database allows only one nudge a day.
 * Returns what happened, for Vercel's logs.
 */
export async function sendTodaysNudge(now = new Date()) {
  const day = getNudgeDay(now)
  if (!day) return "Not a nudge day"
  if (await areNudgesPaused()) return "Paused"
  if (await wasAnythingSentOn(day.date)) return "Something was sent today"

  const nudge = await chooseNudge(day.date)
  if (!nudge) return "No line fits today"

  const result = await notifyEveryone(
    "nudge",
    {
      title: nudge.title,
      body: nudge.body,
      path: getNudgePath(nudge),
      // An unread nudge is replaced, so they never pile up
      tag: "nudge",
    },
    {
      nudge: { id: nudge.id, date: day.date },
      keepTryingFor: FOUR_HOURS_IN_SECONDS,
    }
  )
  return result ? `Sent ${nudge.id}` : "Already sent"
}

function getNudgePath(nudge: Nudge) {
  return nudge.placeId ? getPlacePath(nudge.placeId) : nudge.path!
}

/** Whether everyone already got something that day, so a nudge would be too much. */
async function wasAnythingSentOn(date: string) {
  const sent = await db
    .select({ id: notifications.id })
    .from(notifications)
    .where(
      sql`(${notifications.createdAt} at time zone 'Asia/Kolkata')::date = ${date}`
    )
    .limit(1)
  return sent.length > 0
}

/** The line that suits the date and was sent longest ago. */
async function chooseNudge(date: string) {
  const [sent, published] = await Promise.all([
    db
      .select({ id: notifications.nudgeId, date: max(notifications.nudgeDate) })
      .from(notifications)
      .where(isNotNull(notifications.nudgeId))
      .groupBy(notifications.nudgeId),
    db
      .select({ id: places.id })
      .from(places)
      .where(eq(places.status, "published")),
  ])
  const lastSent = new Map(sent.map((row) => [row.id, row.date ?? ""]))
  const placeIds = new Set(published.map((place) => place.id))
  const getLastSent = (nudge: Nudge) => lastSent.get(nudge.id) ?? ""

  return NUDGES.filter(
    (nudge) =>
      doesNudgeFit(nudge, date) &&
      (!nudge.placeId || placeIds.has(nudge.placeId))
  ).sort((a, b) => getLastSent(a).localeCompare(getLastSent(b)))[0]
}

async function areNudgesPaused() {
  const [latest] = await db
    .select({ action: nudgeChanges.action })
    .from(nudgeChanges)
    .orderBy(desc(nudgeChanges.id))
    .limit(1)
  return latest?.action === "paused"
}

export interface NextNudge extends NudgeDay {
  isPaused: boolean
  title: string
  body: string
}

/** What goes out next, for the admin. Null when no line fits. */
export async function getNextNudge(): Promise<NextNudge | null> {
  await requireAdmin(canManageTeam)
  const now = new Date()
  let day = getNextNudgeDay(now)
  // Today's has gone, or won't: look from tomorrow
  if (
    day.date === getNudgeDay(now)?.date &&
    (await wasAnythingSentOn(day.date))
  )
    day = getNextNudgeDay(new Date(now.getTime() + 24 * 60 * 60 * 1000))

  const [isPaused, nudge] = await Promise.all([
    areNudgesPaused(),
    chooseNudge(day.date),
  ])
  return nudge
    ? { ...day, isPaused, title: nudge.title, body: nudge.body }
    : null
}

export async function setNudgesPaused(isPaused: boolean) {
  const admin = await requireAdmin(canManageTeam)
  await db
    .insert(nudgeChanges)
    .values({ action: isPaused ? "paused" : "resumed", userId: admin.id })
}
