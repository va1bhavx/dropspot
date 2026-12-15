import Image from "next/image"

export default function MapBrand() {
  return (
    <div className="pointer-events-none absolute top-[max(0.75rem,env(safe-area-inset-top))] left-[max(0.75rem,env(safe-area-inset-left))] z-10 inline-flex items-center gap-2 rounded-xl border border-border bg-popover/95 p-1 pr-3 text-popover-foreground shadow-sm backdrop-blur-md select-none">
      <span className="relative size-5 overflow-hidden rounded-lg bg-zinc-900">
        <Image
          src="/dropspot-logo.png"
          alt=""
          width={26}
          height={26}
          className="absolute top-1/2 left-1/2 size-[26px] max-w-none -translate-x-1/2 -translate-y-1/2"
        />
      </span>
      <span className="text-sm leading-none font-bold tracking-tight">
        DropSpot.
      </span>
    </div>
  )
}
