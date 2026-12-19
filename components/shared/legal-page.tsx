import Link from "next/link"

interface LegalPageProps {
  title: string
  /** Such as "19 December 2026". Change it whenever the wording changes. */
  updatedOn: string
  /** The opening paragraph */
  intro: React.ReactNode
  children: React.ReactNode
}

/** The frame of a long, plain page to read, such as the privacy policy and terms. */
export default function LegalPage({
  title,
  updatedOn,
  intro,
  children,
}: LegalPageProps) {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-8 px-5 py-10 text-base leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
      <header className="flex flex-col gap-3">
        <Link href="/explore" className="self-start text-sm">
          Back to DropSpot
        </Link>
        <h1 className="text-2xl font-medium">{title}</h1>
        <p className="text-sm text-muted-foreground">
          Last updated: {updatedOn}
        </p>
        <p>{intro}</p>
      </header>
      {children}
    </main>
  )
}

interface LegalSectionProps {
  title: string
  children: React.ReactNode
}

/** One titled part of a LegalPage. */
export function LegalSection({ title, children }: LegalSectionProps) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-medium">{title}</h2>
      {children}
    </section>
  )
}
