import { eq } from "drizzle-orm"
import { z } from "zod"
import { db } from "./db"
import { pushDevices } from "./db/schema"

// The browsers' own push services. We send to the address a browser gives us,
// so without this list anyone could make our server call any address.
const PUSH_SERVICES = [
  "fcm.googleapis.com",
  "push.services.mozilla.com",
  "push.apple.com",
  "notify.windows.com",
]

function isPushService(address: string) {
  const url = URL.parse(address)
  return (
    url?.protocol === "https:" &&
    url.port === "" &&
    PUSH_SERVICES.some(
      (host) => url.hostname === host || url.hostname.endsWith(`.${host}`)
    )
  )
}

const endpointSchema = z.string().max(1000).refine(isPushService)
const keySchema = z.string().regex(/^[\w-]{10,200}=*$/)

export const pushDeviceSchema = z.object({
  endpoint: endpointSchema,
  keys: z.object({ p256dh: keySchema, auth: keySchema }),
  choices: z.object({
    newPlaces: z.boolean(),
    messages: z.boolean(),
    nudges: z.boolean().default(false),
    ownUpdates: z.boolean(),
    teamAlerts: z.boolean(),
  }),
  /** True when the person has just turned notifications on */
  isNew: z.boolean().default(false),
})

export const removeDeviceSchema = z.object({ endpoint: endpointSchema })

/**
 * Adds a device, or updates its choices and who is logged in on it.
 * `userId` must come from the session. Null is a guest.
 */
export async function savePushDevice(
  userId: string | null,
  { endpoint, keys, choices }: z.infer<typeof pushDeviceSchema>
) {
  const values = {
    ...keys,
    userId,
    wantsNewPlaces: choices.newPlaces,
    wantsMessages: choices.messages,
    wantsNudges: choices.nudges,
    wantsOwnUpdates: choices.ownUpdates,
    wantsTeamAlerts: choices.teamAlerts,
  }
  await db
    .insert(pushDevices)
    .values({ endpoint, ...values })
    .onConflictDoUpdate({ target: pushDevices.endpoint, set: values })
}

/** Only the device itself knows its address, so no login is needed. */
export async function removePushDevice(endpoint: string) {
  await db.delete(pushDevices).where(eq(pushDevices.endpoint, endpoint))
}

/** One person's devices, for "Download my data". Without the private keys. */
export async function listOwnPushDevices(userId: string) {
  const devices = await db
    .select()
    .from(pushDevices)
    .where(eq(pushDevices.userId, userId))
  return devices.map((device) => ({
    service: new URL(device.endpoint).hostname,
    newPlaces: device.wantsNewPlaces,
    messages: device.wantsMessages,
    nudges: device.wantsNudges,
    ownUpdates: device.wantsOwnUpdates,
    teamAlerts: device.wantsTeamAlerts,
    turnedOnAt: device.createdAt,
  }))
}
