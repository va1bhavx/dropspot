/** The star on the label of a field that must be filled in. */
export default function RequiredMark() {
  return (
    <span className="-ml-1 text-destructive">
      <span aria-hidden="true">*</span>
      <span className="sr-only">(required)</span>
    </span>
  )
}
