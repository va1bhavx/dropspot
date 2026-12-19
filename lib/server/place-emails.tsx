import NewDraftEmail, {
  getNewDraftSubject,
} from "@/components/emails/new-draft-email"
import PlaceLiveEmail, {
  getPlaceLiveSubject,
} from "@/components/emails/place-live-email"
import type { AdminUser } from "@/lib/server/admin-access"
import { getSuperAdminEmails } from "@/lib/server/admin-access"
import { ADMIN_URL } from "@/lib/emails"
import { getPlacePath, SITE_URL } from "@/lib/seo"
import { and, asc, eq } from "drizzle-orm"
import { db } from "./db"
import { authUsers } from "./db/neon-auth"
import { placeChanges, teamMembers } from "./db/schema"
import { sendEmail } from "./email"

// These run after the change is saved (with `after()`), so a slow or failed
// email never stops the change. Failures are only logged.

/** Tells every editor and super admin that a contributor added a draft. */
export async function emailEditorsAboutDraft(
  author: AdminUser,
  place: { id: string; name: string; type: string }
) {
  const editors = await db
    .select({ email: teamMembers.email })
    .from(teamMembers)
    .where(eq(teamMembers.role, "editor"))
  const recipients = [
    ...new Set([...getSuperAdminEmails(), ...editors.map((e) => e.email)]),
  ]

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

/** Tells whoever added a place that it's live, unless they published it. */
export async function emailAuthorAboutPublish(
  publisher: AdminUser,
  place: { id: string; name: string }
) {
  const [author] = await db
    .select({ id: authUsers.id, email: authUsers.email })
    .from(placeChanges)
    .innerJoin(authUsers, eq(authUsers.id, placeChanges.userId))
    .where(
      and(
        eq(placeChanges.placeId, place.id),
        eq(placeChanges.action, "created")
      )
    )
    .orderBy(asc(placeChanges.id))
    .limit(1)
  // The 20 first places have no author, and nobody needs to hear about
  // their own publishing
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
