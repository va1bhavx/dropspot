"use client"

import { Separator } from "@/components/ui/separator"
import { useFavouriteVibes } from "@/hooks/use-favourite-vibes"
import { useHomeLocation } from "@/hooks/use-home-location"
import { useIsHydrated } from "@/hooks/use-is-hydrated"
import { useSavedSpots } from "@/hooks/use-saved-spots"
import { authClient } from "@/lib/auth-client"
import Link from "next/link"
import AdminLink from "./admin-link"
import DeleteAccount from "./delete-account"
import EmailSettings from "./email-settings"
import FeedbackLink from "./feedback-link"
import InstallApp from "./install-app"
import LogOutButton from "./log-out-button"
import NotificationSettings from "./notification-settings"
import SettingsSkeleton from "./settings-skeleton"
import ThemePicker from "./theme-picker"
import YourData from "./your-data"

export default function SettingsContent() {
  const isHydrated = useIsHydrated()
  const { data: session, isPending } = authClient.useSession()
  const savedSpots = useSavedSpots()
  const favouriteVibes = useFavouriteVibes()
  const home = useHomeLocation()

  if (!isHydrated || isPending) return <SettingsSkeleton />

  const isLoggedIn = Boolean(session)
  const hasData =
    Object.keys(savedSpots.statuses).length > 0 ||
    savedSpots.lists.length > 0 ||
    favouriteVibes.length > 0 ||
    home !== null

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-base font-medium">Settings</h1>

      <ThemePicker />
      <InstallApp />
      <Separator />
      <NotificationSettings isLoggedIn={isLoggedIn} />
      {isLoggedIn && (
        <>
          <Separator />
          <EmailSettings />
          <Separator />
          <FeedbackLink />
        </>
      )}
      <Separator />
      <YourData isLoggedIn={isLoggedIn} hasData={hasData} />
      <AdminLink />

      {isLoggedIn && (
        <>
          <Separator />
          <LogOutButton />
          <Separator />
          <DeleteAccount />
        </>
      )}

      <div className="flex justify-center gap-4 text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4">
        <Link href="/privacy">Privacy policy</Link>
        <Link href="/terms">Terms of use</Link>
      </div>
    </div>
  )
}
