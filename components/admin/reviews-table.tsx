import EmptyState from "@/components/shared/empty-state"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate } from "@/lib/format-date"
import {
  REPORT_REASON_LABELS,
  VERDICT_EMOJIS,
  VERDICT_LABELS,
} from "@/lib/review-rules"
import { getPlacePath } from "@/lib/seo"
import type { AdminReview } from "@/lib/server/admin-reviews"
import AdminTableFrame from "./admin-table-frame"
import ReviewActions from "./review-actions"

interface ReviewsTableProps {
  reviews: AdminReview[]
}

/** Every review, with who wrote it and why it was reported. */
export default function ReviewsTable({ reviews }: ReviewsTableProps) {
  if (reviews.length === 0) {
    return (
      <EmptyState
        title="No reviews yet"
        description="When someone reviews a place, it shows up here."
      />
    )
  }

  return (
    <AdminTableFrame>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Place</TableHead>
            <TableHead>Review</TableHead>
            <TableHead>Written by</TableHead>
            <TableHead className="sr-only">Hide or keep</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reviews.map((review) => (
            <TableRow key={review.id}>
              <TableCell className="align-top">
                <a
                  href={getPlacePath(review.placeId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium hover:underline"
                >
                  {review.placeName}
                </a>
                <p className="text-xs text-muted-foreground">
                  {formatDate(review.createdAt)}
                </p>
              </TableCell>
              <TableCell className="max-w-md min-w-56 align-top whitespace-normal">
                <div className="flex flex-col gap-1">
                  <p>
                    <span aria-hidden="true">
                      {VERDICT_EMOJIS[review.verdict]}
                    </span>{" "}
                    {VERDICT_LABELS[review.verdict]}
                    {review.dishes.length > 0 &&
                      ` · ${review.dishes.join(", ")}`}
                  </p>
                  {review.ownPick && (
                    <p className="wrap-anywhere">
                      Their own favourite: {review.ownPick}
                    </p>
                  )}
                  {review.tip && <p className="wrap-anywhere">{review.tip}</p>}
                  <div className="flex flex-wrap gap-1">
                    {review.isHidden && (
                      <Badge variant="secondary">Hidden</Badge>
                    )}
                    {review.reasons?.map((reason) => (
                      <Badge key={reason} variant="destructive">
                        {REPORT_REASON_LABELS[reason]}
                      </Badge>
                    ))}
                    {review.reportCount && review.reportCount > 1 && (
                      <Badge variant="outline">
                        {review.reportCount} reports
                      </Badge>
                    )}
                  </div>
                </div>
              </TableCell>
              <TableCell className="align-top text-muted-foreground">
                {review.authorName && <p>{review.authorName}</p>}
                <p className="text-xs">{review.authorEmail}</p>
              </TableCell>
              <TableCell className="align-top">
                <ReviewActions
                  reviewId={review.id}
                  isHidden={review.isHidden}
                  isReported={review.reasons !== null}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </AdminTableFrame>
  )
}
