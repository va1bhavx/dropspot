"use client"

import ResponsiveModal from "@/components/shared/responsive-modal"
import { useUrlModal } from "@/hooks/use-url-modal"
import HomePicker from "./home-picker"

export default function SetHomeModal() {
  const { isOpen, close } = useUrlModal("set-home")

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={close}
      title="Set your home"
      description="Places will show how far they are from it."
    >
      {/* Made fresh each time, so the pin starts at the saved home */}
      {isOpen && <HomePicker onDone={close} />}
    </ResponsiveModal>
  )
}
