"use client"

import PlacePanel from "@/components/places/place-panel"
import TabView from "@/components/shared/tab-view"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { setCollectionsTab, useCollections } from "@/hooks/use-collections"
import { openUrlModal } from "@/hooks/use-url-modal"
import { authClient } from "@/lib/auth-client"
import { PlusFreeIcons } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import ListDetails from "./list-details"
import ListOverview from "./list-overview"
import SavedSpotsView from "./saved-spots-view"

export default function CollectionsContent() {
  const { tab, statusFilter, lists, openedList, savedCount, places } =
    useCollections()
  const { data: session, isPending } = authClient.useSession()

  if (openedList) {
    return (
      <PlacePanel>
        <ListDetails list={openedList} places={places} />
      </PlacePanel>
    )
  }

  return (
    <PlacePanel>
      <header className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-base font-medium">Collections</h1>
          {/* Keeps its height while we wait, so the page doesn't jump */}
          <p className="min-h-4 text-xs text-muted-foreground">
            {!isPending &&
              (session
                ? "Saved to your account."
                : "Saved on this device only.")}
          </p>
        </div>
        <Button size="lg" onClick={() => openUrlModal("new-list")}>
          <HugeiconsIcon icon={PlusFreeIcons} aria-hidden="true" />
          New list
        </Button>
      </header>

      <ScrollArea className="min-h-0 flex-1 **:data-[slot=scroll-area-scrollbar]:hidden">
        <TabView
          label="Spots or lists"
          value={tab}
          onValueChange={setCollectionsTab}
          tabs={[
            {
              value: "spots",
              label: `Spots (${savedCount})`,
              content: (
                <SavedSpotsView
                  places={places}
                  statusFilter={statusFilter}
                  hasSavedSpots={savedCount > 0}
                />
              ),
            },
            {
              value: "lists",
              label: `Lists (${lists.length})`,
              content: <ListOverview lists={lists} />,
            },
          ]}
        />
      </ScrollArea>
    </PlacePanel>
  )
}
