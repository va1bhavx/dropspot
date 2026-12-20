import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { AVATARS } from "@/data/avatars"

// The toggle needs a value that isn't empty
const INITIALS = "initials"

interface AvatarPickerProps {
  labelledBy: string
  /** Empty means no picture, so their initials are shown */
  value: string
  onChange: (image: string) => void
  initials: string
  /** Their Google photo, if that's what they have now */
  photo: string | null
}

export default function AvatarPicker({
  labelledBy,
  value,
  onChange,
  initials,
  photo,
}: AvatarPickerProps) {
  const choices = [
    ...(photo ? [{ label: "Your photo", image: photo }] : []),
    { label: "Your initials", image: INITIALS },
    ...AVATARS,
  ]

  return (
    <ToggleGroup
      aria-labelledby={labelledBy}
      value={[value || INITIALS]}
      // Tapping the chosen one again gives nothing, so keep it
      onValueChange={([image]) => {
        if (image) onChange(image === INITIALS ? "" : image)
      }}
      className="w-full flex-wrap gap-2"
    >
      {choices.map(({ label, image }) => (
        <ToggleGroupItem
          key={label}
          value={image}
          aria-label={label}
          title={label}
          className="size-12 rounded-full p-0 aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-offset-2 aria-pressed:ring-offset-background"
        >
          <Avatar className="size-12">
            {image !== INITIALS && (
              <AvatarImage src={image} alt="" referrerPolicy="no-referrer" />
            )}
            <AvatarFallback>{image === INITIALS && initials}</AvatarFallback>
          </Avatar>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
