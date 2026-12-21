"use client"

import { useReportCrash } from "@/hooks/use-report-crash"
import "./globals.css"

/**
 * The last resort, for when the root layout itself breaks. It replaces the
 * whole document, so it's kept plain and depends on as little as possible.
 */
export default function GlobalError({ error }: { error: unknown }) {
  useReportCrash(error)

  return (
    <html lang="en">
      <body>
        <title>Something went wrong | DropSpot</title>
        <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
          <h1 className="text-2xl font-medium">DropSpot didn&apos;t load</h1>
          <p className="text-sm text-muted-foreground">
            Your saved spots are safe. Reload the page to try again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-10 rounded-md bg-primary px-4 text-sm text-primary-foreground"
          >
            Reload
          </button>
        </main>
      </body>
    </html>
  )
}
