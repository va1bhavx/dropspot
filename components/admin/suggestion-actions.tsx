"use client"

import { Button, buttonVariants } from "@/components/ui/button"
import { openUrlModal } from "@/hooks/use-url-modal"
import Link from "next/link"

interface SuggestionActionsProps {
  suggestionId: number
}

/** The two answers to a waiting suggestion. */
export default function SuggestionActions({
  suggestionId,
}: SuggestionActionsProps) {
  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        className="h-9"
        onClick={() => openUrlModal("decline-suggestion")}
      >
        Not adding it
      </Button>
      <Link
        href={`/admin/places/new?suggestion=${suggestionId}`}
        className={buttonVariants({ className: "h-9" })}
      >
        Turn into a draft
      </Link>
    </div>
  )
}
