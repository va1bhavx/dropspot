import type { Place } from "./places"
import { getPlacePath, SITE_URL } from "./seo"

export interface ShareContent {
  /** One line, for apps that ask for a title or a subject */
  title: string
  /** About the place, then an invite to DropSpot. The link isn't in it. */
  message: string
  url: string
}

/** What people send when they share a place. */
export function getPlaceShare(place: Place): ShareContent {
  const [dish] = place.mustTry
  const about = `${place.emoji} You'll love this one: ${place.name} in ${place.area}.`
  const tip = dish ? ` Must try: ${dish}.` : ""

  return {
    title: `${place.name}, ${place.area} | DropSpot`,
    message: `${about}${tip}\n\nI found it on DropSpot, a free map of Hyderabad's hidden gems. Come join us and start your own map! 💛`,
    // Always the live site, because a test address wouldn't open for anyone else
    url: `${SITE_URL}${getPlacePath(place.id)}`,
  }
}

/** The message with the link under it, for apps that take only text. */
export function getShareText({ message, url }: ShareContent) {
  return `${message}\n\n${url}`
}
