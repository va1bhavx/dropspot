import { toast } from "sonner"

/** Copies text and says so, or shows it to copy by hand if the browser refuses. */
export async function copyText(text: string, successMessage: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(successMessage)
  } catch {
    toast.error("Couldn't copy it. Copy this instead:", {
      description: text,
      duration: 15000,
    })
  }
}
