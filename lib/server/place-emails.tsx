import NewDraftEmail, {
  getNewDraftSubject,
} from "@/components/emails/new-draft-email"
import NewSuggestionEmail, {
  getNewSuggestionSubject,
} from "@/components/emails/new-suggestion-email"
import PlaceLiveEmail, {
  getPlaceLiveSubject,
} from "@/components/emails/place-live-email"
import SuggestionLiveEmail, {
  getSuggestionLiveSubject,
} from "@/components/emails/suggestion-live-email"
import type { AdminUser } from "@/lib/server/admin-access"
import { getSuperAdminEmails } from "@/lib/server/admin-access"
import { ADMIN_URL } from "@/lib/emails"
import { getPlacePath, SITE_URL } from "@/lib/seo"
import { and, asc, eq, inArray } from "drizzle-orm"
import { db } from "./db"
import { authUsers } from "./db/neon-auth"
import { placeChanges, profiles, teamMembers } from "./db/schema"
import { sendEmail } from "./email"

// These run after the change is saved (with `after()`), so a slow or failed
// email never stops the change. Failures are only logged.

/** Every editor's and super admin's email, once each. */
export async function getEditorEmails() {
  const editors = await db
    .select({ email: teamMembers.email })
    .from(teamMembers)
    .where(eq(teamMembers.role, "editor"))
  return [
    ...new Set([...getSuperAdminEmails(), ...editors.map((e) => e.email)]),
  ]
}

/** Tells every editor and super admin that a contributor added a draft. */
export async function emailEditorsAboutDraft(
  author: AdminUser,
  place: { id: string; name: string; type: string }
) {
  const recipients = await getEditorEmails()

  const draft = {
    authorName: author.name || author.email,
    placeName: place.name,
    placeType: place.type,
    reviewUrl: `${ADMIN_URL}/places/${place.id}`,
  }
  // One email each, so nobody sees the others' addresses
  await Promise.all(
    recipients.map((to) =>
      sendEmail({
        to,
        subject: getNewDraftSubject(draft),
        email: <NewDraftEmail {...draft} />,
      })
    )
  )
}

/** Who added a place. The 20 first places have no author. */
export async function getPlaceAuthor(placeId: string) {
  const [author] = await db
    .select({ id: authUsers.id, email: authUsers.email })
    .from(placeChanges)
    .innerJoin(authUsers, eq(authUsers.id, placeChanges.userId))
    .where(
      and(eq(placeChanges.placeId, placeId), eq(placeChanges.action, "created"))
    )
    .orderBy(asc(placeChanges.id))
    .limit(1)
  return author ?? null
}

/** Tells whoever added a place that it's live, unless they published it. */
export async function emailAuthorAboutPublish(
  publisher: AdminUser,
  place: { id: string; name: string }
) {
  const author = await getPlaceAuthor(place.id)
  // Nobody needs to hear about their own publishing
  if (!author || author.id === publisher.id) return

  const live = {
    placeName: place.name,
    publisherName: publisher.name || "An editor",
    placeUrl: `${SITE_URL}${getPlacePath(place.id)}`,
  }
  await sendEmail({
    to: author.email,
    subject: getPlaceLiveSubject(live),
    email: <PlaceLiveEmail {...live} />,
  })
}

/** Tells every editor and super admin that someone suggested a place. */
export async function emailEditorsAboutSuggestion(suggestion: {
  id: number
  name: string
  area: string | null
}) {
  const details = {
    placeName: suggestion.name,
    area: suggestion.area,
    reviewUrl: `${ADMIN_URL}/suggestions/${suggestion.id}`,
  }
  const recipients = await getEditorEmails()
  // One email each, so nobody sees the others' addresses
  await Promise.all(
    recipients.map((to) =>
      sendEmail({
        to,
        subject: getNewSuggestionSubject(details),
        email: <NewSuggestionEmail {...details} />,
      })
    )
  )
}

/** Tells the people who suggested a place that it's now on DropSpot. */
export async function emailSuggestersAboutPublish(
  userIds: string[],
  place: { id: string; name: string }
) {
  if (userIds.length === 0) return
  const people = await db
    .select({ email: authUsers.email })
    .from(authUsers)
    // Only people who kept "When a place I suggested is added" on in Settings
    .innerJoin(profiles, eq(profiles.userId, authUsers.id))
    .where(
      and(
        inArray(authUsers.id, userIds),
        eq(profiles.emailSuggestionUpdates, true)
      )
    )

  const live = {
    placeName: place.name,
    placeUrl: `${SITE_URL}${getPlacePath(place.id)}`,
  }
  await Promise.all(
    people.map(({ email }) =>
      sendEmail({
        to: email,
        subject: getSuggestionLiveSubject(live),
        email: <SuggestionLiveEmail {...live} />,
      })
    )
  )
}
