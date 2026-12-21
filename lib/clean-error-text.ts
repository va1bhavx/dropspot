/**
 * Error messages can repeat what someone typed. This removes the values from a
 * failed database query, email addresses and anything after a "?" in a link.
 */
export function cleanErrorText(text: string, maxLength: number) {
  return (
    text
      .replace(/^params:.*$/gm, "params: (hidden)")
      // Such as: invalid input syntax for type integer: "what they typed"
      .replace(/: ".*"$/gm, ": (hidden)")
      .replace(
        /[\w.%+-]+@[a-z\d-]+(\.[a-z\d-]+)*\.[a-z]{2,}/gi,
        "(email hidden)"
      )
      .replace(/((?:https?:\/\/|\/)[^\s?"')]*)\?[^\s"')]*/g, "$1")
      .slice(0, maxLength)
      .trim()
  )
}
