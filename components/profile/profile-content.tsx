"use client"

import { Separator } from "@/components/ui/separator"
import { useFavouriteVibes } from "@/hooks/use-favourite-vibes"
import { useHomeLocation } from "@/hooks/use-home-location"
import { useIsHydrated } from "@/hooks/use-is-hydrated"
import { useSavedSpots } from "@/hooks/use-saved-spots"
import { authClient } from "@/lib/auth-client"
import FavouriteVibes from "./favourite-vibes"
import HomeLocation from "./home-location"
import LoginCard from "./login-card"
import ProfileHeader from "./profile-header"
import ProfileProgress from "./profile-progress"
import ProfileSkeleton from "./profile-skeleton"
import ProfileStats from "./profile-stats"

export default function ProfileContent() {
  const isHydrated = useIsHydrated()
  const { data: session, isPending } = authClient.useSession()
  const savedSpots = useSavedSpots()
  const favouriteVibes = useFavouriteVibes()
  const home = useHomeLocation()

  if (!isHydrated || isPending) return <ProfileSkeleton />

  return (
    <div className="flex flex-col gap-5">
      <ProfileHeader user={session?.user} />
      {session ? (
        <ProfileProgress
          details={{
            name: session.user.name,
            image: session.user.image,
            favouriteVibes,
            home,
          }}
        />
      ) : (
        <LoginCard />
      )}

      <ProfileStats savedSpots={savedSpots} />
      <Separator />
      <FavouriteVibes favouriteVibes={favouriteVibes} />
      <Separator />
      <HomeLocation isLoggedIn={Boolean(session)} />
    </div>
  )
}
