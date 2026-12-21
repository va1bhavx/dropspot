const SMALL_WORDS = ["of", "the", "and", "in", "at", "on", "near"]

/** Shorter words in capitals are probably initials, such as KBR or IKEA. */
const LONGEST_INITIALS = 5

/**
 * "birla mandir" and "BIRLA MANDIR" show as "Birla Mandir". Names people
 * already wrote with care, such as "KBR Park" or "McDonald's", stay as they are.
 */
export function toTitleCase(text: string) {
  const words = text.trim().split(/\s+/)
  // One word in capitals may be initials. A whole phrase never is.
  const isShouting = words.length > 1 && text === text.toUpperCase()

  return words
    .map((word, index) => {
      const isAllCaps = word === word.toUpperCase()
      const isTooLong = word.length > LONGEST_INITIALS
      const calm =
        isAllCaps && (isShouting || isTooLong) ? word.toLowerCase() : word
      const isSmall = SMALL_WORDS.includes(calm.toLowerCase())
      if (index > 0 && isSmall) return calm.toLowerCase()
      return calm.charAt(0).toUpperCase() + calm.slice(1)
    })
    .join(" ")
}
