const AFTER_LOGIN = "/profile"

/**
 * Where to go after logging in. Only a page on DropSpot itself: a link like
 * `/login?next=https://other.site` must never send someone to another website.
 */
export function getNextPath(next: string | null | undefined) {
  const isOwnPage =
    typeof next === "string" &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.startsWith("/\\") &&
    !next.startsWith("/login")
  return isOwnPage ? next : AFTER_LOGIN
}

/** The login page, set to come back to `nextPath` afterwards. */
export function getLoginPath(nextPath: string) {
  return `/login?next=${encodeURIComponent(nextPath)}`
}
