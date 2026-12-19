"use client"

import FormSelect from "@/components/shared/form-select"
import PinPickerMap from "@/components/shared/pin-picker-map"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { useHomeLocation } from "@/hooks/use-home-location"
import { usePlaces } from "@/hooks/use-places"
import { getAreaCentres } from "@/lib/areas"
import {
  getCurrentLocation,
  requestCurrentLocation,
  type LocationStatus,
} from "@/lib/current-location"
import type { Coordinates } from "@/lib/distance"
import { setHome } from "@/lib/home-location"
import { HYDERABAD_CENTER } from "@/lib/places"
import { Location01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"
import { toast } from "sonner"
import LocationProblem from "./location-problem"

interface HomePickerProps {
  onDone: () => void
}

/** Pick an area or use your location, then drag the pin to home. */
export default function HomePicker({ onDone }: HomePickerProps) {
  const home = useHomeLocation()
  const areas = getAreaCentres(usePlaces())
  const [position, setPosition] = useState<Coordinates>(
    () => home ?? getCurrentLocation().position ?? HYDERABAD_CENTER
  )
  const [area, setArea] = useState("")
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("off")

  const useMyLocation = async () => {
    setLocationStatus("asking")
    const status = await requestCurrentLocation()
    setLocationStatus(status)
    const found = getCurrentLocation().position
    if (status === "on" && found) setPosition(found)
  }

  const jumpToArea = (name: string) => {
    setArea(name)
    const centre = areas.find((item) => item.name === name)
    if (centre) setPosition({ lat: centre.lat, lng: centre.lng })
  }

  const save = () => {
    setHome(position)
    toast.success("Home saved. Places now show how far they are from it.")
    onDone()
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-end gap-2">
        <Field className="min-w-0 flex-1">
          <FieldLabel htmlFor="home-area">Jump to an area</FieldLabel>
          <FormSelect
            id="home-area"
            options={areas.map(({ name }) => ({ value: name, label: name }))}
            value={area}
            onValueChange={jumpToArea}
            placeholder="Choose an area"
          />
        </Field>
        <Button
          variant="outline"
          className="h-9 text-sm"
          onClick={useMyLocation}
          disabled={locationStatus === "asking"}
        >
          <HugeiconsIcon icon={Location01Icon} aria-hidden="true" />
          {locationStatus === "asking" ? "Finding you…" : "Use my location"}
        </Button>
      </div>

      <LocationProblem status={locationStatus} onRetry={useMyLocation} />

      <PinPickerMap
        position={position}
        onPositionChange={setPosition}
        zoom={home ? 15 : 12}
        label="Map. Drag the pin, or tap the map, to set your home."
        className="h-64 md:h-80"
      />
      <p className="text-xs text-muted-foreground">
        Close is enough. We round it to about 100 m before saving.
      </p>

      <div className="flex gap-2">
        <Button
          variant="outline"
          className="h-10 flex-1 text-sm"
          onClick={onDone}
        >
          Cancel
        </Button>
        <Button className="h-10 flex-1 text-sm" onClick={save}>
          Save home
        </Button>
      </div>
    </div>
  )
}
