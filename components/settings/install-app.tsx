"use client"

import PageSection from "@/components/shared/page-section"
import { Button } from "@/components/ui/button"
import { useMediaQuery } from "@/hooks/use-media-query"
import {
  canPromptInstall,
  promptInstall,
  subscribeToInstallPrompt,
} from "@/lib/install-prompt"
import { isAppleMobile } from "@/lib/notifications"
import { useSyncExternalStore } from "react"

/**
 * Installs DropSpot like an app, or says how where the browser gives us no
 * button for it. Hidden once it's installed.
 */
export default function InstallApp() {
  const isInstalled = useMediaQuery("(display-mode: standalone)")
  const canPrompt = useSyncExternalStore(
    subscribeToInstallPrompt,
    canPromptInstall,
    () => false
  )
  if (isInstalled !== false) return null

  return (
    <PageSection
      title="Install DropSpot"
      description="Open it from your Home Screen, like any other app."
    >
      {canPrompt ? (
        <Button className="h-10 text-sm" onClick={promptInstall}>
          Install the app
        </Button>
      ) : (
        <ol className="list-inside list-decimal text-sm text-muted-foreground">
          {isAppleMobile() ? (
            <>
              <li>Tap Share in your browser.</li>
              <li>Choose &quot;Add to Home Screen&quot;, then Add.</li>
            </>
          ) : (
            <>
              <li>Open your browser&apos;s menu.</li>
              <li>
                Choose &quot;Install app&quot; or &quot;Add to Home
                screen&quot;.
              </li>
            </>
          )}
        </ol>
      )}
    </PageSection>
  )
}
