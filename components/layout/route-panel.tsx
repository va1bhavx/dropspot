"use client"

import LinkKeepingParams from "@/components/shared/link-keeping-params"
import { usePlacePageId } from "@/hooks/use-selected-place"
import { ArrowDown01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"
import MobileDock from "./mobile-dock"

export default function RoutePanel({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const mapOnly = pathname === "/map"
  const placePageId = usePlacePageId()
  const mapHref = placePageId
    ? `/map?place=${placePageId}`
    : `/map?from=${pathname.slice(1)}`
  const closeLink = useRef<HTMLAnchorElement>(null)
  const previousPath = useRef(pathname)
  const dockContainer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia("(width < 48rem)").matches) {
      if (mapOnly) {
        dockContainer.current
          ?.querySelector<HTMLAnchorElement>(
            `a[href="${previousPath.current}"]`
          )
          ?.focus({ preventScroll: true })
      } else {
        closeLink.current?.focus({ preventScroll: true })
      }
    }
    previousPath.current = pathname
  }, [mapOnly, pathname])

  return (
    <>
      <aside
        aria-label="Page content"
        className={`absolute inset-x-0 bottom-0 z-40 h-[72dvh] flex-col overflow-hidden rounded-t-3xl border-t border-sidebar-border bg-sidebar shadow-2xl motion-safe:max-md:animate-in motion-safe:max-md:slide-in-from-bottom md:static md:z-auto md:flex md:h-auto md:w-80 md:shrink-0 md:rounded-none md:border-t-0 md:border-r md:shadow-none ${mapOnly ? "hidden" : "flex"}`}
      >
        <div className="flex shrink-0 justify-center pt-1 md:hidden">
          <LinkKeepingParams
            ref={closeLink}
            href={mapHref}
            replace
            aria-label="Back to map"
            title="Back to map"
            className="group grid h-11 w-16 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span className="grid h-6 w-12 place-items-center rounded-full bg-sidebar-accent text-sidebar-foreground transition-colors group-hover:bg-accent group-active:bg-muted">
              <HugeiconsIcon
                icon={ArrowDown01Icon}
                size={18}
                strokeWidth={2}
                aria-hidden="true"
              />
            </span>
          </LinkKeepingParams>
        </div>
        <div
          key={pathname}
          className="min-h-0 flex-1 scrollbar-none overflow-y-auto overscroll-contain p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          {children}
        </div>
      </aside>
      {mapOnly && (
        <div ref={dockContainer} className="contents">
          <MobileDock />
        </div>
      )}
    </>
  )
}
