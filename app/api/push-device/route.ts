import { auth } from "@/lib/server/auth"
import { sendPush } from "@/lib/server/push"
import {
  pushDeviceSchema,
  removeDeviceSchema,
  removePushDevice,
  savePushDevice,
} from "@/lib/server/push-devices"
import { isRateLimited } from "@/lib/server/rate-limit"
import { after } from "next/server"

const REQUESTS_PER_MINUTE = 30

function isTooMany(request: Request) {
  const visitor =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"
  return isRateLimited(`push-${visitor}`, REQUESTS_PER_MINUTE, 60_000)
}

const refuse = (error: string, status: number) =>
  Response.json({ error }, { status })

/** Saves this browser's notification address and choices. Works for guests too. */
export async function POST(request: Request) {
  if (isTooMany(request)) return refuse("Try again in a minute.", 429)

  const body: unknown = await request.json().catch(() => null)
  const device = pushDeviceSchema.safeParse(body)
  if (!device.success) return refuse("We can't save that.", 400)

  const { data: session } = await auth.getSession()
  await savePushDevice(session?.user.id ?? null, device.data)

  const { isNew, endpoint, keys } = device.data
  if (isNew) {
    // Shows them at once that it works
    after(() =>
      sendPush([{ endpoint, ...keys }], {
        title: "Notifications are on 🎉",
        body: "We'll tell you when there's something new on DropSpot.",
        path: "/explore",
      })
    )
  }
  return new Response(null, { status: 204 })
}

/** Forgets this browser. */
export async function DELETE(request: Request) {
  if (isTooMany(request)) return refuse("Try again in a minute.", 429)

  const body: unknown = await request.json().catch(() => null)
  const device = removeDeviceSchema.safeParse(body)
  if (!device.success) return refuse("We can't find that device.", 400)

  await removePushDevice(device.data.endpoint)
  return new Response(null, { status: 204 })
}
