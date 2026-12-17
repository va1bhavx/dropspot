import BrandLogo from "./brand-logo"

interface FullPageMessageProps {
  title: string
  description: string
  /** The buttons or links that help the user move on. */
  children: React.ReactNode
}

/** Fills the screen when there is no page to show. */
export default function FullPageMessage({
  title,
  description,
  children,
}: FullPageMessageProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
      <BrandLogo className="size-16 rounded-2xl" />
      <div className="flex max-w-sm flex-col gap-2">
        <h1 className="font-heading text-2xl">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">{children}</div>
    </main>
  )
}
