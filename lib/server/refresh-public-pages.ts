import { revalidatePath } from "next/cache"

/** Rebuilds the public pages that show places, after a place changes. */
export function refreshPublicPages(placeId: string) {
  // Every page in the app reads the place list in its layout
  revalidatePath("/", "layout")
  revalidatePath(`/banners/places/${placeId}`)
  revalidatePath("/sitemap.xml")
}
