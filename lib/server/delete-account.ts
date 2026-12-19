import { eq } from "drizzle-orm"
import { db } from "./db"
import { authUsers } from "./db/neon-auth"

/**
 * Deletes one person's login. The database then deletes their sessions,
 * profile, spots, lists, own places and suggestions, because every table hangs
 * off it with "on delete cascade". Places they suggested that are already on
 * DropSpot stay: they belong to DropSpot. `userId` must come from the session.
 */
export async function deleteAccount(userId: string) {
  await db.delete(authUsers).where(eq(authUsers.id, userId))
}
