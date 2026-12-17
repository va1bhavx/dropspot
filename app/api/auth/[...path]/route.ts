import { auth } from "@/lib/server/auth"

// The browser sends every login request here, and this passes it to Neon Auth
export const { GET, POST } = auth.handler()
