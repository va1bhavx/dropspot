const CREDITS = [
  {
    name: "OpenStreetMap",
    href: "https://www.openstreetmap.org/copyright",
  },
  { name: "CARTO", href: "https://carto.com/attributions" },
]

/**
 * The map's providers require these names to stay visible. On phones they sit
 * at the top, beside the avatar, because page panels cover the bottom of the map.
 */
export default function MapCredits() {
  return (
    <p className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-[calc(max(0.75rem,env(safe-area-inset-right))+2.75rem)] z-10 flex gap-1.5 rounded-md bg-sidebar/80 px-1.5 py-0.5 text-[10px] text-sidebar-foreground md:top-auto md:right-auto md:bottom-2 md:left-2">
      {CREDITS.map(({ name, href }) => (
        <a
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          © {name}
        </a>
      ))}
    </p>
  )
}
