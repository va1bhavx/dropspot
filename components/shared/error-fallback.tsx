"use client"

import { catchError } from "next/error"

interface ErrorFallbackProps {
  fallback: React.ReactNode
}

/**
 * Shows the fallback when something inside it breaks, so the rest of the page
 * keeps working. Use it around parts that can fail on some devices, like maps.
 */
const ErrorFallback = catchError(({ fallback }: ErrorFallbackProps) => fallback)

export default ErrorFallback
