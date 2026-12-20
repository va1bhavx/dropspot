import { getShareText, type ShareContent } from "@/lib/place-share"
import {
  Facebook01Icon,
  Linkedin01Icon,
  Mail01Icon,
  NewTwitterIcon,
  RedditIcon,
  TelegramIcon,
  ThreadsIcon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons"
import type { IconSvgElement } from "@hugeicons/react"

export interface ShareApp {
  name: string
  icon: IconSvgElement
  /** Opens the app's own post or message screen, already filled in */
  getHref: (share: ShareContent) => string
  /** The app takes only a link, so we copy the message for people to paste */
  needsPaste?: boolean
}

// Not URLSearchParams, which writes spaces as "+". Email apps show those.
const encode = encodeURIComponent

export const SHARE_APPS: ShareApp[] = [
  {
    name: "WhatsApp",
    icon: WhatsappIcon,
    getHref: (share) => `https://wa.me/?text=${encode(getShareText(share))}`,
  },
  {
    name: "Telegram",
    icon: TelegramIcon,
    getHref: ({ message, url }) =>
      `https://t.me/share/url?url=${encode(url)}&text=${encode(message)}`,
  },
  {
    name: "X",
    icon: NewTwitterIcon,
    getHref: ({ message, url }) =>
      `https://x.com/intent/post?text=${encode(message)}&url=${encode(url)}`,
  },
  {
    name: "LinkedIn",
    icon: Linkedin01Icon,
    getHref: (share) =>
      `https://www.linkedin.com/feed/?shareActive=true&text=${encode(getShareText(share))}`,
  },
  {
    name: "Facebook",
    icon: Facebook01Icon,
    getHref: ({ url }) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encode(url)}`,
    needsPaste: true,
  },
  {
    name: "Threads",
    icon: ThreadsIcon,
    getHref: ({ message, url }) =>
      `https://www.threads.com/intent/post?text=${encode(message)}&url=${encode(url)}`,
  },
  {
    name: "Reddit",
    icon: RedditIcon,
    getHref: (share) =>
      `https://www.reddit.com/submit?type=TEXT&title=${encode(share.title)}&text=${encode(getShareText(share))}`,
  },
  {
    name: "Email",
    icon: Mail01Icon,
    getHref: (share) =>
      `mailto:?subject=${encode(share.title)}&body=${encode(getShareText(share))}`,
  },
]
