"use client"

import EmptyState from "@/components/shared/empty-state"
import ResponsiveModal from "@/components/shared/responsive-modal"
import TabView, { type TabItem } from "@/components/shared/tab-view"
import { Button } from "@/components/ui/button"
import { openPlace } from "@/hooks/use-selected-place"
import { useUrlModal } from "@/hooks/use-url-modal"
import { ImageUploadIcon, MapsLocation01Icon } from "@hugeicons/core-free-icons"
import { toast } from "sonner"
import FindOnMapForm from "./find-on-map-form"

type AddSpotTab = "map" | "screenshot"

export default function AddSpotModal() {
  const { isOpen, tab, setTab, close } = useUrlModal("add-spot")

  const handleSaved = ({
    id,
    name,
    isSuggested,
  }: {
    id: string
    name: string
    isSuggested?: boolean
  }) => {
    close()
    toast(`${name} is on your map`, {
      description: isSuggested
        ? "And suggested to DropSpot. We'll email you if it's added."
        : undefined,
      action: { label: "View", onClick: () => openPlace(id) },
    })
  }

  const tabs: TabItem<AddSpotTab>[] = [
    {
      value: "map",
      label: "Find on map",
      icon: MapsLocation01Icon,
      content: <FindOnMapForm onSaved={handleSaved} />,
    },
    {
      value: "screenshot",
      label: "Screenshot",
      icon: ImageUploadIcon,
      // TODO: show DropScreenshotForm once AI can read screenshots (docs/add-spot-plan.md)
      content: (
        <EmptyState
          title="Coming soon"
          description="Soon you'll drop a screenshot of a Reel, and we'll find the spot for you. Until then, find it on the map."
        >
          <Button className="h-10 px-4 text-sm" onClick={() => setTab("map")}>
            Find on map
          </Button>
        </EmptyState>
      ),
    },
  ]
  const activeTab = tabs.find((item) => item.value === tab) ?? tabs[0]

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={close}
      title="Add a spot"
      description="Saw a place in a Reel? Pin it, so it's on your map."
    >
      <TabView
        label="How to add a spot"
        tabs={tabs}
        value={activeTab.value}
        onValueChange={setTab}
      />
    </ResponsiveModal>
  )
}
