"use client"

import ResponsiveModal from "@/components/shared/responsive-modal"
import TabView, { type TabItem } from "@/components/shared/tab-view"
import { useUrlModal } from "@/hooks/use-url-modal"
import { ImageUploadIcon, Link01Icon } from "@hugeicons/core-free-icons"
import { useState } from "react"
import DropScreenshotForm from "./drop-screenshot-form"
import PasteLinkForm from "./paste-link-form"

type AddSpotTab = "link" | "screenshot"

export default function AddSpotModal() {
  const { isOpen, tab, setTab, close } = useUrlModal("add-spot")
  // Kept here so switching tabs or rotating a phone doesn't lose what was added
  const [link, setLink] = useState("")
  const [screenshot, setScreenshot] = useState<File | null>(null)
  const [showNotice, setShowNotice] = useState(false)

  // TODO: send the link or screenshot to the backend once it exists
  const handleSubmit = () => setShowNotice(true)

  const tabs: TabItem<AddSpotTab>[] = [
    {
      value: "link",
      label: "Paste link",
      icon: Link01Icon,
      content: (
        <PasteLinkForm
          value={link}
          onChange={setLink}
          onSubmit={handleSubmit}
        />
      ),
    },
    {
      value: "screenshot",
      label: "Drop screenshot",
      icon: ImageUploadIcon,
      content: (
        <DropScreenshotForm
          value={screenshot}
          onChange={setScreenshot}
          onSubmit={handleSubmit}
        />
      ),
    },
  ]
  const activeTab = tabs.find((item) => item.value === tab) ?? tabs[0]

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={() => {
        setShowNotice(false)
        close()
      }}
      title="Add a spot"
      description="Share a post or screenshot and we'll find the place."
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
      {showNotice && (
        <p role="status" className="mt-3 text-center text-muted-foreground">
          Finding spots isn&apos;t connected yet.
        </p>
      )}
    </ResponsiveModal>
  )
}
