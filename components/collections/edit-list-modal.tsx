"use client"

import ResponsiveModal from "@/components/shared/responsive-modal"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useCollections } from "@/hooks/use-collections"
import { useUrlModal } from "@/hooks/use-url-modal"
import { deleteList, renameList } from "@/lib/saved-spots"
import { useState } from "react"
import ListNameForm from "./list-name-form"

export default function EditListModal() {
  const { isOpen, close } = useUrlModal("edit-list")
  const { openedList } = useCollections()
  const [isConfirming, setIsConfirming] = useState(false)

  const handleClose = () => {
    setIsConfirming(false)
    close()
  }

  return (
    <ResponsiveModal
      open={isOpen && openedList !== null}
      onClose={handleClose}
      title="Edit list"
    >
      {openedList && (
        <div className="flex flex-col gap-4">
          <ListNameForm
            key={openedList.id}
            initialName={openedList.name}
            submitLabel="Save name"
            onSubmit={(name) => {
              renameList(openedList.id, name)
              handleClose()
            }}
          />
          <Separator />
          {isConfirming ? (
            <div role="alert" className="flex flex-col gap-3">
              <p className="text-sm">
                Delete this list? Your spots stay saved.
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="h-10 flex-1 text-sm"
                  onClick={() => setIsConfirming(false)}
                >
                  Keep list
                </Button>
                <Button
                  variant="destructive"
                  className="h-10 flex-1 text-sm"
                  onClick={() => {
                    handleClose()
                    deleteList(openedList.id)
                  }}
                >
                  Delete list
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="destructive"
              className="h-10 text-sm"
              onClick={() => setIsConfirming(true)}
            >
              Delete list
            </Button>
          )}
        </div>
      )}
    </ResponsiveModal>
  )
}
