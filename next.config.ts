import type { NextConfig } from "next"

const LINK_PREVIEW_APPS =
  ".*(WhatsApp|facebookexternalhit|Twitterbot|TelegramBot|Slackbot|LinkedInBot|Discordbot|Pinterest).*"

const nextConfig: NextConfig = {
  allowedDevOrigins: ["10.83.110.146"],
  async redirects() {
    return [
      {
        // Someone may copy the address bar while a place is open. Apps that
        // preview links then get the place's own page, which has its banner.
        source: "/:page(explore|map|collections|profile)",
        has: [
          { type: "query", key: "place", value: "(?<id>[a-z0-9-]+)" },
          { type: "header", key: "user-agent", value: LINK_PREVIEW_APPS },
        ],
        destination: "/place/:id",
        permanent: false,
      },
    ]
  },
}

export default nextConfig
