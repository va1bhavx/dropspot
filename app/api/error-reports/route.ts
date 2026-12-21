import { alertAboutError } from "@/lib/server/error-alerts"
import { isRateLimited } from "@/lib/server/rate-limit"
import { after } from "next/server"
import { z } from "zod"

const REPORTS_PER_MINUTE = 5

const reportSchema = z.object({
  page: z.string().startsWith("/").max(200),
  message: z.string().trim().min(1).max(500),
  stack: z.string().max(3000).optional(),
})

/** Receives what broke when someone sees an error screen. See useReportCrash. */
export async function POST(request: Request) {
  const visitor =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"
  if (isRateLimited(`error-report-${visitor}`, REPORTS_PER_MINUTE, 60_000))
    return new Response(null, { status: 429 })

  const body: unknown = await request.json().catch(() => null)
  const report = reportSchema.safeParse(body)
  if (!report.success) return new Response(null, { status: 400 })

  const { page, message, stack } = report.data
  // Kept in the logs too, because only the first of each error is emailed
  console.error("Error screen shown on", page, message)
  after(() =>
    alertAboutError({
      source: "browser",
      where: page,
      message,
      details: stack,
      browser: request.headers.get("user-agent") ?? undefined,
    })
  )
  return new Response(null, { status: 204 })
}
