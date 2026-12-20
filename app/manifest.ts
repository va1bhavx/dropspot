import { PAGE_SEO } from "@/data/page-seo"
import { APP_COLOUR, SITE_NAME } from "@/lib/seo"
import type { MetadataRoute } from "next"

/** Lets people install DropSpot on their phone or computer, like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: PAGE_SEO.explore.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    lang: "en-IN",
    categories: ["food", "travel", "lifestyle"],
    // Seen while the app opens, behind the icon
    background_color: APP_COLOUR,
    theme_color: APP_COLOUR,
    icons: [
      { src: "/app-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/app-icon-512.png", sizes: "512x512", type: "image/png" },
      {
        // Android cuts icons into circles and other shapes, so this one has
        // more space around the symbol
        src: "/app-icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  }
}
