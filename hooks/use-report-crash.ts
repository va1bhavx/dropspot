import { useEffect } from "react"

/** Tells us that someone is looking at an error screen, and why. */
export function useReportCrash(error: unknown) {
  useEffect(() => {
    // Errors with a digest happened on the server, which already told us
    if (error instanceof Error && "digest" in error && error.digest) return

    const { name, message, stack } =
      error instanceof Error ? error : new Error(String(error))

    fetch("/api/error-reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        // Without the part after "?", which can hold what they searched for
        page: window.location.pathname,
        message: (message || name).slice(0, 500),
        stack: stack?.slice(0, 3000),
      }),
      // Still sent if they close or reload the page
      keepalive: true,
    }).catch(() => {
      // They're offline, or already have a bigger problem
    })
  }, [error])
}
