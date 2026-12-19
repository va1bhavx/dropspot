import { useMediaQuery } from "./use-media-query"

/**
 * True on phones, below our `md` breakpoint (48rem). shadcn's sidebar imports
 * this hook, so it reuses our media query hook instead of an effect.
 */
export function useIsMobile() {
  return useMediaQuery("(width < 48rem)") === true
}
