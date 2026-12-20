"use client"

import UserAvatar from "@/components/shared/user-avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import { openUrlModal } from "@/hooks/use-url-modal"
import { Settings02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"

interface ProfileHeaderProps {
  /** Leave out for someone who hasn't logged in */
  user?: { name: string; email: string; image?: string | null }
}

export default function ProfileHeader({ user }: ProfileHeaderProps) {
  return (
    <header className="flex items-center gap-3">
      <UserAvatar user={user} className="size-12" />
      <div className="min-w-0 flex-1">
        {/* People who log in with an email code have no name yet */}
        <h1 className="truncate text-base font-medium">
          {user ? user.name || user.email : "Guest"}
        </h1>
        {user?.name && (
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        )}
        {!user && (
          <p className="text-xs text-muted-foreground">
            Your map is saved on this device only.
          </p>
        )}
      </div>
      {user && (
        <Button
          variant="outline"
          className="h-8"
          aria-label="Edit your name and picture"
          onClick={() => openUrlModal("edit-profile")}
        >
          Edit
        </Button>
      )}
      <Link
        href="/settings"
        aria-label="Settings"
        title="Settings"
        className={buttonVariants({ variant: "outline", size: "icon-lg" })}
      >
        <HugeiconsIcon icon={Settings02Icon} aria-hidden="true" />
      </Link>
    </header>
  )
}
