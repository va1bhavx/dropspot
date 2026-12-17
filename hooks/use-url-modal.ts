import { useSearchParams } from "next/navigation"
import { useState } from "react"

/** Add an id here for every modal or sheet that should survive a refresh. */
export type ModalId = "add-spot"

const MODAL_PARAM = "modal"
const TAB_PARAM = "tab"

function urlWith(update: (params: URLSearchParams) => void) {
  const params = new URLSearchParams(window.location.search)
  update(params)
  const query = params.toString()
  return `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`
}

/** Opens a modal as a new history entry, so the browser's Back button closes it. */
export function openUrlModal(id: ModalId) {
  const url = urlWith((params) => {
    params.set(MODAL_PARAM, id)
    params.delete(TAB_PARAM)
  })
  window.history.pushState({ openedModal: true }, "", url)
}

function closeUrlModal() {
  const openedHere = window.history.state?.openedModal === true
  const url = urlWith((params) => {
    params.delete(MODAL_PARAM)
    params.delete(TAB_PARAM)
  })

  window.history.replaceState(null, "", url)
  // Drop the entry openUrlModal added. A modal opened from a shared link has none.
  if (openedHere) window.history.back()
}

function setUrlModalTab(tab: string) {
  const url = urlWith((params) => params.set(TAB_PARAM, tab))
  // Pass only our own flag: Next.js ignores updates that carry its internal state
  const openedModal = window.history.state?.openedModal === true
  window.history.replaceState({ openedModal }, "", url)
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
