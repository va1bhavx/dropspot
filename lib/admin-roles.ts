export type AdminRole = "super-admin" | "editor" | "contributor"
export type TeamRole = Exclude<AdminRole, "super-admin">

export const ROLE_LABELS: Record<AdminRole, string> = {
  "super-admin": "Super admin",
  editor: "Editor",
  contributor: "Contributor",
}

export const TEAM_ROLES: { value: TeamRole; label: string }[] = [
  { value: "editor", label: "Editor: adds, edits and publishes places" },
  { value: "contributor", label: "Contributor: adds and edits drafts" },
]

export function canPublish(role: AdminRole) {
  return role !== "contributor"
}

export function canManageTeam(role: AdminRole) {
  return role === "super-admin"
}

/** Contributors work only on drafts, so nothing goes live without an editor. */
export function canEditPlace(role: AdminRole, status: string) {
  return role !== "contributor" || status === "draft"
}
