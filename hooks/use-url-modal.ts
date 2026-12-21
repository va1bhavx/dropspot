import { closeUrl, pushUrl, replaceUrl } from "@/lib/url-state"
import { useSearchParams } from "next/navigation"
import { useState } from "react"

/** Add an id here for every modal or sheet that should survive a refresh. */
export type ModalId =
  | "add-spot"
  | "new-list"
  | "edit-list"
  | "add-to-list"
  | "clear-data"
  | "close-place"
  | "set-home"
  | "decline-suggestion"
  | "delete-account"
  | "new-feedback"
  | "share-place"
  | "edit-profile"
  | "write-review"
  | "all-reviews"
  | "report-review"

const MODAL_PARAM = "modal"
const TAB_PARAM = "tab"

/** Opens a modal. The browser's Back button closes it. */
export function openUrlModal(id: ModalId) {
  pushUrl((params) => {
    params.set(MODAL_PARAM, id)
    params.delete(TAB_PARAM)
  })
}

function closeUrlModal() {
  closeUrl((params) => {
    params.delete(MODAL_PARAM)
    params.delete(TAB_PARAM)
  })
}

function setUrlModalTab(tab: string) {
  replaceUrl((params) => params.set(TAB_PARAM, tab))
}

/** Reads a modal's state from the URL. Render the caller inside `<Suspense>`. */
export function useUrlModal(id: ModalId) {
  const searchParams = useSearchParams()
  const isOpen = searchParams.get(MODAL_PARAM) === id
  const urlTab = searchParams.get(TAB_PARAM)

  // Keep showing the last tab while the closing animation plays
  const [tab, setTab] = useState(urlTab)
  if (isOpen && tab !== urlTab) setTab(urlTab)

  return {
    isOpen,
    tab,
    setTab: setUrlModalTab,
    close: closeUrlModal,
  }
}
