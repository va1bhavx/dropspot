import { canEditPlace, canPublish } from "@/lib/admin-roles"
import { isFarFromCity, roundPin } from "@/lib/coordinates"
import type { Coordinates } from "@/lib/distance"
import { getPageRange, type PageRequest } from "@/lib/pagination"
import { MUST_TRY_LIMIT, NEW_AREA, type PlaceInput } from "@/lib/place-input"
import { toSlug } from "@/lib/slug"
import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  isNull,
  lt,
  or,
  sql,
} from "drizzle-orm"
import { after } from "next/server"
import { AdminError, requireAdmin } from "./admin-access"
import {
  completeSuggestions,
  markSuggestionDrafted,
  requireWaitingSuggestion,
} from "./admin-suggestions"
import { db } from "./db"
import { areas, cities, placeChanges, places } from "./db/schema"
import {
  emailAuthorAboutPublish,
  emailEditorsAboutDraft,
  emailSuggestersAboutPublish,
} from "./place-emails"
import {
  notifyAboutNewPlace,
  notifyAuthorAboutPublish,
  notifyEditors,
  notifySuggestersAboutPublish,
} from "./push-notifications"
import { refreshPublicPages } from "./refresh-public-pages"
import { getOwnPicks } from "./reviews"

export type PlaceStatus = (typeof places.$inferSelect)["status"]

/** The parts of a place the form edits, which the history keeps. */
const contentColumns = {
  name: places.name,
  type: places.type,
  emoji: places.emoji,
  cityId: places.cityId,
  areaId: places.areaId,
  lat: places.lat,
  lng: places.lng,
  priceLevel: places.priceLevel,
  vibes: places.vibes,
  description: places.description,
  mustTry: places.mustTry,
  bestTime: places.bestTime,
  tip: places.tip,
  nearbyPlaces: places.nearbyPlaces,
  howToFind: places.howToFind,
  mapsLink: places.mapsLink,
}

// Saved vibes are plain text, so an old vibe still loads after the list changes
export type PlaceContent = Omit<PlaceInput, "newAreaName" | "vibes"> & {
  vibes: string[]
}

const SIX_MONTHS_AGO = sql`now() - interval '6 months'`

export interface AdminPlaceFilters {
  search: string
  status: PlaceStatus | "all"
  /** "never": never checked. "old": not checked in 6 months. */
  check: "never" | "old" | "all"
}

/** One page of the places that match, the latest edited first. */
export async function listAdminPlaces(
  filters: AdminPlaceFilters,
  request: PageRequest
) {
  await requireAdmin()
  const search = filters.search.trim()
  const isInArea = and(
    eq(areas.cityId, places.cityId),
    eq(areas.id, places.areaId)
  )
  const isMatch = and(
    search
      ? or(ilike(places.name, `%${search}%`), ilike(areas.name, `%${search}%`))
      : undefined,
    filters.status === "all" ? undefined : eq(places.status, filters.status),
    filters.check === "never" ? isNull(places.lastCheckedAt) : undefined,
    filters.check === "old"
      ? lt(places.lastCheckedAt, SIX_MONTHS_AGO)
      : undefined
  )

  const [{ total }] = await db
    .select({ total: count() })
    .from(places)
    .innerJoin(areas, isInArea)
    .where(isMatch)
  const { page, offset } = getPageRange(request, total)

  const rows = await db
    .select({
      id: places.id,
      name: places.name,
      emoji: places.emoji,
      area: areas.name,
      type: places.type,
      status: places.status,
      lastCheckedAt: places.lastCheckedAt,
      updatedAt: places.updatedAt,
    })
    .from(places)
    .innerJoin(areas, isInArea)
    .where(isMatch)
    // The id keeps the order fixed, so no row is repeated on the next page
    .orderBy(desc(places.updatedAt), asc(places.id))
    .limit(request.pageSize)
    .offset(offset)

  return { rows, total, page }
}

export async function getDashboardCounts() {
  await requireAdmin()
  const countWhere = async (where: ReturnType<typeof eq>) => {
    const [row] = await db.select({ value: count() }).from(places).where(where)
    return row.value
  }

  const [drafts, neverChecked, oldChecks, addedThisWeek] = await Promise.all([
    countWhere(eq(places.status, "draft")),
    countWhere(isNull(places.lastCheckedAt)),
    countWhere(lt(places.lastCheckedAt, SIX_MONTHS_AGO)),
    countWhere(sql`${places.createdAt} > now() - interval '7 days'`),
  ])
  return { drafts, neverChecked, oldChecks, addedThisWeek }
}

