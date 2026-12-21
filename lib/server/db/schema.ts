import { sql } from "drizzle-orm"
import { FEEDBACK_STATUSES, FEEDBACK_TYPES } from "@/lib/feedback-rules"
import { REPORT_REASONS, VERDICTS } from "@/lib/review-rules"
import {
  bigint,
  boolean,
  check,
  date,
  doublePrecision,
  foreignKey,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  real,
  smallint,
  text,
  timestamp,
  unique,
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
export const profiles = pgTable(
  "profiles",
  {
    userId: uuid("user_id").primaryKey(),
    favouriteVibes: text("favourite_vibes").array().notNull().default([]),
    // Rounded to about 100 m before saving, so it never pinpoints a front door
    homeLat: doublePrecision("home_lat"),
    homeLng: doublePrecision("home_lng"),
    // Changed in Settings. Emails the team needs for their role aren't switches.
    emailSuggestionUpdates: boolean("email_suggestion_updates")
      .notNull()
      .default(true),
    emailFeedbackUpdates: boolean("email_feedback_updates")
      .notNull()
      .default(true),
    createdAt: createdAt(),
  },
  (table) => [
    check(
      "profiles_home_complete",
      sql`(${table.homeLat} is null) = (${table.homeLng} is null)`
    ),
  ]
)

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

/**
 * Places someone added themselves, which aren't on DropSpot. Only they see
 * them. Each one belongs to their saved spot of the same id, so removing the
 * spot removes the place too.
 */
export const myPlaces = pgTable(
  "my_places",
  {
    userId: uuid("user_id").notNull(),
    // Starts with "mine-", so it never clashes with DropSpot's place ids
    id: text().notNull(),
    name: text().notNull(),
    lat: doublePrecision().notNull(),
    lng: doublePrecision().notNull(),
    area: text(),
    /** The Reel or post it came from */
    link: text(),
    note: text(),
    createdAt: createdAt(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.id] }),
    foreignKey({
      columns: [table.userId, table.id],
      foreignColumns: [spots.userId, spots.placeId],
    }).onDelete("cascade"),
  ]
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

/** The cities DropSpot covers. Only "live" ones are shown to people. */
export const cities = pgTable(
  "cities",
  {
    id: text().primaryKey(),
    name: text().notNull(),
    centerLat: doublePrecision("center_lat").notNull(),
    centerLng: doublePrecision("center_lng").notNull(),
    zoom: real().notNull(),
    status: text({ enum: ["draft", "coming-soon", "live"] })
      .notNull()
      .default("draft"),
    position: position(),
    createdAt: createdAt(),
  },
  (table) => [
    check(
      "cities_status_check",
      sql`${table.status} in ('draft', 'coming-soon', 'live')`
    ),
  ]
)

/** Each city's areas, so an area is always spelled the same way. */
export const areas = pgTable(
  "areas",
  {
    cityId: text("city_id")
      .notNull()
      .references(() => cities.id),
    id: text().notNull(),
    name: text().notNull(),
  },
  (table) => [primaryKey({ columns: [table.cityId, table.id] })]
)

/**
 * The places everyone can see once published. People's spots and lists keep
 * a place's id, so never change an id or delete a row: mark it "closed".
 */
export const places = pgTable(
  "places",
  {
    id: text().primaryKey(),
    cityId: text("city_id")
      .notNull()
      .references(() => cities.id),
    areaId: text("area_id").notNull(),
    name: text().notNull(),
    type: text().notNull(),
    emoji: text().notNull(),
    lat: doublePrecision().notNull(),
    lng: doublePrecision().notNull(),
    priceLevel: smallint("price_level").notNull(),
    // Ids from data/place-filters.ts, until vibes get their own table
    vibes: text().array().notNull().default([]),
    description: text().notNull(),
    mustTry: text("must_try").array().notNull().default([]),
    bestTime: text("best_time").notNull(),
    tip: text().notNull(),
    /** Famous places nearby, as typed. Show them with toTitleCase(). */
    nearbyPlaces: text("nearby_places").array().notNull().default([]),
    /** Such as "Blue gate behind the petrol pump". Empty if easy to find. */
    howToFind: text("how_to_find").notNull().default(""),
    /** Only for places that Google Maps doesn't find by name */
    mapsLink: text("maps_link").notNull().default(""),
    status: text({ enum: ["draft", "published", "closed"] })
      .notNull()
      .default("draft"),
    lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
    position: position(),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    foreignKey({
      columns: [table.cityId, table.areaId],
      foreignColumns: [areas.cityId, areas.id],
    }),
    check(
      "places_status_check",
      sql`${table.status} in ('draft', 'published', 'closed')`
    ),
    check("places_price_level_check", sql`${table.priceLevel} between 1 and 4`),
  ]
)

/**
 * People who may use the admin area, by the email they log in with.
 * Super admins aren't here: they're in the SUPER_ADMIN_EMAILS setting.
 */
