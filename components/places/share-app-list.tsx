"use client"

import { SHARE_APPS } from "@/data/share-apps"
import { copyText } from "@/lib/copy-text"
import type { ShareContent } from "@/lib/place-share"
import { HugeiconsIcon } from "@hugeicons/react"

interface ShareAppListProps {
  share: ShareContent
}

/** A row of apps that scrolls sideways. Each opens its own post screen. */
export default function ShareAppList({ share }: ShareAppListProps) {
  return (
    <ul
      aria-label="Share with"
      // A mouse wheel only goes up and down, so turn that into sideways
      onWheel={(event) => {
        event.currentTarget.scrollLeft += event.deltaY
      }}
      className="flex scrollbar-none overflow-x-auto mask-[linear-gradient(to_right,#000_calc(100%-3rem),transparent)] py-1 pr-10"
    >
      {SHARE_APPS.map(({ name, icon, getHref, needsPaste }) => (
        <li key={name} className="shrink-0">
          <a
            href={getHref(share)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (needsPaste) {
                copyText(
                  share.message,
                  `Message copied. Paste it into your ${name} post.`
                )
              }
            }}
            className="group flex w-18 flex-col items-center gap-1.5 rounded-lg py-1 text-xs focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          >
            <span className="grid size-12 place-items-center rounded-full border bg-muted transition-colors group-hover:bg-accent">
              <HugeiconsIcon icon={icon} size={22} aria-hidden="true" />
            </span>
            {name}
          </a>
        </li>
      ))}
    </ul>
  )
}
