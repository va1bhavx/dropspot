"use client"

import FormSelect from "@/components/shared/form-select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { AdminPlaceFilters } from "@/lib/server/admin-places"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useRef, useState } from "react"

interface PlacesFiltersProps {
  filters: AdminPlaceFilters
}

const STATUS_OPTIONS = [
  { value: "all", label: "Any status" },
  { value: "draft", label: "Drafts" },
  { value: "published", label: "Published" },
  { value: "closed", label: "Closed" },
]

const CHECK_OPTIONS = [
  { value: "all", label: "Any check date" },
  { value: "never", label: "Never checked" },
  { value: "old", label: "Not checked in 6 months" },
]

/** Fewer letters match too much to be useful */
const MIN_SEARCH_LENGTH = 3
/** Waits for a pause in typing, so each letter isn't a new search */
const SEARCH_DELAY_MS = 300

/**
 * Filters the list as soon as something changes. They are kept in the URL,
 * so a filtered list can be shared or refreshed.
 */
export default function PlacesFilters({ filters }: PlacesFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const pageSize = useSearchParams().get("size")
  const [search, setSearch] = useState(filters.search)
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const applyFilters = (changes: Partial<AdminPlaceFilters>) => {
    const next = { ...filters, search, ...changes }
    const params = new URLSearchParams()
    if (next.search) params.set("q", next.search)
    if (next.status !== "all") params.set("status", next.status)
    if (next.check !== "all") params.set("check", next.check)
    // Keeps the rows per page, but goes back to page 1
    if (pageSize) params.set("size", pageSize)
    const query = params.toString()
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  const changeSearch = (value: string) => {
    setSearch(value)
    clearTimeout(searchTimer.current)
    const text = value.trim()
    // An empty box shows everything again
    if (text.length > 0 && text.length < MIN_SEARCH_LENGTH) return
    searchTimer.current = setTimeout(
      () => applyFilters({ search: text }),
      SEARCH_DELAY_MS
    )
  }

  const hasFilters =
    search !== "" || filters.status !== "all" || filters.check !== "all"

  return (
    <div
      role="search"
      aria-label="Filter places"
      className="flex flex-wrap items-center gap-2"
    >
      <Input
        type="search"
        value={search}
        onChange={(event) => changeSearch(event.target.value)}
        placeholder="Search by name or area"
        aria-label="Search by name or area, 3 letters or more"
        className="h-9 w-full text-sm sm:w-64"
      />
      <FormSelect
        aria-label="Status"
        options={STATUS_OPTIONS}
        value={filters.status}
        onValueChange={(status) =>
          applyFilters({ status: status as AdminPlaceFilters["status"] })
        }
        className="w-40"
      />
      <FormSelect
        aria-label="Last checked"
        options={CHECK_OPTIONS}
        value={filters.check}
        onValueChange={(check) =>
          applyFilters({ check: check as AdminPlaceFilters["check"] })
        }
        className="w-52"
      />
      {hasFilters && (
        <Button
          variant="ghost"
          className="h-9"
          onClick={() => {
            clearTimeout(searchTimer.current)
            setSearch("")
            applyFilters({ search: "", status: "all", check: "all" })
          }}
        >
          Clear
        </Button>
      )}
    </div>
  )
}
