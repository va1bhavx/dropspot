import { VIBES } from "@/data/place-filters"
import { isGoogleMapsLink } from "@/lib/places"
import { z } from "zod"

/** The area select's value when someone types a new area instead. */
export const NEW_AREA = "new"

/** How many dishes "Must try" can have. */
export const MUST_TRY_LIMIT = 6

/** How many famous places nearby, and how long each name can be. */
export const NEARBY_LIMIT = 5
export const NEARBY_NAME_LENGTH = 60

export const PUBLISH_CHECKLIST = [
  { name: "isOpen", label: "It's still open." },
  {
    name: "isChecked",
    label: "Someone on the team has been there, or checked it recently.",
  },
  { name: "isGem", label: "It isn't a chain or an ordinary place." },
  { name: "isPinRight", label: "The pin is on the right building." },
] as const

const text = (max: number, message = "Fill this in.") =>
  z.string().trim().min(1, message).max(max, `Up to ${max} letters.`)

// Checked as text first, because an empty box would count as 0
const coordinate = (limit: number) =>
  z
    .string()
    .trim()
    .min(1, "Set the position first.")
    .transform(Number)
    .pipe(
      z
        .number("Use a number, such as 17.361602.")
        .min(-limit, "That's not a real position.")
        .max(limit, "That's not a real position.")
    )

/** What the place form sends. The server checks it again before saving. */
export const placeInputSchema = z
  .object({
    name: text(80),
    type: text(40),
    emoji: text(8),
    cityId: text(40, "Pick a city."),
    areaId: text(60, "Pick an area."),
    newAreaName: z.string().trim().max(60, "Up to 60 letters."),
    lat: coordinate(90),
    lng: coordinate(180),
    priceLevel: z.coerce.number().int().min(1).max(4),
    vibes: z
      .array(z.enum(VIBES.map((vibe) => vibe.value)))
      .min(1, "Pick at least one vibe.")
      .max(4, "Pick up to four vibes."),
    description: text(500),
    mustTry: z
      .array(z.string().trim().min(1).max(60, "Up to 60 letters each."))
      .max(MUST_TRY_LIMIT, "Up to six."),
    bestTime: text(80),
    tip: text(300),
    nearbyPlaces: z
      .array(z.string().trim().min(1).max(NEARBY_NAME_LENGTH))
      .max(NEARBY_LIMIT, "Up to five."),
    howToFind: z.string().trim().max(200, "Up to 200 letters."),
    mapsLink: z
      .string()
      .trim()
      .max(500)
      .refine((link) => !link || isGoogleMapsLink(link), {
        message: "Paste a link from Google Maps' Share button.",
      }),
  })
  .refine((input) => input.areaId !== NEW_AREA || input.newAreaName, {
    path: ["newAreaName"],
    message: "Type the new area's name.",
    // Checked even when other fields are wrong, so every mistake shows at once
    when: () => true,
  })

export type PlaceInput = z.infer<typeof placeInputSchema>

function readPlaceForm(formData: FormData) {
  const field = (name: string) => String(formData.get(name) ?? "")
  return {
    name: field("name"),
    type: field("type"),
    emoji: field("emoji"),
    cityId: field("cityId"),
    areaId: field("areaId"),
    newAreaName: field("newAreaName"),
    lat: field("lat"),
    lng: field("lng"),
    priceLevel: field("priceLevel"),
    vibes: formData.getAll("vibes").map(String),
    description: field("description"),
    // One per line in the form
    mustTry: field("mustTry")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    bestTime: field("bestTime"),
    tip: field("tip"),
    nearbyPlaces: formData.getAll("nearbyPlaces").map(String),
    howToFind: field("howToFind"),
    mapsLink: field("mapsLink"),
  }
}

/** Checks the form, for the browser and again for the server. */
export function checkPlaceForm(formData: FormData) {
  const input = placeInputSchema.safeParse(readPlaceForm(formData))
  if (input.success) return { data: input.data }
  return {
    message: "Check the highlighted fields.",
    fieldErrors: z.flattenError(input.error).fieldErrors,
  }
}
