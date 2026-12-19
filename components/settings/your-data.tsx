"use client"

import PageSection from "@/components/shared/page-section"
import { Button, buttonVariants } from "@/components/ui/button"
import { openUrlModal } from "@/hooks/use-url-modal"
import { getLocalData } from "@/lib/local-data"
import { Download04Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

interface YourDataProps {
  isLoggedIn: boolean
  hasData: boolean
}

// A guest's data is only in this browser, so the file is made here
function downloadGuestData() {
  const data = { downloadedAt: new Date().toISOString(), ...getLocalData() }
  const file = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  })
  const link = document.createElement("a")
  link.href = URL.createObjectURL(file)
  link.download = "dropspot-data.json"
  link.click()
  URL.revokeObjectURL(link.href)
}

/** Downloading and clearing what someone saved. */
export default function YourData({ isLoggedIn, hasData }: YourDataProps) {
  const source = isLoggedIn ? "your account" : "this device"
  const downloadClass = buttonVariants({
    variant: "outline",
    className: "h-10 text-sm",
  })
  const downloadContent = (
    <>
      <HugeiconsIcon icon={Download04Icon} aria-hidden="true" />
      Download my data
    </>
  )

  return (
    <PageSection
      title="Your data"
      description={`See everything we keep in ${source}, or remove your spots, lists, favourite vibes and home.`}
    >
      {isLoggedIn ? (
        <a href="/api/account/export" download className={downloadClass}>
          {downloadContent}
        </a>
      ) : (
        <button
          type="button"
          onClick={downloadGuestData}
          className={downloadClass}
        >
          {downloadContent}
        </button>
      )}
      <Button
        variant="destructive"
        className="h-10 text-sm"
        disabled={!hasData}
        onClick={() => openUrlModal("clear-data")}
      >
        Clear my data
      </Button>
    </PageSection>
  )
}
