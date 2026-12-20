interface PageSectionProps {
  /** Lets other parts of the page move to this section */
  id?: string
  title: string
  description: string
  children: React.ReactNode
}

/** A titled section of a page, as on Profile and Settings. */
export default function PageSection({
  id,
  title,
  description,
  children,
}: PageSectionProps) {
  return (
    <section id={id} className="flex flex-col gap-3">
      <div>
        <h2 className="text-sm font-medium">{title}</h2>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  )
}
