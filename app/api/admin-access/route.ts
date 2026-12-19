import { getAdminUser } from "@/lib/server/admin-access"

/**
 * Whether the logged-in person may use the admin, so the app can show them a
 * link. Only yes or no: the list of super admins stays on the server.
 */
export async function GET() {
  const admin = await getAdminUser()
  return Response.json({ isTeamMember: admin !== null })
}
