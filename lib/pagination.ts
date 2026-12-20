/** How many rows a table shows, and how many a list adds while scrolling. */
export const PAGE_SIZE = 10
export const PAGE_SIZE_CHOICES = [10, 25, 50, 100]

export interface PageRequest {
  page: number
  pageSize: number
}

type SearchParams = Record<string, string | string[] | undefined>

/** The page and size asked for in the URL. Anything invalid becomes the default. */
export function readPageRequest({ page, size }: SearchParams): PageRequest {
  const pageNumber = Number(page)
  return {
    page: Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1,
    pageSize:
      PAGE_SIZE_CHOICES.find((choice) => choice === Number(size)) ?? PAGE_SIZE,
  }
}

export function getPageCount(total: number, pageSize: number) {
  return Math.max(1, Math.ceil(total / pageSize))
}

/**
 * Which rows to read. A page past the end becomes the last page, because
 * rows can be removed while someone is on it.
 */
export function getPageRange({ page, pageSize }: PageRequest, total: number) {
  const shownPage = Math.min(page, getPageCount(total, pageSize))
  return { page: shownPage, offset: (shownPage - 1) * pageSize }
}

/** The page buttons to show, such as 1 … 4 5 6 … 12. */
export function getPageButtons(
  page: number,
  pageCount: number
): (number | "gap")[] {
  const shown = [1, page - 1, page, page + 1, pageCount].filter(
    (number, index, all) =>
      number >= 1 && number <= pageCount && all.indexOf(number) === index
  )
  return shown.flatMap((number, index) =>
    index > 0 && number - shown[index - 1] > 1 ? ["gap", number] : [number]
  )
}
