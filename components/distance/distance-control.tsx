"use client"

import { useHomeLocation } from "@/hooks/use-home-location"
import DistanceFromSwitch from "./distance-from-switch"
import DistanceToggle from "./distance-toggle"

/** Home or Here once a home is set. Before that, distances from here, on or off. */
export default function DistanceControl() {
  return useHomeLocation() ? <DistanceFromSwitch /> : <DistanceToggle />
}
