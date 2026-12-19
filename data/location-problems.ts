import type { LocationStatus } from "@/lib/current-location"

/** What to tell people when their location can't be used, and what to do next. */
export const LOCATION_PROBLEMS: Partial<
  Record<LocationStatus, { title: string; description: string }>
> = {
  refused: {
    title: "Location is off for DropSpot",
    description:
      "To see how far places are, allow location for this site in your browser's settings, then try again.",
  },
  unavailable: {
    title: "Your location isn't available",
    description:
      "Your browser or device can't share where you are right now. Check that location is on, then try again.",
  },
  "timed-out": {
    title: "Couldn't find your location",
    description:
      "It took too long. Move somewhere with a better signal and try again.",
  },
}
