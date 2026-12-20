import MapBrand from "./map-brand"
import MapProfileLink from "./map-profile-link"

/** Takes the map's place when it can't be drawn, such as on older phones without WebGL2. */
export default function MapUnavailable() {
  return (
    <div className="relative h-full w-full">
      <MapBrand />
      <MapProfileLink />
      {/* Higher on phones, where page panels cover the lower part of the map */}
      <div
        role="status"
        className="absolute inset-x-0 top-[14%] mx-auto flex max-w-80 -translate-y-1/2 flex-col gap-1 px-4 text-center md:top-1/2"
      >
        <p className="text-sm font-medium">The map didn&apos;t load</p>
        <p className="text-xs text-muted-foreground">
          Everything else still works. To see the map, refresh, or try a newer
          browser or device.
        </p>
      </div>
    </div>
  )
}
