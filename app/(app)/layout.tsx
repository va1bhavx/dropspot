import AddSpotModal from "@/components/add-spot/add-spot-modal"
import AppLeftSidebar from "@/components/layout/app-left-sidebar"

import RoutePanel from "@/components/layout/route-panel"
import MapRender from "@/components/layout/map-render"
import { Suspense } from "react"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh md:p-2">
      <div className="relative isolate flex min-w-0 flex-1 overflow-hidden md:rounded-2xl md:border md:border-sidebar-border">
        <AppLeftSidebar />
        <RoutePanel>{children}</RoutePanel>
        <Suspense fallback={<div className="flex-1 bg-muted" />}>
          <MapRender />
        </Suspense>
      </div>
      <Suspense>
        <AddSpotModal />
      </Suspense>
    </div>
  )
}
