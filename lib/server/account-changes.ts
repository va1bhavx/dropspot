import { MAX_FAVOURITE_VIBES, VIBES } from "@/data/place-filters"
import { SPOT_STATUSES } from "@/data/spot-statuses"
import { roundToAbout100m } from "@/lib/distance"
import { isMyPlaceId, isWebLink, MY_PLACE_LIMITS } from "@/lib/my-place-rules"
import { getSaveablePlaceIds } from "./places"
import { z } from "zod"

// A DropSpot place that can be saved, or one the person added themselves
const placeId = z
  .string()
  .refine(
    async (id) => isMyPlaceId(id) || (await getSaveablePlaceIds([id])).has(id)
  )
export const status = z.enum(SPOT_STATUSES.map((item) => item.value))
const listId = z.string().min(1).max(40)
const listName = z.string().trim().min(1).max(40)
const favouriteVibes = z
  .array(z.string().refine((vibe) => VIBES.some((item) => item.value === vibe)))
  .max(MAX_FAVOURITE_VIBES)

// Rounded again here, in case the browser didn't
const home = z
  .object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  })
  .transform(roundToAbout100m)

const optionalText = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .transform((text) => text || null)
    .nullable()

export const myPlaceSchema = z.object({
  id: z.string().refine(isMyPlaceId),
  name: z.string().trim().min(1).max(MY_PLACE_LIMITS.name),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  area: optionalText(MY_PLACE_LIMITS.area),
  link: optionalText(MY_PLACE_LIMITS.link).refine(
    (link) => link === null || isWebLink(link)
  ),
  note: optionalText(MY_PLACE_LIMITS.note),
})

/**
 * Every change the browser may ask for. Anything else is refused.
 * Some checks read the database, so use `safeParseAsync`.
 */
export const accountChangeSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("save-spot"), placeId, status }),
  z.object({ type: z.literal("remove-spot"), placeId }),
  z.object({
    type: z.literal("set-spot-in-list"),
    listId,
    placeId,
    isInList: z.boolean(),
  }),
  z.object({ type: z.literal("create-list"), listId, name: listName }),
  z.object({ type: z.literal("rename-list"), listId, name: listName }),
  z.object({ type: z.literal("delete-list"), listId }),
  z.object({ type: z.literal("set-favourite-vibes"), favouriteVibes }),
  z.object({ type: z.literal("set-home"), home: home.nullable() }),
  z.object({ type: z.literal("add-my-place"), place: myPlaceSchema, status }),
  z.object({ type: z.literal("clear") }),
  // Everything someone saved before logging in. Place ids are plain text here,
  // so one old place can't stop the rest from being added.
  z.object({
    type: z.literal("add-guest-data"),
    statuses: z.record(z.string(), status),
    lists: z
      .array(
        z.object({
          id: listId,
          name: listName,
          placeIds: z.array(z.string()).max(1000),
        })
      )
      .max(100),
    favouriteVibes,
    home: home.nullable().default(null),
    myPlaces: z
      .array(myPlaceSchema)
      .max(MY_PLACE_LIMITS.guestPlaces)
      .default([]),
  }),
])

export type AccountChange = z.infer<typeof accountChangeSchema>
export type GuestData = Extract<AccountChange, { type: "add-guest-data" }>
