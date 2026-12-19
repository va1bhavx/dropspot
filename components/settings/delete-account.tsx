"use client"

import PageSection from "@/components/shared/page-section"
import { Button } from "@/components/ui/button"
import { openUrlModal } from "@/hooks/use-url-modal"

export default function DeleteAccount() {
  return (
    <PageSection
      title="Delete my account"
      description="Deletes your login and everything saved in it, for good. Places you suggested that are already on DropSpot stay."
    >
      <Button
        variant="destructive"
        className="h-10 text-sm"
        onClick={() => openUrlModal("delete-account")}
      >
        Delete my account
      </Button>
    </PageSection>
  )
}
