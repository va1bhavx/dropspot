"use client"

import { PAGE_SIZE } from "@/lib/pagination"
import { useEffect, useRef, useState } from "react"

interface InfiniteListProps<Item> {
  items: Item[]
  /** Draws the items shown so far */
  children: (shownItems: Item[]) => React.ReactNode
}

/**
 * Shows the first 10 items, and 10 more each time someone scrolls near the
 * end. To start again at 10, such as after a filter changes, give it a new key.
 */
export default function InfiniteList<Item>({
  items,
  children,
}: InfiniteListProps<Item>) {
  const [shownCount, setShownCount] = useState(PAGE_SIZE)
  const endRef = useRef<HTMLDivElement>(null)
  const hasMore = shownCount < items.length

  useEffect(() => {
    if (!endRef.current || !hasMore) return
    const observer = new IntersectionObserver(([end]) => {
      if (end.isIntersecting) setShownCount((count) => count + PAGE_SIZE)
    })
    observer.observe(endRef.current)
    return () => observer.disconnect()
    // Watching again after each step loads more if the end is still on screen
  }, [hasMore, shownCount])

  return (
    <div className="relative">
      {children(items.slice(0, shownCount))}
      {hasMore && (
        // Reaches up from the end, so more items are ready before it's reached
        <div
          ref={endRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40"
        />
      )}
    </div>
  )
}
