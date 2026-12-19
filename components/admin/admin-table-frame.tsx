interface AdminTableFrameProps {
  children: React.ReactNode
}

/** The card around every admin table, so they all look the same. */
export default function AdminTableFrame({ children }: AdminTableFrameProps) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card [&_td]:px-4 [&_td]:py-3 [&_td]:text-sm [&_th]:h-10 [&_th]:px-4 [&_th]:font-medium [&_th]:text-muted-foreground [&_thead_tr]:bg-muted/50 [&_thead_tr]:hover:bg-muted/50">
      {children}
    </div>
  )
}
