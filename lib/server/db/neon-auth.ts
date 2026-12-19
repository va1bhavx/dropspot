import { pgSchema, text, uuid } from "drizzle-orm/pg-core"

/**
 * Neon Auth's own user table, for showing who made a change. It's read only,
 * and kept out of schema.ts so our migrations never try to create it.
 */
export const authUsers = pgSchema("neon_auth").table("user", {
  id: uuid().primaryKey(),
  name: text().notNull(),
  email: text().notNull(),
})
