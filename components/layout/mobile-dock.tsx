"use client"

import LinkKeepingParams from "@/components/shared/link-keeping-params"
import { LeftNavLinks } from "@/data/left-nav-links"
import { openUrlModal } from "@/hooks/use-url-modal"
import { PlusFreeIcons } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

const glass =
  "border border-white/60 bg-linear-to-b from-white/45 to-white/20 shadow-[0_8px_32px_#0000001f,inset_0_1px_1px_#ffffffb3,inset_0_-1px_1px_#ffffff4d] backdrop-blur-md backdrop-saturate-200 dark:border-white/15 dark:from-white/15 dark:to-white/5 dark:shadow-[0_8px_32px_#00000066,inset_0_1px_1px_#ffffff40,inset_0_-1px_1px_#ffffff14]"

const pressable =
  "transition duration-150 hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-ring active:scale-95 active:bg-white/40 motion-reduce:transition-none motion-reduce:active:scale-100 dark:hover:bg-white/10 dark:active:bg-white/15"

export default function MobileDock() {
  return (
    <div className="absolute bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 text-sidebar-foreground md:hidden">
      <nav
        aria-label="Main navigation"
        className={`flex gap-0.5 rounded-full p-1 ${glass}`}
      >
        {LeftNavLinks.map(({ name, url, icon }) => (
          <LinkKeepingParams
            key={url}
            href={url}
            className={`flex h-14 w-[4.25rem] flex-col items-center justify-center gap-1 rounded-full text-[11px] font-medium ${pressable}`}
          >
            <HugeiconsIcon icon={icon} size={22} aria-hidden="true" />
            {name}
          </LinkKeepingParams>
        ))}
      </nav>
      <div className={`rounded-full p-1 ${glass}`}>
        <button
          type="button"
          aria-label="Add a spot"
          title="Add a spot"
          aria-haspopup="dialog"
          onClick={() => openUrlModal("add-spot")}
          className={`grid size-14 place-items-center rounded-full ${pressable}`}
        >
          <HugeiconsIcon
            icon={PlusFreeIcons}
            size={26}
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  )
}
