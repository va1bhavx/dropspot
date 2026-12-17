"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"

interface LinkKeepingParamsProps extends React.ComponentProps<typeof Link> {
  href: string
}

/** A link that carries the current filters and open place to the next page. */
export default function LinkKeepingParams({
  href,
  replace,
  ...props
}: LinkKeepingParamsProps) {
  const router = useRouter()

  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        event.preventDefault()
        const [path, hrefQuery] = href.split("?")
        const params = new URLSearchParams(window.location.search)
        new URLSearchParams(hrefQuery).forEach((value, name) =>
          params.set(name, value)
        )
        const query = params.toString()
        const url = query ? `${path}?${query}` : path
        if (replace) router.replace(url, { scroll: false })
        else router.push(url, { scroll: false })
      }}
    />
  )
}
