"use client"

import InfiniteList from "@/components/shared/infinite-list"
import ResponsiveModal from "@/components/shared/responsive-modal"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { useSavedSpots } from "@/hooks/use-saved-spots"
import { useSelectedPlace } from "@/hooks/use-selected-place"
import { useUrlModal } from "@/hooks/use-url-modal"
import { createList, setSpotInList } from "@/lib/saved-spots"
import ListNameForm from "./list-name-form"

export default function AddToListModal() {
  const { isOpen, close } = useUrlModal("add-to-list")
  const { lists } = useSavedSpots()
  const place = useSelectedPlace()

  return (
    <ResponsiveModal
      open={isOpen && place !== null}
      onClose={close}
      title="Add to list"
      description={place ? `Choose lists for ${place.name}.` : undefined}
    >
      {place && (
        <div className="flex flex-col gap-4">
          {lists.length > 0 && (
            <>
              <InfiniteList items={lists}>
                {(shownLists) => (
                  <ul className="flex flex-col">
                    {shownLists.map((list) => (
                      <li key={list.id}>
                        <Label className="min-h-11 cursor-pointer gap-3 rounded-md px-2 text-sm hover:bg-muted">
                          <Checkbox
                            checked={list.placeIds.includes(place.id)}
                            onCheckedChange={(isChecked) =>
                              setSpotInList(list.id, place.id, isChecked)
                            }
                          />
                          <span className="min-w-0 truncate">{list.name}</span>
                        </Label>
                      </li>
                    ))}
                  </ul>
                )}
              </InfiniteList>
              <Separator />
            </>
          )}
          <ListNameForm
            submitLabel="Create list and add"
            onSubmit={(name) => setSpotInList(createList(name), place.id, true)}
          />
        </div>
      )}
    </ResponsiveModal>
  )
}
