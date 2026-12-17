"use client"

import { createAuthClient } from "@neondatabase/auth/next"

/** Login in the browser: `authClient.useSession()`, `signIn` and `signOut`. */
export const authClient = createAuthClient()

/**
 * Waits for a login request and says whether it worked.
 * Neon Auth throws when a request fails, although its types say it returns
 * `error`, so this handles both.
 */
export async function didAuthSucceed(request: Promise<{ error: unknown }>) {
  try {
    const { error } = await request
    return !error
  } catch {
    return false
  }
}
