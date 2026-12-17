import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"

interface EmptyStateProps {
  title: string
  description: string
  /** Usually a button that helps the user move on. */
  children?: React.ReactNode
}

/** A message for when there is nothing to show. */
export default function EmptyState({
  title,
  description,
  children,
}: EmptyStateProps) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {children && <EmptyContent>{children}</EmptyContent>}
    </Empty>
  )
}
