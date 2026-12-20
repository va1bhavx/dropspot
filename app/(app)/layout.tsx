import AddSpotModal from "@/components/add-spot/add-spot-modal"
import AccountSync from "@/components/layout/account-sync"
import AppLeftSidebar from "@/components/layout/app-left-sidebar"

import RoutePanel from "@/components/layout/route-panel"
import MapRender from "@/components/layout/map-render"
import MapSkeleton from "@/components/layout/map-skeleton"
import AddToListModal from "@/components/collections/add-to-list-modal"
import EditListModal from "@/components/collections/edit-list-modal"
import NewListModal from "@/components/collections/new-list-modal"
import SharePlaceModal from "@/components/places/share-place-modal"
import NotificationSync from "@/components/notifications/notification-sync"
import PlacesProvider from "@/components/places/places-provider"
import SetHomeModal from "@/components/distance/set-home-modal"
import ClearDataModal from "@/components/settings/clear-data-modal"
import DeleteAccountModal from "@/components/settings/delete-account-modal"
import { getPublishedPlaces } from "@/lib/server/places"
import { Suspense } from "react"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const places = await getPublishedPlaces()

  return (
    <PlacesProvider places={places}>
      <div className="flex h-dvh md:p-2">
        <div className="relative isolate flex min-w-0 flex-1 overflow-hidden md:rounded-2xl md:border md:border-sidebar-border">
          <AppLeftSidebar />
          <RoutePanel>{children}</RoutePanel>
          <Suspense fallback={<MapSkeleton />}>
            <MapRender />
          </Suspense>
        </div>
        <AccountSync />
        <NotificationSync />
        <Suspense>
          <AddSpotModal />
          <NewListModal />
          <EditListModal />
          <AddToListModal />
          <ClearDataModal />
          <DeleteAccountModal />
          <SetHomeModal />
          <SharePlaceModal />
        </Suspense>
      </div>
    </PlacesProvider>
  )
}