/** Cities and their areas, for the place form. */
export async function getPlaceFormOptions() {
  await requireAdmin()
  const [cityRows, areaRows] = await Promise.all([
    db
      .select({
        id: cities.id,
        name: cities.name,
        centerLat: cities.centerLat,
        centerLng: cities.centerLng,
        zoom: cities.zoom,
      })
      .from(cities)
      .orderBy(asc(cities.position)),
    db
      .select({ cityId: areas.cityId, id: areas.id, name: areas.name })
      .from(areas)
      .orderBy(asc(areas.name)),
  ])
  return { cities: cityRows, areas: areaRows }
}

export type PlaceFormOptions = Awaited<ReturnType<typeof getPlaceFormOptions>>

export async function getAdminPlace(id: string) {
  await requireAdmin()
  const [place] = await db
    .select({
      id: places.id,
      ...contentColumns,
      status: places.status,
      lastCheckedAt: places.lastCheckedAt,
    })
    .from(places)
    .where(eq(places.id, id))
  return place ?? null
}

export type AdminPlace = NonNullable<Awaited<ReturnType<typeof getAdminPlace>>>

/** Throws when a pin is so far out that it must be a mistake. */
async function requireNearCity(cityId: string, position: Coordinates) {
  const [city] = await db
    .select({ lat: cities.centerLat, lng: cities.centerLng })
    .from(cities)
    .where(eq(cities.id, cityId))
  if (!city) throw new AdminError("That city doesn't exist.")
  if (isFarFromCity(position, city)) {
    throw new AdminError(
      "That position is far outside the city. Check that latitude and longitude aren't swapped."
    )
  }
}

/** Adds the typed area if needed, and returns the place's checked content. */
async function getContent(input: PlaceInput): Promise<PlaceContent> {
  const { newAreaName, ...typed } = input
  await requireNearCity(typed.cityId, typed)
  const content = {
    ...typed,
    ...roundPin(typed),
  }
  if (content.areaId !== NEW_AREA) return content

  const areaId = toSlug(newAreaName)
  await db
    .insert(areas)
    .values({ cityId: content.cityId, id: areaId, name: newAreaName })
    .onConflictDoNothing()
  return { ...content, areaId }
}

/** "Cafe Niloufer" becomes "cafe-niloufer", or "cafe-niloufer-red-hills" if taken. */
async function getNewPlaceId(content: PlaceContent) {
  const base = toSlug(content.name) || "place"
  const options = [base, `${base}-${content.areaId}`]
  for (let number = 2; options.length < 12; number++) {
    options.push(`${base}-${content.areaId}-${number}`)
  }

  const taken = await db
    .select({ id: places.id })
    .from(places)
    .where(sql`${places.id} in ${options}`)
  const takenIds = new Set(taken.map((row) => row.id))
  const id = options.find((option) => !takenIds.has(option))
  if (!id)
    throw new AdminError("Too many places with this name. Rename it a little.")
  return id
}

/** New places always start as drafts. `suggestionId`: the suggestion it's made from. */
export async function createPlace(input: PlaceInput, suggestionId?: number) {
  const admin = await requireAdmin()
  const content = await getContent(input)
  const id = await getNewPlaceId(content)
  if (suggestionId) await requireWaitingSuggestion(suggestionId)
  const linkSuggestion = suggestionId
    ? [markSuggestionDrafted(suggestionId, id, admin.id)]
    : []

  await db.batch([
    db.insert(places).values({ id, ...content, status: "draft" }),
    db.insert(placeChanges).values({
      placeId: id,
      userId: admin.id,
      action: "created",
      after: content,
    }),
    ...linkSuggestion,
  ])
  // Editors and super admins see their own drafts already
  if (!canPublish(admin.role)) {
    after(() => emailEditorsAboutDraft(admin, { id, ...content }))
    after(() =>
      notifyEditors({
        title: `New draft to check: ${content.name}`,
        body: `${admin.name || admin.email} added it.`,
        path: `/admin/places/${id}`,
      })
    )
  }
  return id
}

async function getPlaceForChange(id: string) {
  const place = await getAdminPlace(id)
  if (!place) throw new AdminError("This place doesn't exist.")
  return place
}

/** The parts of a place the form edits, as saved in the history. */
function pickContent(place: AdminPlace): PlaceContent {
  return {
    name: place.name,
    type: place.type,
    emoji: place.emoji,
    cityId: place.cityId,
    areaId: place.areaId,
    lat: place.lat,
    lng: place.lng,
    priceLevel: place.priceLevel,
    vibes: place.vibes,
    description: place.description,
    mustTry: place.mustTry,
    bestTime: place.bestTime,
    tip: place.tip,
    nearbyPlaces: place.nearbyPlaces,
    howToFind: place.howToFind,
    mapsLink: place.mapsLink,
  }
}

