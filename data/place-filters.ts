export const VIBE_FILTERS = [
  { value: "all", label: "All" },
  { value: "work-friendly", label: "Work Friendly" },
  { value: "late-night", label: "Late Night" },
  { value: "aesthetic", label: "Aesthetic" },
  { value: "budget-eats", label: "Budget Eats" },
  { value: "date-spot", label: "Date Spot" },
  { value: "street-food", label: "Street Food" },
  { value: "desserts", label: "Desserts" },
  { value: "heritage", label: "Heritage" },
] as const

export type VibeFilter = (typeof VIBE_FILTERS)[number]["value"]

export const VIBES = VIBE_FILTERS.filter((filter) => filter.value !== "all")

export const MAX_FAVOURITE_VIBES = 3
