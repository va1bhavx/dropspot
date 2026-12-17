export interface PageSeo {
  path: string
  /** Shown in the browser tab and in search results, before "| DropSpot" */
  title: string
  description: string
  /** The big text on the page's share banner */
  bannerTitle: string
  bannerEmojis: string[]
  /** Pages that show someone's own data are kept out of search results */
  isPrivate?: boolean
  /** The main page, when two pages show the same content */
  canonicalPath?: string
}

/** All the titles, descriptions and banner texts for search and sharing. */
export const PAGE_SEO = {
  explore: {
    path: "/explore",
    title: "Cafes and food spots in Hyderabad, on a map",
    description:
      "Find cafes, biryani, desserts and late-night food in Hyderabad. Filter by vibe, see what to order and when to go, and save your favourites to your own map.",
    bannerTitle: "Find your next spot in Hyderabad",
    bannerEmojis: ["☕", "🍛", "🍰"],
  },
  map: {
    path: "/map",
    title: "Map of Hyderabad food spots",
    description:
      "See cafes, biryani, desserts and street food across Hyderabad on one map.",
    bannerTitle: "Hyderabad's food spots on one map",
    bannerEmojis: ["🗺️", "🍛", "☕"],
    canonicalPath: "/explore",
  },
  collections: {
    path: "/collections",
    title: "Your collections",
    description:
      "Keep the Hyderabad spots you want to visit and the ones you've been to, sorted into your own lists.",
    bannerTitle: "Keep every spot you want to visit",
    bannerEmojis: ["🔖", "✅", "📍"],
    isPrivate: true,
  },
  profile: {
    path: "/profile",
    title: "Your profile",
    description: "Your saved spots, favourite vibes and settings on DropSpot.",
    bannerTitle: "Your own map of Hyderabad",
    bannerEmojis: ["👋", "📍", "⭐"],
    isPrivate: true,
  },
  login: {
    path: "/login",
    title: "Log in",
    description:
      "Log in with Google or an email code to keep your Hyderabad map on every device.",
    bannerTitle: "Take your map with you",
    bannerEmojis: ["🔑", "📍", "📱"],
    isPrivate: true,
  },
  privacy: {
    path: "/privacy",
    title: "Privacy policy",
    description: "What DropSpot keeps about you, why, and how to delete it.",
    bannerTitle: "Your privacy on DropSpot",
    bannerEmojis: ["🔒", "🛡️", "🗑️"],
  },
} satisfies Record<string, PageSeo>

export type SeoPage = keyof typeof PAGE_SEO
