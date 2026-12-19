import SettingsContent from "@/components/settings/settings-content"
import { getPageMetadata } from "@/lib/seo"

export const metadata = getPageMetadata("settings")

export default function SettingsPage() {
  return <SettingsContent />
}
