interface PageSectionProps {
  title: string
  description: string
  children: React.ReactNode
}

/** A titled section of a page, as on Profile and Settings. */
export default function PageSection({
  title,
  description,
  children,
}: PageSectionProps) {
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
