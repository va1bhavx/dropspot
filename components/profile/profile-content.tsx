"use client"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useFavouriteVibes } from "@/hooks/use-favourite-vibes"
import { useHomeLocation } from "@/hooks/use-home-location"
import { useIsHydrated } from "@/hooks/use-is-hydrated"
import { useSavedSpots } from "@/hooks/use-saved-spots"
import { openUrlModal } from "@/hooks/use-url-modal"
import { authClient } from "@/lib/auth-client"
import Link from "next/link"
import FavouriteVibes from "./favourite-vibes"
import HomeLocation from "./home-location"
import LogOutButton from "./log-out-button"
import LoginCard from "./login-card"
import ProfileHeader from "./profile-header"
import ProfileSection from "./profile-section"
import ProfileSkeleton from "./profile-skeleton"
import ProfileStats from "./profile-stats"
import ThemePicker from "./theme-picker"

export default function ProfileContent() {
  const isHydrated = useIsHydrated()
  const { data: session, isPending } = authClient.useSession()
  const savedSpots = useSavedSpots()
  const favouriteVibes = useFavouriteVibes()
  const home = useHomeLocation()

  if (!isHydrated || isPending) return <ProfileSkeleton />

  const hasData =
    Object.keys(savedSpots.statuses).length > 0 ||
    savedSpots.lists.length > 0 ||
    favouriteVibes.length > 0 ||
    home !== null

  return (
    <div className="flex flex-col gap-5">
      <ProfileHeader user={session?.user} />
      {!session && <LoginCard />}

      <ProfileStats savedSpots={savedSpots} />
      <Separator />
      <FavouriteVibes favouriteVibes={favouriteVibes} />
      <Separator />
      <HomeLocation isLoggedIn={Boolean(session)} />
      <Separator />
      <ThemePicker />

      {hasData && (
        <>
          <Separator />
          <ProfileSection
            title="Your data"
            description={`Remove your spots, lists, favourite vibes and home from ${session ? "your account" : "this device"}.`}
          >
            <Button
              variant="destructive"
              className="h-10 text-sm"
              onClick={() => openUrlModal("clear-data")}
            >
              Clear my data
            </Button>
          </ProfileSection>
        </>
      )}

      {session && (
        <>
          <Separator />
          <LogOutButton />
        </>
      )}

      <Link
        href="/privacy"
        className="self-center text-xs text-muted-foreground underline underline-offset-4"
      >
        Privacy policy
      </Link>
    </div>
  )
}
