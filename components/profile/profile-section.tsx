interface ProfileSectionProps {
  title: string
  description: string
  children: React.ReactNode
}

export default function ProfileSection({
  title,
  description,
  children,
}: ProfileSectionProps) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-sm font-medium">{title}</h2>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  )
}
