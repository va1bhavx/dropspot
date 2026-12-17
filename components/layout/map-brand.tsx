import BrandLogo from "@/components/shared/brand-logo"

export default function MapBrand() {
  return (
    <div className="pointer-events-none absolute top-[max(0.75rem,env(safe-area-inset-top))] left-[max(0.75rem,env(safe-area-inset-left))] z-10 inline-flex items-center gap-2 rounded-xl border border-border bg-popover/95 p-1 pr-3 text-popover-foreground shadow-sm backdrop-blur-md select-none">
      <BrandLogo className="size-5" />
      <span className="text-sm leading-none font-bold tracking-tight">
        DropSpot.
      </span>
    </div>
  )
}
