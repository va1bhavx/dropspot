import UserAvatar from "@/components/shared/user-avatar"

interface ProfileHeaderProps {
  /** Leave out for someone who hasn't logged in */
  user?: { name: string; email: string; image?: string | null }
}

export default function ProfileHeader({ user }: ProfileHeaderProps) {
  return (
    <header className="flex items-center gap-3">
      <UserAvatar user={user} className="size-12" />
      <div className="min-w-0">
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
    </header>
  )
}
