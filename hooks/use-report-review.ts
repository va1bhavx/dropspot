import { openUrlModal, useUrlModal } from "@/hooks/use-url-modal"
import { replaceUrl } from "@/lib/url-state"
import { useSearchParams } from "next/navigation"

const REVIEW_PARAM = "review"

/** Opens the report window for one review. */
export function openReportReview(reviewId: number) {
  openUrlModal("report-review")
  replaceUrl((params) => params.set(REVIEW_PARAM, String(reviewId)))
}

/** The report window's state and which review it's for. Needs `<Suspense>`. */
export function useReportReview() {
  const { isOpen, close } = useUrlModal("report-review")
  return { isOpen, close, reviewId: useSearchParams().get(REVIEW_PARAM) }
}