export const teamMembers = pgTable(
  "team_members",
  {
    email: text().primaryKey(),
    role: text({ enum: ["editor", "contributor"] }).notNull(),
    invitedBy: uuid("invited_by").notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    check(
      "team_members_role_check",
      sql`${table.role} in ('editor', 'contributor')`
    ),
  ]
)

/** Every change made to a place in the admin area, and who made it. */
export const placeChanges = pgTable(
  "place_changes",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    placeId: text("place_id")
      .notNull()
      .references(() => places.id),
    // No link to the user table: the history stays if an account is deleted
    userId: uuid("user_id").notNull(),
    action: text({
      enum: [
        "created",
        "edited",
        "published",
        "closed",
        "reopened",
        "restored",
        "checked",
      ],
    }).notNull(),
    before: jsonb(),
    after: jsonb().notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    check(
      "place_changes_action_check",
      sql`${table.action} in ('created', 'edited', 'published', 'closed', 'reopened', 'restored', 'checked')`
    ),
  ]
)

/** Every change to the team: who was invited, changed or removed, and by whom. */
export const teamChanges = pgTable(
  "team_changes",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    // The person who made the change. No link to the user table, as above.
    userId: uuid("user_id").notNull(),
    memberEmail: text("member_email").notNull(),
    action: text({ enum: ["invited", "role-changed", "removed"] }).notNull(),
    role: text({ enum: ["editor", "contributor"] }).notNull(),
    previousRole: text("previous_role", { enum: ["editor", "contributor"] }),
    // Whether the email telling them about it was sent
    isEmailSent: boolean("is_email_sent").notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    check(
      "team_changes_action_check",
      sql`${table.action} in ('invited', 'role-changed', 'removed')`
    ),
  ]
)

/**
 * Places people suggested from their own spots, for the team to check. Keeps
 * a copy of what they sent, so it stays if they change or remove their spot.
 * Deleting their profile ("Clear my data") deletes their suggestions too.
 */
export const placeSuggestions = pgTable(
  "place_suggestions",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.userId, { onDelete: "cascade" }),
    /** Their own place's id, which starts with "mine-" */
    myPlaceId: text("my_place_id").notNull(),
    name: text().notNull(),
    lat: doublePrecision().notNull(),
    lng: doublePrecision().notNull(),
    area: text(),
    link: text(),
    // waiting: nobody has looked. drafted: a draft was made from it.
    // added: that draft was published. declined: the team won't add it.
    status: text({ enum: ["waiting", "drafted", "added", "declined"] })
      .notNull()
      .default("waiting"),
    /** The draft made from it */
    placeId: text("place_id").references(() => places.id),
    // The team member who drafted or declined it. No link to the user table,
    // as in place_changes.
    reviewedBy: uuid("reviewed_by"),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    /** Why it was declined. Only the team sees it. */
    declineReason: text("decline_reason"),
    createdAt: createdAt(),
  },
  (table) => [
    // One suggestion per spot
    unique("place_suggestions_spot_unique").on(table.userId, table.myPlaceId),
    check(
      "place_suggestions_status_check",
      sql`${table.status} in ('waiting', 'drafted', 'added', 'declined')`
    ),
  ]
)

/**
 * Bug reports and ideas on the Feedback board. Everyone logged in sees them,
 * without names. Linked to the login in the migration, not to profiles, so
 * "Clear my data" keeps them and deleting the account removes them.
 */
export const feedback = pgTable(
  "feedback",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    userId: uuid("user_id").notNull(),
    type: text({ enum: FEEDBACK_TYPES }).notNull(),
    title: text().notNull(),
    description: text().notNull(),
    /** "Anything else", optional */
    extra: text(),
    status: text({ enum: FEEDBACK_STATUSES }).notNull().default("new"),
    /** The team's note from the latest move. Everyone sees it. */
    latestNote: text("latest_note"),
    /** Their browser, from the request, to help reproduce bugs. Only the team sees it. */
    browser: text(),
    /** Hidden by the team, for spam or personal details. Still in the admin. */
    isHidden: boolean("is_hidden").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check(
      "feedback_type_check",
      sql`${table.type} in ('bug', 'idea', 'update', 'task')`
    ),
    check(
      "feedback_status_check",
      sql`${table.status} in ('new', 'in-progress', 'deployed', 'closed')`
    ),
  ]
)

/** Every move, hide and show on the Feedback board, and who did it. */
export const feedbackChanges = pgTable(
  "feedback_changes",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    feedbackId: bigint("feedback_id", { mode: "number" })
      .notNull()
      .references(() => feedback.id, { onDelete: "cascade" }),
    // The team member. No link to the user table, as in place_changes.
    userId: uuid("user_id").notNull(),
    action: text({ enum: ["moved", "hidden", "shown"] }).notNull(),
    fromStatus: text("from_status", { enum: FEEDBACK_STATUSES }),
    toStatus: text("to_status", { enum: FEEDBACK_STATUSES }),
    note: text(),
    createdAt: createdAt(),
  },
  (table) => [
    check(
      "feedback_changes_action_check",
      sql`${table.action} in ('moved', 'hidden', 'shown')`
    ),
  ]
)

