"use client"

import FormSelect from "@/components/shared/form-select"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination"
import {
  getPageButtons,
  getPageCount,
  PAGE_SIZE,
  PAGE_SIZE_CHOICES,
} from "@/lib/pagination"
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

interface TablePaginationProps {
  /** The page being shown, starting at 1 */
  page: number
  pageSize: number
  /** How many rows there are on all pages */
  total: number
}

const SIZE_OPTIONS = PAGE_SIZE_CHOICES.map((size) => ({
  value: String(size),
  label: String(size),
}))

/**
 * Goes under every admin table: which rows are shown, how many to show, and
 * the page buttons. Page and size are kept in the URL, next to any filters.
 */
export default function TablePagination({
  page,
  pageSize,
  total,
}: TablePaginationProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  if (total === 0) return null

  const pageCount = getPageCount(total, pageSize)
  const firstRow = (page - 1) * pageSize + 1
  const lastRow = Math.min(page * pageSize, total)

  const getHref = (newPage: number, newSize = pageSize) => {
    const params = new URLSearchParams(searchParams)
    params.delete("page")
    params.delete("size")
    if (newPage > 1) params.set("page", String(newPage))
    if (newSize !== PAGE_SIZE) params.set("size", String(newSize))
    const query = params.toString()
    return query ? `${pathname}?${query}` : pathname
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-muted-foreground">
      <p aria-live="polite">
        Showing {firstRow}–{lastRow} of {total}
      </p>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-2">
          <span aria-hidden="true">Rows per page</span>
          <FormSelect
            aria-label="Rows per page"
            options={SIZE_OPTIONS}
            value={String(pageSize)}
            // Back to page 1, because the pages now hold different rows
            onValueChange={(size) => router.push(getHref(1, Number(size)))}
            className="w-18"
          />
        </div>

        <Pagination aria-label="Pages" className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              <StepButton
                label="Previous page"
                icon={ArrowLeft01Icon}
                href={page > 1 ? getHref(page - 1) : null}
              />
            </PaginationItem>
            {getPageButtons(page, pageCount).map((item, index) => (
              <PaginationItem key={item === "gap" ? `gap-${index}` : item}>
                {item === "gap" ? (
                  <PaginationEllipsis />
                ) : (
                  <Link
                    href={getHref(item)}
                    aria-label={`Page ${item}`}
                    aria-current={item === page ? "page" : undefined}
                    className={buttonVariants({
                      variant: item === page ? "outline" : "ghost",
                      size: "icon-lg",
                    })}
                  >
                    {item}
                  </Link>
                )}
              </PaginationItem>
            ))}
            <PaginationItem>
              <StepButton
                label="Next page"
                icon={ArrowRight01Icon}
                href={page < pageCount ? getHref(page + 1) : null}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  )
}

interface StepButtonProps {
  label: string
  icon: IconSvgElement
  /** Null when there is no such page */
  href: string | null
}

function StepButton({ label, icon, href }: StepButtonProps) {
  const content = <HugeiconsIcon icon={icon} aria-hidden="true" />
  // A link can't be disabled, so the ends use a button
  return href ? (
    <Link
      href={href}
      aria-label={label}
      className={buttonVariants({ variant: "ghost", size: "icon-lg" })}
    >
      {content}
    </Link>
  ) : (
    <Button variant="ghost" size="icon-lg" aria-label={label} disabled>
      {content}
    </Button>
  )
}
