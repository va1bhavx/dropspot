"use client"

import ResponsiveModal from "@/components/shared/responsive-modal"
import { LIST_NAME_IDEAS } from "@/data/list-name-ideas"
import { useUrlModal } from "@/hooks/use-url-modal"
import { createList } from "@/lib/saved-spots"
import ListNameForm from "./list-name-form"

export default function NewListModal() {
  const { isOpen, close } = useUrlModal("new-list")

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={close}
      title="New list"
      description="Group your spots by mood, area or plan."
    >
      <ListNameForm
        nameIdeas={LIST_NAME_IDEAS}
        submitLabel="Create list"
        onSubmit={(name) => {
          createList(name)
          close()
        }}
      />
    </ResponsiveModal>
  )
}
