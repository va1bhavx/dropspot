import { Geist, Geist_Mono, DM_Sans, Merriweather } from "next/font/google"
import "maplibre-gl/dist/maplibre-gl.css"
import "./globals.css"
import VisitorCounts from "@/components/analytics/visitor-counts"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { SITE_NAME, SITE_URL } from "@/lib/seo"
import { cn } from "@/lib/utils"
import type { Metadata } from "next"
import { Suspense } from "react"

const merriweatherHeading = Merriweather({
  subsets: ["latin"],
  variable: "--font-heading",
})

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

// Each page adds its own title and banner with getPageMetadata()
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  appleWebApp: { title: SITE_NAME },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        dmSans.variable,
        merriweatherHeading.variable
      )}
    >
      <body>
        <ThemeProvider>
          {children}
          <Toaster position="top-center" />
          <Suspense>
            <VisitorCounts />
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  )
}
