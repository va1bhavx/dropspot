import TagInput from "@/components/shared/tag-input"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { Coordinates } from "@/lib/distance"
import { NEARBY_LIMIT, NEARBY_NAME_LENGTH } from "@/lib/place-input"
import type { AdminPlace } from "@/lib/server/admin-places"
import { toTitleCase } from "@/lib/title-case"
import LocationPicker from "./location-picker"

interface PlacePositionProps {
  /** Leave out for a new place */
  place?: AdminPlace
  /** Where the pin starts, or null if nobody has set it */
  initialPosition: Coordinates | null
  city: { name: string } & Coordinates
  errors: Partial<Record<string, string[]>>
}

/** Everything in the place form about where a place is and how to get there. */
export default function PlacePosition({
  place,
  initialPosition,
  city,
  errors,
}: PlacePositionProps) {
  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">Position</h2>
        <LocationPicker
          initialPosition={initialPosition}
          city={city}
          error={errors.lat?.[0] ?? errors.lng?.[0]}
        />
      </section>

      <Field data-invalid={Boolean(errors.nearbyPlaces) || undefined}>
        <FieldLabel htmlFor="place-nearby">
          Famous places nearby, up to {NEARBY_LIMIT}
        </FieldLabel>
        <TagInput
          id="place-nearby"
          name="nearbyPlaces"
          defaultTags={place?.nearbyPlaces ?? []}
          maxTags={NEARBY_LIMIT}
          maxLength={NEARBY_NAME_LENGTH}
          placeholder="Charminar, Mecca Masjid"
          formatTag={toTitleCase}
          isInvalid={Boolean(errors.nearbyPlaces)}
        />
        <FieldDescription>
          Press Enter or type a comma after each. People can find the place by
          searching for these.
        </FieldDescription>
        <FieldError
          errors={errors.nearbyPlaces?.map((message) => ({ message }))}
        />
      </Field>

      <Field data-invalid={Boolean(errors.howToFind) || undefined}>
        <FieldLabel htmlFor="place-how-to-find">
          How to find it, if it&apos;s hard to spot
        </FieldLabel>
        <Textarea
          id="place-how-to-find"
          name="howToFind"
          rows={2}
          maxLength={200}
          defaultValue={place?.howToFind}
          placeholder="Blue gate behind the petrol pump, first floor"
          aria-invalid={Boolean(errors.howToFind) || undefined}
          className="text-sm"
        />
        <FieldError
          errors={errors.howToFind?.map((message) => ({ message }))}
        />
      </Field>

      <Field data-invalid={Boolean(errors.mapsLink) || undefined}>
        <FieldLabel htmlFor="place-maps-link">
          Google Maps link, if needed
        </FieldLabel>
        <Input
          id="place-maps-link"
          name="mapsLink"
          defaultValue={place?.mapsLink}
          placeholder="https://maps.app.goo.gl/…"
          aria-invalid={Boolean(errors.mapsLink) || undefined}
          className="h-9 text-sm"
        />
        <FieldDescription>
          Only when Google Maps finds the wrong place by name. Copy it from the
          Share button there.
        </FieldDescription>
        <FieldError errors={errors.mapsLink?.map((message) => ({ message }))} />
      </Field>
    </div>
  )
}
