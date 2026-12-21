import { ADMIN_URL } from "@/lib/emails"
import { getPlacePath, SITE_URL } from "@/lib/seo"
import NewDraftEmail, {
  getNewDraftSubject,
  type NewDraftEmailProps,
} from "./new-draft-email"
import ErrorAlertEmail, {
  getErrorAlertSubject,
  type ErrorAlertEmailProps,
} from "./error-alert-email"
import PlaceLiveEmail, {
  getPlaceLiveSubject,
  type PlaceLiveEmailProps,
} from "./place-live-email"
import FeedbackUpdateEmail, {
  getFeedbackUpdateSubject,
  type FeedbackUpdateEmailProps,
} from "./feedback-update-email"
import NewFeedbackEmail, {
  getNewFeedbackSubject,
  type NewFeedbackEmailProps,
} from "./new-feedback-email"
import NewSuggestionEmail, {
  getNewSuggestionSubject,
  type NewSuggestionEmailProps,
} from "./new-suggestion-email"
import ReviewReportedEmail, {
  getReviewReportedSubject,
  type ReviewReportedEmailProps,
} from "./review-reported-email"
import SuggestionLiveEmail, {
  getSuggestionLiveSubject,
  type SuggestionLiveEmailProps,
} from "./suggestion-live-email"
import TeamInviteEmail, {
  getTeamInviteSubject,
  type TeamInviteEmailProps,
} from "./team-invite-email"
import TeamRemovedEmail, { getTeamRemovedSubject } from "./team-removed-email"
import TeamRoleChangedEmail, {
  getTeamRoleChangedSubject,
  type TeamRoleChangedEmailProps,
} from "./team-role-changed-email"

const SAMPLE_EMAIL = "priya@example.com"

const invite: TeamInviteEmailProps = {
  inviterName: "Arjun",
  email: SAMPLE_EMAIL,
  role: "editor",
  adminUrl: ADMIN_URL,
}

const roleChange: TeamRoleChangedEmailProps = {
  email: SAMPLE_EMAIL,
  role: "contributor",
  adminUrl: ADMIN_URL,
}

const draft: NewDraftEmailProps = {
  authorName: "Priya",
  placeName: "Cafe Niloufer",
  placeType: "Irani cafe",
  reviewUrl: `${ADMIN_URL}/places/cafe-niloufer`,
}

const live: PlaceLiveEmailProps = {
  placeName: "Cafe Niloufer",
  publisherName: "Arjun",
  placeUrl: `${SITE_URL}${getPlacePath("cafe-niloufer")}`,
}

const suggestion: NewSuggestionEmailProps = {
  placeName: "Ram ki Bandi",
  area: "Abids",
  reviewUrl: `${ADMIN_URL}/suggestions/1`,
}

const suggestionLive: SuggestionLiveEmailProps = {
  placeName: "Ram ki Bandi",
  placeUrl: `${SITE_URL}${getPlacePath("ram-ki-bandi")}`,
}

const newFeedback: NewFeedbackEmailProps = {
  typeLabel: "Bug",
  title: "The map doesn't move on my phone",
  reviewUrl: `${ADMIN_URL}/feedback/1`,
}

const feedbackUpdate: FeedbackUpdateEmailProps = {
  title: "The map doesn't move on my phone",
  statusLabel: "In progress",
  note: "We found the cause. A fix comes this week.",
  boardUrl: `${SITE_URL}/feedback`,
}

const reviewReported: ReviewReportedEmailProps = {
  placeName: "Cafe Niloufer",
  reasonLabel: "Spam or an advert",
  reviewsUrl: `${ADMIN_URL}/reviews`,
}

const errorAlert: ErrorAlertEmailProps = {
  source: "browser",
  where: "/explore",
  message: "Cannot read properties of undefined (reading 'name')",
  details: "TypeError: Cannot read properties of undefined\n    at PlaceList",
  browser: "Chrome 142 on Android",
}

/** Every email, with sample details, for the admin's preview page. */
export const EMAIL_PREVIEWS = [
  {
    id: "team-invite",
    name: "Team invite",
    whenSent: "A super admin invites someone on the Team screen.",
    to: SAMPLE_EMAIL,
    subject: getTeamInviteSubject(invite),
    email: <TeamInviteEmail {...invite} />,
  },
  {
    id: "team-role-changed",
    name: "Role changed",
    whenSent: "A super admin changes someone's role.",
    to: SAMPLE_EMAIL,
    subject: getTeamRoleChangedSubject(roleChange),
    email: <TeamRoleChangedEmail {...roleChange} />,
  },
  {
    id: "team-removed",
    name: "Removed from the team",
    whenSent: "A super admin removes someone from the team.",
    to: SAMPLE_EMAIL,
    subject: getTeamRemovedSubject(),
    email: <TeamRemovedEmail email={SAMPLE_EMAIL} />,
  },
  {
    id: "new-draft",
    name: "New draft to check",
    whenSent:
      "A contributor adds a place. Goes to every editor and super admin.",
    to: "editor@example.com",
    subject: getNewDraftSubject(draft),
    email: <NewDraftEmail {...draft} />,
  },
  {
    id: "place-live",
    name: "Place is live",
    whenSent:
      "Someone publishes a place another person added. Goes to whoever added it.",
    to: SAMPLE_EMAIL,
    subject: getPlaceLiveSubject(live),
    email: <PlaceLiveEmail {...live} />,
  },
  {
    id: "new-suggestion",
    name: "New suggestion to check",
    whenSent:
      "Someone suggests one of their own spots. Goes to every editor and super admin.",
    to: "editor@example.com",
    subject: getNewSuggestionSubject(suggestion),
    email: <NewSuggestionEmail {...suggestion} />,
  },
  {
    id: "suggestion-live",
    name: "Suggestion is live",
    whenSent:
      "A place someone suggested is published. Goes to whoever suggested it.",
    to: SAMPLE_EMAIL,
    subject: getSuggestionLiveSubject(suggestionLive),
    email: <SuggestionLiveEmail {...suggestionLive} />,
  },
  {
    id: "new-feedback",
    name: "New feedback",
    whenSent:
      "Someone sends a report on the Feedback board. Goes to every editor and super admin.",
    to: "editor@example.com",
    subject: getNewFeedbackSubject(newFeedback),
    email: <NewFeedbackEmail {...newFeedback} />,
  },
  {
    id: "feedback-update",
    name: "Feedback moved",
    whenSent:
      "The team moves a report to another column. Goes to whoever sent it, unless they turned it off in Settings.",
    to: SAMPLE_EMAIL,
    subject: getFeedbackUpdateSubject(feedbackUpdate),
    email: <FeedbackUpdateEmail {...feedbackUpdate} />,
  },
  {
    id: "review-reported",
    name: "Review reported",
    whenSent:
      "Someone reports a review, the first time only. Goes to every editor and super admin.",
    to: "editor@example.com",
    subject: getReviewReportedSubject(reviewReported),
    email: <ReviewReportedEmail {...reviewReported} />,
  },
  {
    id: "error-alert",
    name: "Something broke",
    whenSent:
      "The server has an error, or someone sees an error screen. Goes to super admins, at most once a day for each error.",
    to: "super-admin@example.com",
    subject: getErrorAlertSubject(errorAlert),
    email: <ErrorAlertEmail {...errorAlert} />,
  },
]

export type EmailPreview = (typeof EMAIL_PREVIEWS)[number]

export function findEmailPreview(id: string | undefined) {
  return EMAIL_PREVIEWS.find((preview) => preview.id === id)
}
