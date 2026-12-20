import { sendTodaysNudge } from "@/lib/server/nudges"
import { timingSafeEqual } from "node:crypto"

// The longest Vercel's free plan allows. Sending to many devices takes a while.
export const maxDuration = 300

/** Vercel's timer sends our secret. Without one set, nobody can start it. */
function isFromTimer(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const expected = Buffer.from(`Bearer ${secret}`)
  const received = Buffer.from(request.headers.get("authorization") ?? "")
  return (
    expected.length === received.length && timingSafeEqual(expected, received)
  )
}

/** Called by Vercel at the times in vercel.json. */
export async function GET(request: Request) {
  if (!isFromTimer(request)) return new Response(null, { status: 401 })

  const result = await sendTodaysNudge()
  console.info(`Nudge: ${result}`)
  return Response.json({ result })
}
