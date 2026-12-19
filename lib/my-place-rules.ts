// Rules for the places people add themselves, shared by the browser and the server.

export const MY_PLACE_ID_PREFIX = "mine-"

export const MY_PLACE_LIMITS = {
  name: 80,
  area: 60,
  link: 500,
  note: 300,
  /** How many a guest can bring into an account at once */
  guestPlaces: 200,
}

export function isMyPlaceId(id: string) {
  return /^mine-[a-z0-9]{6,40}$/.test(id)
}

/** Only real web links, so a saved link can never run code when tapped. */
export function isWebLink(text: string) {
  if (!URL.canParse(text)) return false
  const { protocol } = new URL(text)
  return protocol === "https:" || protocol === "http:"
}
