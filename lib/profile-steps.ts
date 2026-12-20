import type { Coordinates } from "./distance"

export interface ProfileDetails {
  name: string
  image?: string | null
  favouriteVibes: string[]
  home: Coordinates | null
}

export type ProfileStep = "name" | "picture" | "vibes" | "home"

/** How much of a profile is filled in, and the first thing that's missing. */
export function getProfileProgress(details: ProfileDetails) {
  const isDone: Record<ProfileStep, boolean> = {
    name: details.name.trim() !== "",
    picture: Boolean(details.image),
    vibes: details.favouriteVibes.length > 0,
    home: details.home !== null,
  }
  const steps = Object.keys(isDone) as ProfileStep[]
  const doneCount = steps.filter((step) => isDone[step]).length

  return {
    percent: Math.round((doneCount / steps.length) * 100),
    nextStep: steps.find((step) => !isDone[step]) ?? null,
  }
}