export async function updatePlace(id: string, input: PlaceInput) {
  const admin = await requireAdmin()
  const place = await getPlaceForChange(id)
  if (!canEditPlace(admin.role, place.status)) {
    throw new AdminError("Only editors can change a place that isn't a draft.")
  }

  const content = await getContent(input)
  await db.batch([
    db
      .update(places)
      .set({ ...content, updatedAt: new Date() })
      .where(eq(places.id, id)),
    db.insert(placeChanges).values({
      placeId: id,
      userId: admin.id,
      action: "edited",
      before: pickContent(place),
      after: content,
    }),
  ])
  if (place.status !== "draft") refreshPublicPages(id)
}

/** Adds a favourite that reviewers typed, once an editor has checked it. */
export async function addToMustTry(id: string, name: string) {
  const admin = await requireAdmin(canPublish)
  const place = await getPlaceForChange(id)
  const picks = await getOwnPicks(id)
  if (!picks.some((pick) => pick.name === name)) {
    throw new AdminError("That one has changed. Reload the page.")
  }
  if (place.mustTry.length >= MUST_TRY_LIMIT) {
    throw new AdminError(
      `Must try is full, with ${MUST_TRY_LIMIT}. Remove one below first.`
    )
  }

  const before = pickContent(place)
  const mustTry = [...place.mustTry, name]
  await db.batch([
    db
      .update(places)
      .set({ mustTry, updatedAt: new Date() })
      .where(eq(places.id, id)),
    // Saved as an edit, so it can be undone from History
    db.insert(placeChanges).values({
      placeId: id,
      userId: admin.id,
      action: "edited",
      before,
      after: { ...before, mustTry },
    }),
  ])
  if (place.status !== "draft") refreshPublicPages(id)
}

const STATUS_CHANGES = {
  publish: { from: ["draft"], to: "published", action: "published" },
  close: { from: ["draft", "published"], to: "closed", action: "closed" },
  // A reopened place goes back to draft, so it's checked before going live
  reopen: { from: ["closed"], to: "draft", action: "reopened" },
  // Still published: this only records that someone looked at it again
  check: { from: ["published"], to: "published", action: "checked" },
} as const

export type StatusChange = keyof typeof STATUS_CHANGES

export async function changePlaceStatus(id: string, change: StatusChange) {
  const admin = await requireAdmin(canPublish)
  const place = await getPlaceForChange(id)
  const { from, to, action } = STATUS_CHANGES[change]
  if (!(from as readonly string[]).includes(place.status)) {
    throw new AdminError(
      "This place has changed since you opened it. Reload the page."
    )
  }

  await db.batch([
    db
      .update(places)
      .set({
        status: to,
        updatedAt: new Date(),
        ...((change === "publish" || change === "check") && {
          lastCheckedAt: new Date(),
        }),
      })
      .where(eq(places.id, id)),
    db.insert(placeChanges).values({
      placeId: id,
      userId: admin.id,
      action,
      before: { status: place.status },
      after: { status: to },
    }),
  ])
  refreshPublicPages(id)
  if (change === "publish") {
    const suggesterIds = await completeSuggestions(id)
    after(() => emailAuthorAboutPublish(admin, place))
    after(() => emailSuggestersAboutPublish(suggesterIds, place))
    after(() => notifyAuthorAboutPublish(admin.id, place))
    after(async () => {
      // Everyone first, so the personal message is the one that stays on
      // the suggester's screen
      await notifyAboutNewPlace(id)
      await notifySuggestersAboutPublish(suggesterIds, place)
    })
  }
}

/** Puts a place's details back to how they were before an edit. */
export async function restoreChange(changeId: number) {
  const admin = await requireAdmin(canPublish)
  const [change] = await db
    .select()
    .from(placeChanges)
    .where(eq(placeChanges.id, changeId))
  if (!change || change.action !== "edited" || !change.before) {
    throw new AdminError("Only edits can be restored.")
  }

  const place = await getPlaceForChange(change.placeId)
  const restored = change.before as PlaceContent
  await db.batch([
    db
      .update(places)
      .set({ ...restored, updatedAt: new Date() })
      .where(eq(places.id, place.id)),
    db.insert(placeChanges).values({
      placeId: place.id,
      userId: admin.id,
      action: "restored",
      before: pickContent(place),
      after: restored,
    }),
  ])
  if (place.status !== "draft") refreshPublicPages(place.id)
  return place.id
}
