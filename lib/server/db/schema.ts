import { sql } from "drizzle-orm"
import {
  bigint,
  check,
  foreignKey,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"

// After changing a table, run `pnpm db:generate`, read the new SQL file in
// `drizzle/`, then run `pnpm db:migrate`.

// Every key starts with the user's id, so one person's rows can never clash
// with, or be reached through, another person's.

/** Goes up with every row, so rows can be read back in the order they were added. */
const position = () => bigint({ mode: "number" }).generatedAlwaysAsIdentity()

const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).notNull().defaultNow()

/**
 * One row per account. The first migration links it to Neon Auth's user table,
 * so deleting an account also deletes everything below.
 */
export const profiles = pgTable("profiles", {
  userId: uuid("user_id").primaryKey(),
  favouriteVibes: text("favourite_vibes").array().notNull().default([]),
  createdAt: createdAt(),
})

const userId = () =>
  uuid("user_id")
    .notNull()
    .references(() => profiles.userId, { onDelete: "cascade" })

/** The places someone saved. */
export const spots = pgTable(
  "spots",
  {
    userId: userId(),
    placeId: text("place_id").notNull(),
    status: text({ enum: ["want-to-go", "visited"] }).notNull(),
    position: position(),
    createdAt: createdAt(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.placeId] }),
    check(
      "spots_status_check",
      sql`${table.status} in ('want-to-go', 'visited')`
    ),
  ]
)

/** The lists someone made. */
export const collections = pgTable(
  "collections",
  {
    userId: userId(),
    id: text().notNull(),
    name: text().notNull(),
    position: position(),
    createdAt: createdAt(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.id] })]
)

/** Which saved spots are in which list. */
export const collectionSpots = pgTable(
  "collection_spots",
  {
    userId: uuid("user_id").notNull(),
    collectionId: text("collection_id").notNull(),
    placeId: text("place_id").notNull(),
    position: position(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.collectionId, table.placeId] }),
    // Deleting a list keeps its spots. Removing a spot takes it out of every list.
    foreignKey({
      columns: [table.userId, table.collectionId],
      foreignColumns: [collections.userId, collections.id],
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.userId, table.placeId],
      foreignColumns: [spots.userId, spots.placeId],
    }).onDelete("cascade"),
  ]
)
