/** The super admins' emails, from the SUPER_ADMIN_EMAILS setting. */
export function getSuperAdminEmails() {
  return (process.env.SUPER_ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
}

export function isSuperAdminEmail(email: string) {
  return getSuperAdminEmails().includes(email.toLowerCase())
}
