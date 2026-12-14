import {
  CollectionsBookmarkFreeIcons,
  MapsSearchIcon,
  User02Icon,
} from "@hugeicons/core-free-icons"
import { type IconSvgElement } from "@hugeicons/react"

interface LeftNavLinksProp {
  id: number
  name: string
  url: string
  icon: IconSvgElement
  disabled?: boolean
}

export const LeftNavLinks: LeftNavLinksProp[] = [
  {
    id: 1,
    name: "Explore",
    url: "/explore",
    icon: MapsSearchIcon,
    disabled: false,
  },

  {
    id: 2,
    name: "Collections",
    url: "/collections",
    icon: CollectionsBookmarkFreeIcons,
    disabled: false,
  },

  {
    id: 3,
    name: "Profile",
    url: "/profile",
    icon: User02Icon,
    disabled: false,
  },
]