/**
 * What people think of a place, once per person. Everyone sees them. Linked to
 * the login in the migration, not to profiles, so "Clear my data" keeps them
 * and deleting the account removes them.
 */
export const reviews = pgTable(
  "reviews",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    placeId: text("place_id")
      .notNull()
      .references(() => places.id),
    userId: uuid("user_id").notNull(),
    verdict: text({ enum: VERDICTS }).notNull(),
    /** What they recommend, from the place's "Must try" at the time */
    dishes: text().array().notNull().default([]),
    /** A favourite they typed, which "Must try" didn't have */
    ownPick: text("own_pick"),
    tip: text(),
    /** Whether their first name is shown with it */
    showsName: boolean("shows_name").notNull(),
    /** Hidden by the team for breaking the rules. Its writer still sees it. */
    isHidden: boolean("is_hidden").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("reviews_place_user_unique").on(table.placeId, table.userId),
    check(
      "reviews_verdict_check",
      sql`${table.verdict} in ('worth-it', 'okay', 'skip')`
    ),
  ]
)

/** Reviews people asked the team to look at. Linked to the login as above. */
export const reviewReports = pgTable(
  "review_reports",
  {
    reviewId: bigint("review_id", { mode: "number" })
      .notNull()
      .references(() => reviews.id, { onDelete: "cascade" }),
    /** Who reported it. Nobody is shown this, not even the team. */
    userId: uuid("user_id").notNull(),
    reason: text({ enum: REPORT_REASONS }).notNull(),
    /** The team has decided to hide the review or keep it */
    isHandled: boolean("is_handled").notNull().default(false),
    createdAt: createdAt(),
  },
  (table) => [
    // One report per person for each review
    primaryKey({ columns: [table.reviewId, table.userId] }),
    check(
      "review_reports_reason_check",
      sql`${table.reason} in ('spam', 'abusive', 'personal-details', 'wrong-place')`
    ),
  ]
)

/** What the team decided about a review, and who decided it. */
export const reviewChanges = pgTable(
  "review_changes",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    reviewId: bigint("review_id", { mode: "number" })
      .notNull()
      .references(() => reviews.id, { onDelete: "cascade" }),
    // The team member. No link to the user table, as in place_changes.
    userId: uuid("user_id").notNull(),
    // kept: it was reported, and the team decided it can stay
    action: text({ enum: ["hidden", "shown", "kept"] }).notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    check(
      "review_changes_action_check",
      sql`${table.action} in ('hidden', 'shown', 'kept')`
    ),
  ]
)

/**
 * The browsers that get notifications. Guests have them too, so `userId` can
 * be empty. Linked to the login in the migration, so deleting the account
 * removes its devices.
 */
export const pushDevices = pgTable("push_devices", {
  /** The address the browser gave us, at Google, Apple, Mozilla or Microsoft */
  endpoint: text().primaryKey(),
  // The browser's keys. We encrypt with them, so only it can read the message.
  p256dh: text().notNull(),
  auth: text().notNull(),
  /** Who is logged in there now. Empty again after they log out. */
  userId: uuid("user_id"),
  wantsNewPlaces: boolean("wants_new_places").notNull(),
  wantsMessages: boolean("wants_messages").notNull(),
  wantsOwnUpdates: boolean("wants_own_updates").notNull(),
  wantsTeamAlerts: boolean("wants_team_alerts").notNull(),
  // Off for devices from before nudges, because they never agreed to them
  wantsNudges: boolean("wants_nudges").notNull().default(false),
  createdAt: createdAt(),
})

/** Every notification sent to everyone, not the ones for one person or the team. */
export const notifications = pgTable(
  "notifications",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    kind: text({ enum: ["new-place", "message", "nudge"] }).notNull(),
    title: text().notNull(),
    body: text().notNull(),
    /** The DropSpot page it opens */
    path: text().notNull(),
    // Who wrote a message. No link to the user table, as in place_changes.
    userId: uuid("user_id"),
    /** How many devices it was delivered to */
    sentCount: integer("sent_count").notNull().default(0),
    /** Which line from data/nudges.ts it was */
    nudgeId: text("nudge_id"),
    // The day in India. Unique, so a timer that runs twice can't send twice.
    nudgeDate: date("nudge_date").unique(),
    createdAt: createdAt(),
  },
  (table) => [
    check(
      "notifications_kind_check",
      sql`${table.kind} in ('new-place', 'message', 'nudge')`
    ),
  ]
)

/** Who paused or resumed nudges. The newest row says which it is now. */
export const nudgeChanges = pgTable(
  "nudge_changes",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    action: text({ enum: ["paused", "resumed"] }).notNull(),
    // No link to the user table, as in place_changes
    userId: uuid("user_id").notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    check(
      "nudge_changes_action_check",
      sql`${table.action} in ('paused', 'resumed')`
    ),
  ]
)
