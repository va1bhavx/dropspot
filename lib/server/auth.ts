import { createNeonAuth } from "@neondatabase/auth/next/server"

/** Login on the server. Use `auth.getSession()` to find out who is asking. */
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
})
