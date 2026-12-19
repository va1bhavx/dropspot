/** Where the person is on the map. */
export default function YouDot() {
  return (
    <span
      role="img"
      aria-label="You are here"
      className="grid size-6 place-items-center rounded-full bg-primary/20"
    >
      <span className="size-3 rounded-full bg-primary ring-2 ring-background" />
    </span>
  )
}
