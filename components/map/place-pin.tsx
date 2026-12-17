import type { Place } from "@/lib/places"

interface PlacePinProps {
  place: Place
  onSelect: (id: string) => void
}

export default function PlacePin({ place, onSelect }: PlacePinProps) {
  return (
    <button
      type="button"
      aria-label={`${place.name} in ${place.area}`}
      onClick={() => onSelect(place.id)}
      className="flex items-center gap-1.5 rounded-full border border-border bg-popover/95 px-2.5 py-1.5 text-[11px] font-semibold text-popover-foreground shadow-md transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span aria-hidden="true">{place.emoji}</span>
      <span className="max-w-32 truncate">{place.name}</span>
      {place.visited && (
        <span className="size-1.5 shrink-0 rounded-full bg-emerald-500" />
      )}
    </button>
  )
}
