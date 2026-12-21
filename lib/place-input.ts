import { VIBES } from "@/data/place-filters"
import { z } from "zod"

/** The area select's value when someone types a new area instead. */
export const NEW_AREA = "new"

/** How many dishes "Must try" can have. */
export const MUST_TRY_LIMIT = 6

export const PUBLISH_CHECKLIST = [
  { name: "isOpen", label: "It's still open." },
  {
    name: "isChecked",
    label: "Someone on the team has been there, or checked it recently.",
  },
  { name: "isGem", label: "It isn't a chain or an ordinary place." },
  { name: "isPinRight", label: "The pin is on the right building." },
] as const

const text = (max: number) => z.string().trim().min(1, "Fill this in.").max(max)

/** What the place form sends. The server checks it again before saving. */
export const placeInputSchema = z
  .object({
    name: text(80),
    type: text(40),
    emoji: text(8),
    cityId: text(40),
    areaId: text(60),
    newAreaName: z.string().trim().max(60),
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
    priceLevel: z.coerce.number().int().min(1).max(4),
    vibes: z
      .array(z.enum(VIBES.map((vibe) => vibe.value)))
      .min(1, "Pick at least one vibe.")
      .max(4, "Pick up to four vibes."),
    description: text(500),
    mustTry: z
      .array(z.string().trim().min(1).max(60))
      .max(MUST_TRY_LIMIT, "Up to six."),
    bestTime: text(80),
    tip: text(300),
  })
  .refine((input) => input.areaId !== NEW_AREA || input.newAreaName, {
    path: ["newAreaName"],
    message: "Type the new area's name.",
  })

export type PlaceInput = z.infer<typeof placeInputSchema>

export function readPlaceForm(formData: FormData) {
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
  }
}
