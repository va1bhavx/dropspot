import type { Instrumentation } from "next"

/** Next.js calls this whenever a page, route or action breaks on the server. */
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  _request,
  context
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return
  const { alertAboutError } = await import("@/lib/server/error-alerts")

  const { message, stack, cause } =
    error instanceof Error ? error : new Error(String(error))
  await alertAboutError({
    source: "server",
    // The route's pattern, such as /place/[id], never the address someone opened
    where: context.routePath,
    // The database puts the real reason in the cause
    message: cause instanceof Error ? `${message}\n${cause.message}` : message,
    details: stack,
  })
}
