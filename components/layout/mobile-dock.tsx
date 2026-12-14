"use client"

import { LeftNavLinks } from "@/data/left-nav-links"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"

export default function MobileDock() {
  return (
    <nav
      aria-label="Main navigation"
      className="absolute bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex -translate-x-1/2 gap-1 rounded-[1.75rem] border border-white/45 bg-sidebar/75 p-1.5 text-sidebar-foreground shadow-[0_8px_32px_#0003,inset_0_1px_0_#ffffff55] backdrop-blur-xl backdrop-saturate-150 md:hidden dark:border-white/15"
    >
      {LeftNavLinks.map(({ name, url, icon }) => (
        <Link
          key={url}
          href={url}
          scroll={false}
          className="flex min-h-14 w-[4.5rem] flex-col items-center justify-center gap-1 rounded-[1.3rem] text-[11px] font-medium hover:bg-accent/80 focus-visible:outline-ring active:bg-accent"
        >
          <HugeiconsIcon icon={icon} size={22} aria-hidden="true" />
          {name}
        </Link>
      ))}
    </nav>
  )
}
