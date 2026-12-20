/**
 * Pictures people can pick for their profile. `image` is saved in their login
 * account, so never rename or delete a file that's already been used.
 */
export const AVATARS = [
  { label: "Chai", image: "/avatars/chai.svg" },
  { label: "Irani chai", image: "/avatars/irani-chai.svg" },
  { label: "Biryani", image: "/avatars/biryani.svg" },
  { label: "Kebab roll", image: "/avatars/kebab-roll.svg" },
  { label: "Chilli", image: "/avatars/chilli.svg" },
  { label: "Pizza", image: "/avatars/pizza.svg" },
  { label: "Croissant", image: "/avatars/croissant.svg" },
  { label: "Biscuit", image: "/avatars/biscuit.svg" },
  { label: "Ice cream", image: "/avatars/ice-cream.svg" },
  { label: "Cake", image: "/avatars/cake.svg" },
  { label: "Mango", image: "/avatars/mango.svg" },
]

/** Whether a picture is one of ours, and not a Google photo. */
export function isOurAvatar(image: string) {
  return AVATARS.some((avatar) => avatar.image === image)
}
