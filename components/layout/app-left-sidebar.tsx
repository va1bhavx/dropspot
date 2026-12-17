"use client"

import { LeftNavLinks } from "@/data/left-nav-links"
import { openUrlModal } from "@/hooks/use-url-modal"
import { PlusFreeIcons, Share01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { Button } from "../ui/button"
import { usePathname } from "next/navigation"

export default function AppLeftSidebar() {
  const pathname = usePathname()
  return (
    <aside className="hidden shrink-0 flex-col overflow-y-auto border-r border-sidebar-border bg-sidebar p-2 md:flex">
      <ul className="flex flex-col gap-2">
        {LeftNavLinks.map((l) => {
          const isActive: boolean =
            pathname === l.url ||
            ((pathname === "/map" || pathname.startsWith("/place/")) &&
              l.url === "/explore") ||
            (pathname === "/login" && l.url === "/profile")
          return (
            <li key={l.id}>
              <Link
                href={l.url}
                id={`link-${l.name}-${l.id}`}
                className={`flex items-center rounded-lg p-2 align-middle hover:bg-accent ${isActive ? "bg-accent hover:bg-accent" : "bg-transparent"} last-of-type:mb-2`}
                title={l.name}
              >
                <HugeiconsIcon icon={l.icon} className="align-middle" />
              </Link>
            </li>
          )
        })}
      </ul>

      <div className="border-t pt-4">
        <button
          type="button"
          aria-label="Add a spot"
          title="Add a spot"
          aria-haspopup="dialog"
          onClick={() => openUrlModal("add-spot")}
          className="rounded-lg bg-primary p-2 transition-colors hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <HugeiconsIcon icon={PlusFreeIcons} className="text-secondary" />
        </button>
      </div>

      <div className="mt-auto border-t pt-3">
        <Button size="icon-lg" variant="ghost">
          <HugeiconsIcon icon={Share01Icon} />
        </Button>
      </div>
    </aside>
  )
}
