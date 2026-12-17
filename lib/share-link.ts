import { toast } from "sonner"

/** Opens the device's share menu, or copies the link where there isn't one. */
export async function shareLink(title: string, path: string) {
  const url = `${window.location.origin}${path}`

  if (navigator.share) {
    try {
      await navigator.share({ title, url })
      return
    } catch (error) {
      // The person closed the menu without sharing
      if (error instanceof DOMException && error.name === "AbortError") return
    }
  }

  try {
    await navigator.clipboard.writeText(url)
    toast.success("Link copied")
  } catch {
    toast.error("Couldn't copy the link. Copy this instead:", {
      description: url,
      duration: 15000,
    })
  }
}
