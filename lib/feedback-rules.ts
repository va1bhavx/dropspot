/** The kinds of report, in the order the form shows them. */
export const FEEDBACK_TYPES = ["bug", "idea", "update", "task"] as const
export type FeedbackType = (typeof FEEDBACK_TYPES)[number]

/** The board's columns, from left to right. Every report starts in "new". */
export const FEEDBACK_STATUSES = [
  "new",
  "in-progress",
  "deployed",
  "closed",
] as const
export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number]

export const FEEDBACK_TYPE_LABELS: Record<FeedbackType, string> = {
  bug: "Bug",
  idea: "Idea",
  update: "Update",
  task: "Task",
}

export const FEEDBACK_STATUS_LABELS: Record<FeedbackStatus, string> = {
  new: "New",
  "in-progress": "In progress",
  deployed: "Deployed",
  closed: "Closed",
}

/** Checked in the form for convenience, and again on the server. */
export const FEEDBACK_LIMITS = {
  title: 100,
  description: 2000,
  extra: 1000,
  note: 300,
  perDay: 10,
}
