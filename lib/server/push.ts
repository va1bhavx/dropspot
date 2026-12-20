import { SITE_URL } from "@/lib/seo"
import { inArray } from "drizzle-orm"
import { sendNotification, WebPushError } from "web-push"
import { db } from "./db"
import { pushDevices } from "./db/schema"

/** What the service worker in public/sw.js shows. */
export interface PushMessage {
  title: string
  body: string
  /** The DropSpot page it opens, such as "/place/concu" */
  path: string
  /** A newer notification with the same tag replaces the older one */
  tag?: string
}

export type PushDevice = Pick<
  typeof pushDevices.$inferSelect,
  "endpoint" | "p256dh" | "auth"
>

const SENT_AT_ONCE = 50
const ONE_DAY_IN_SECONDS = 24 * 60 * 60
// The push service's answer when someone turned notifications off
const GONE_STATUSES = [404, 410]

/**
 * Sends one message to many devices, and forgets devices that are gone.
 * Never throws: it returns how many devices it was delivered to.
 * `keepTryingFor` is how many seconds to wait for a phone that's off.
 */
export async function sendPush(
  devices: PushDevice[],
  message: PushMessage,
  keepTryingFor = ONE_DAY_IN_SECONDS
) {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  if (!publicKey || !privateKey) {
    console.error("Notification not sent: the VAPID keys are missing.")
    return 0
  }

  const options = {
    vapidDetails: { subject: SITE_URL, publicKey, privateKey },
    TTL: keepTryingFor,
    // Otherwise a sleeping phone may hold it until it wakes up
    urgency: "high" as const,
    timeout: 10_000,
  }
  const payload = JSON.stringify(message)
  const goneEndpoints: string[] = []
  let sentCount = 0

  const sendToDevice = async ({ endpoint, p256dh, auth }: PushDevice) => {
    try {
      await sendNotification(
        { endpoint, keys: { p256dh, auth } },
        payload,
        options
      )
      sentCount += 1
    } catch (error) {
      const status = error instanceof WebPushError ? error.statusCode : null
      if (status && GONE_STATUSES.includes(status)) goneEndpoints.push(endpoint)
      // Not the whole error: it holds the device's private address
      else console.error("Notification not sent:", status ?? "no answer")
    }
  }

  for (let start = 0; start < devices.length; start += SENT_AT_ONCE) {
    const group = devices.slice(start, start + SENT_AT_ONCE)
    await Promise.all(group.map(sendToDevice))
  }

  if (goneEndpoints.length > 0) {
    await db
      .delete(pushDevices)
      .where(inArray(pushDevices.endpoint, goneEndpoints))
      .catch((error) => console.error("Old devices not removed:", error))
  }
  return sentCount
}
