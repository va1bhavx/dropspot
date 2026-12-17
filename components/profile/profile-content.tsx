"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useFavouriteVibes } from "@/hooks/use-favourite-vibes"
import { useIsHydrated } from "@/hooks/use-is-hydrated"
import { useSavedSpots } from "@/hooks/use-saved-spots"
import { openUrlModal } from "@/hooks/use-url-modal"
import { User02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import FavouriteVibes from "./favourite-vibes"
import LoginCard from "./login-card"
import ProfileSection from "./profile-section"
import ProfileSkeleton from "./profile-skeleton"
import ProfileStats from "./profile-stats"
import ThemePicker from "./theme-picker"

export default function ProfileContent() {
  const isHydrated = useIsHydrated()
  const savedSpots = useSavedSpots()
  const favouriteVibes = useFavouriteVibes()

  if (!isHydrated) return <ProfileSkeleton />

  const hasData =
    Object.keys(savedSpots.statuses).length > 0 ||
    savedSpots.lists.length > 0 ||
    favouriteVibes.length > 0

  return (
    <div className="flex flex-col gap-5">
      {/* TODO: show the user's name and photo once login exists */}
      <header className="flex items-center gap-3">
        <Avatar className="size-12">
          <AvatarFallback>
            <HugeiconsIcon icon={User02Icon} size={22} aria-hidden="true" />
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-base font-medium">Guest</h1>
          <p className="text-xs text-muted-foreground">
            Your map is saved on this device only.
          </p>
        </div>
      </header>

      {/* TODO: show this only to people who haven't logged in */}
      <LoginCard />

      <ProfileStats savedSpots={savedSpots} />
      <Separator />
      <FavouriteVibes favouriteVibes={favouriteVibes} />
      <Separator />
      <ThemePicker />

      {hasData && (
        <>
          <Separator />
          <ProfileSection
            title="Your data"
            description="Remove your spots, lists and favourite vibes from this device."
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
    </div>
  )
}
