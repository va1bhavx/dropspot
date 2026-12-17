import { BANNER_SIZE } from "@/lib/seo"
import { ImageResponse } from "next/og"
import { readFile } from "node:fs/promises"
import { join } from "node:path"

const FONTS_FOLDER = "node_modules/@fontsource"

const FONT_FILES = [
  { name: "DM Sans", file: "dm-sans/files/dm-sans-latin-500-normal.woff" },
  {
    name: "Merriweather",
    file: "merriweather/files/merriweather-latin-700-normal.woff",
  },
  // Used for characters the others don't have, such as ₹. Needs its own name.
  {
    name: "DM Sans Extended",
    file: "dm-sans/files/dm-sans-latin-ext-500-normal.woff",
  },
]

export async function getBannerLogo() {
  const logo = await readFile(join(process.cwd(), "app/icon.png"), "base64")
  return `data:image/png;base64,${logo}`
}

/** Turns a banner component into the image that apps show for a shared link. */
export async function createBannerImage(banner: React.ReactElement) {
  const fonts = await Promise.all(
    FONT_FILES.map(async ({ name, file }) => ({
      name,
      data: await readFile(join(process.cwd(), FONTS_FOLDER, file)),
    }))
  )
  return new ImageResponse(banner, { ...BANNER_SIZE, fonts })
}
