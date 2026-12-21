/** The answers to "Is it worth it?", best first. */
export const VERDICTS = ["worth-it", "okay", "skip"] as const
export type Verdict = (typeof VERDICTS)[number]

export const VERDICT_LABELS: Record<Verdict, string> = {
  "worth-it": "Worth it",
  okay: "It's okay",
  skip: "Skip it",
}

export const VERDICT_EMOJIS: Record<Verdict, string> = {
  "worth-it": "👍",
  okay: "😐",
  skip: "👎",
}

// None of these is "it's negative": honest bad reviews stay
export const REPORT_REASONS = [
  "spam",
  "abusive",
  "personal-details",
  "wrong-place",
] as const
export type ReportReason = (typeof REPORT_REASONS)[number]

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  spam: "Spam or an advert",
  abusive: "Rude or hateful",
  "personal-details": "Shares personal details",
  "wrong-place": "Not about this place",
}

/** Checked in the form for convenience, and again on the server. */
export const REVIEW_LIMITS = {
  tip: 200,
  ownPick: 40,
  perDay: 5,
  reportsPerDay: 20,
}

/** "  malai   bun" becomes "Malai bun". */
export function tidyPick(text: string) {
  const tidy = text.trim().replace(/\s+/g, " ")
  return tidy.charAt(0).toUpperCase() + tidy.slice(1)
}

/** Whether two people mean the same dish, whatever capitals they use. */
export function isSamePick(a: string, b: string) {
  return tidyPick(a).toLowerCase() === tidyPick(b).toLowerCase()
}

/** Counts a typed favourite as the listed dish, when "Must try" has it. */
export function mergePicks(
  dishes: string[],
  ownPick: string | null,
  mustTry: string[]
) {
  const listed = ownPick && mustTry.find((dish) => isSamePick(dish, ownPick))
  if (!listed) return { dishes, ownPick }
  return { dishes: [...new Set([...dishes, listed])], ownPick: null }
}

/** With fewer reviews, one person's opinion would decide the whole score. */
export const MIN_REVIEWS_FOR_SCORE = 3

const LINK =
  /https?:|www\.|\b[a-z0-9-]+\.(com|in|net|org|co|io|me|app|space)\b/i
const EMAIL = /\S+@\S+\.\S+/
// Eight digits or more, even with spaces or dashes between them
const PHONE = /\d(?:[\s().-]*\d){7,}/

/** Links, emails and phone numbers are mostly adverts or someone's details. */
export function hasContactDetails(text: string) {
  return LINK.test(text) || EMAIL.test(text) || PHONE.test(text)
}
