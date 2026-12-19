"use client"

import ResponsiveModal from "@/components/shared/responsive-modal"
import TabView, { type TabItem } from "@/components/shared/tab-view"
import { openPlace } from "@/hooks/use-selected-place"
import { useUrlModal } from "@/hooks/use-url-modal"
import { ImageUploadIcon, MapsLocation01Icon } from "@hugeicons/core-free-icons"
import { useState } from "react"
import { toast } from "sonner"
import DropScreenshotForm from "./drop-screenshot-form"
import FindOnMapForm from "./find-on-map-form"

type AddSpotTab = "map" | "screenshot"

export default function AddSpotModal() {
  const { isOpen, tab, setTab, close } = useUrlModal("add-spot")
  // Kept here so switching tabs or rotating a phone doesn't lose it
  const [screenshot, setScreenshot] = useState<File | null>(null)
  const [showNotice, setShowNotice] = useState(false)

  const handleClose = () => {
    setShowNotice(false)
    close()
  }

  const handleSaved = ({
    id,
    name,
    isSuggested,
  }: {
    id: string
    name: string
    isSuggested?: boolean
  }) => {
    handleClose()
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
      content: (
        <>
          <DropScreenshotForm
            value={screenshot}
            onChange={setScreenshot}
            // TODO: read the place from the screenshot once AI is set up (docs/add-spot-plan.md)
            onSubmit={() => setShowNotice(true)}
          />
          {showNotice && (
            <p
              role="status"
              className="mt-3 text-center text-sm text-muted-foreground"
            >
              Reading screenshots isn&apos;t connected yet. Use Find on map for
              now.
            </p>
          )}
        </>
      ),
    },
  ]
  const activeTab = tabs.find((item) => item.value === tab) ?? tabs[0]

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={handleClose}
      title="Add a spot"
      description="Saw a place in a Reel? Pin it, so it's on your map."
    >
      <TabView
        label="How to add a spot"
        tabs={tabs}
        value={activeTab.value}
        onValueChange={(value) => {
          setShowNotice(false)
          setTab(value)
        }}
      />
    </ResponsiveModal>
  )
}
