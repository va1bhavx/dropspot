import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface UserAvatarProps {
  /** Leave out for someone who hasn't logged in */
  user?: { name: string; email: string; image?: string | null }
  className?: string
}

/** "Asha Rao" gives AR. Without a name, it uses the start of the email. */
export function getInitials({ name, email }: { name: string; email: string }) {
  const words = name.trim().split(/\s+/)
  const initials = words.length > 1 ? words[0][0] + words.at(-1)![0] : words[0]
  return (initials || email).slice(0, 2).toUpperCase()
}

/** Someone's photo, their initials if they have none, or GU for a guest. */
export default function UserAvatar({ user, className }: UserAvatarProps) {
  return (
    <Avatar className={className}>
      {user?.image && (
        <AvatarImage src={user.image} alt="" referrerPolicy="no-referrer" />
      )}
      <AvatarFallback>{user ? getInitials(user) : "GU"}</AvatarFallback>
    </Avatar>
  )
}
