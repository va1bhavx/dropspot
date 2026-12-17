import { cn } from "@/lib/utils"
import Image from "next/image"

interface BrandLogoProps {
  /** Set the size here, such as `size-12`. */
  className: string
}

/** The DropSpot symbol on its dark square. Put the name in text beside it. */
export default function BrandLogo({ className }: BrandLogoProps) {
  return (
    <span
      className={cn(
        "relative block shrink-0 overflow-hidden rounded-lg bg-zinc-900",
        className
      )}
    >
      {/* Enlarged to crop the empty space around the symbol */}
      <Image
        src="/dropspot-logo.png"
        alt=""
        fill
        sizes="80px"
        className="scale-130 object-contain"
      />
    </span>
  )
}
