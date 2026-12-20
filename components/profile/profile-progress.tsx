"use client"

import { Button } from "@/components/ui/button"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"
import { openUrlModal } from "@/hooks/use-url-modal"
import {
  getProfileProgress,
  type ProfileDetails,
  type ProfileStep,
} from "@/lib/profile-steps"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { FAVOURITE_VIBES_ID } from "./favourite-vibes"

const STEPS: Record<ProfileStep, { label: string; open: () => void }> = {
  name: { label: "Add your name", open: () => openUrlModal("edit-profile") },
  picture: {
    label: "Pick a picture",
    open: () => openUrlModal("edit-profile"),
  },
  vibes: {
    label: "Pick your favourite vibes",
    // Further down this page. Focusing the first one also scrolls to it.
    open: () =>
      document
        .getElementById(FAVOURITE_VIBES_ID)
        ?.querySelector("button")
        ?.focus(),
  },
  home: { label: "Set your home", open: () => openUrlModal("set-home") },
}

interface ProfileProgressProps {
  details: ProfileDetails
}

/** How complete the profile is, with one thing to add. Hidden once it's full. */
export default function ProfileProgress({ details }: ProfileProgressProps) {
  const { percent, nextStep } = getProfileProgress(details)
  if (!nextStep) return null

  const { label, open } = STEPS[nextStep]

  return (
    <div className="flex flex-col gap-1">
      <Progress value={percent} className="gap-2">
        <ProgressLabel>Profile complete</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Button
        variant="link"
        className="h-9 self-start px-0 text-sm"
        onClick={open}
      >
        {label}
        <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden="true" />
      </Button>
    </div>
  )
}
