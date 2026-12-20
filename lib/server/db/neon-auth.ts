import { boolean, pgSchema, text, uuid } from "drizzle-orm/pg-core"

/**
 * Neon Auth's own user table, for showing who made a change. Only
 * `deleteAccount()` writes to it. Kept out of schema.ts so our migrations
 * never try to create it.
 */
export const authUsers = pgSchema("neon_auth").table("user", {
  id: uuid().primaryKey(),
  name: text().notNull(),
  image: text(),
  email: text().notNull(),
  emailVerified: boolean("emailVerified").notNull(),
})
