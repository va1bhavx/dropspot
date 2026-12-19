"use client"

import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import type { SpotStatus } from "@/data/spot-statuses"
import { useMapSearch } from "@/hooks/use-map-search"
import { usePlaces } from "@/hooks/use-places"
import { getNearestAreaName } from "@/lib/areas"
import type { Coordinates } from "@/lib/distance"
import type { MapSearchResult } from "@/lib/map-search"
import { addMyPlace, createMyPlaceId, suggestMyPlace } from "@/lib/my-places"
import { MY_PLACE_LIMITS } from "@/lib/my-place-rules"
import { filterPlaces, HYDERABAD_CENTER, type Place } from "@/lib/places"
import { saveSpot } from "@/lib/saved-spots"
import {
  Cancel01Icon,
  Location01Icon,
  Search01FreeIcons,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"
import { toast } from "sonner"
import NewSpotForm, { type NewSpotDetails } from "./new-spot-form"
import PinStep from "./pin-step"
import SearchResults from "./search-results"
import SaveDropSpotPlace from "./save-dropspot-place"

interface FindOnMapFormProps {
  /** Called once the spot is saved */
  onSaved: (place: { id: string; name: string; isSuggested?: boolean }) => void
}

type Step = "pin" | "details" | "dropspot"

const RESULTS_ID = "add-spot-search-results"
const CITY_ZOOM = 11
const STREET_ZOOM = 16
const DROPSPOT_MATCHES = 5

/** Search, or drag the pin, then name the spot and save it. */
export default function FindOnMapForm({ onSaved }: FindOnMapFormProps) {
  const places = usePlaces()
  const [step, setStep] = useState<Step>("pin")
  const [query, setQuery] = useState("")
  const [isShowingResults, setIsShowingResults] = useState(false)
  const [position, setPosition] = useState<Coordinates>(HYDERABAD_CENTER)
  const [hasMovedPin, setHasMovedPin] = useState(false)
  const [picked, setPicked] = useState<{ name: string; area: string | null }>({
    name: "",
    area: null,
  })
  const [dropSpotPlace, setDropSpotPlace] = useState<Place | null>(null)

  const mapSearch = useMapSearch(isShowingResults ? query : "")
  const dropSpotMatches = query.trim()
    ? filterPlaces(places, { search: query, vibe: "all" }).slice(
        0,
        DROPSPOT_MATCHES
      )
    : []
  const nearArea = getNearestAreaName(position, places)

  const movePin = (next: Coordinates) => {
    setPosition(next)
    setHasMovedPin(true)
    // A dragged pin is somewhere else now, so the searched area may be wrong
    setPicked((current) => ({ ...current, area: null }))
  }

  const pickResult = (result: MapSearchResult) => {
    setPosition({ lat: result.lat, lng: result.lng })
    setHasMovedPin(true)
    setPicked({ name: result.name, area: result.area })
    setQuery(result.name)
    setIsShowingResults(false)
  }

  const pickDropSpotPlace = (place: Place) => {
    setDropSpotPlace(place)
    setIsShowingResults(false)
    setStep("dropspot")
  }

  const saveNewSpot = ({
    name,
    status,
    link,
    note,
    isSuggested,
  }: NewSpotDetails) => {
    const myPlace = {
      id: createMyPlaceId(),
      name,
      lat: position.lat,
      lng: position.lng,
      area: (picked.area ?? nearArea)?.slice(0, MY_PLACE_LIMITS.area) ?? null,
      link,
      note,
    }
    addMyPlace(myPlace, status)
    if (isSuggested) {
      // The spot is saved either way, so only a failure needs saying
      suggestMyPlace(myPlace, status).then(({ error }) => {
        if (error) toast.error(error)
      })
    }
    onSaved({ id: myPlace.id, name, isSuggested })
  }

  const saveDropSpotPlace = (place: Place, status: SpotStatus) => {
    saveSpot(place.id, status)
    onSaved({ id: place.id, name: place.name })
  }

  if (step === "dropspot" && dropSpotPlace) {
    return (
      <SaveDropSpotPlace
        place={dropSpotPlace}
        onBack={() => setStep("pin")}
        onSave={(status) => saveDropSpotPlace(dropSpotPlace, status)}
        onView={() =>
          onSaved({ id: dropSpotPlace.id, name: dropSpotPlace.name })
        }
      />
    )
  }

  if (step === "details") {
    return (
      <div className="flex flex-col gap-4">
        <p className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
          <HugeiconsIcon icon={Location01Icon} size={16} aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">
            Pinned {nearArea ? `near ${nearArea}` : "outside Hyderabad"}
          </span>
          <Button variant="link" size="sm" onClick={() => setStep("pin")}>
            Move pin
          </Button>
        </p>
        <NewSpotForm
          defaultName={picked.name}
          onBack={() => setStep("pin")}
          onSave={saveNewSpot}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <InputGroup className="h-10">
        <InputGroupAddon>
          <HugeiconsIcon
            icon={Search01FreeIcons}
            size={20}
            aria-hidden="true"
          />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          aria-label="Search a place or area"
          aria-controls={RESULTS_ID}
          aria-expanded={isShowingResults && query.trim() !== ""}
          placeholder="Search a cafe, street or area…"
          value={query}
          maxLength={MY_PLACE_LIMITS.name}
          autoComplete="off"
          enterKeyHint="search"
          onChange={(event) => {
            setQuery(event.target.value)
            setIsShowingResults(true)
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && isShowingResults) {
              // Close the results, not the whole modal
              event.stopPropagation()
              setIsShowingResults(false)
            }
          }}
          // Hide the browser's own clear button, since ours also works in Firefox
          className="text-base md:text-sm [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              aria-label="Clear search"
              onClick={() => {
                setQuery("")
                setIsShowingResults(false)
              }}
            >
              <HugeiconsIcon icon={Cancel01Icon} aria-hidden="true" />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>

      <PinStep
        position={position}
        onPositionChange={movePin}
        zoom={hasMovedPin ? STREET_ZOOM : CITY_ZOOM}
        overlay={
          isShowingResults && query.trim() ? (
            <SearchResults
              id={RESULTS_ID}
              dropSpotPlaces={dropSpotMatches}
              mapSearch={mapSearch}
              onPickPlace={pickDropSpotPlace}
              onPickResult={pickResult}
            />
          ) : null
        }
      />

      <p className="text-center text-xs text-muted-foreground">
        {hasMovedPin
          ? `Pin ${nearArea ? `near ${nearArea}` : "outside Hyderabad"}. Drag it if it's not quite right.`
          : "Search, use your location, or drag the pin to the spot."}
      </p>

      <Button
        className="h-10 text-sm"
        disabled={!hasMovedPin || isShowingResults}
        onClick={() => setStep("details")}
      >
        Next: name it
      </Button>
    </div>
  )
}
