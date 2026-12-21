"use client"

import { Button } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Skeleton } from "@/components/ui/skeleton"
import type { usePlaceReviews } from "@/hooks/use-place-reviews"
import { openUrlModal } from "@/hooks/use-url-modal"
import { PAGE_SIZE } from "@/lib/pagination"
import type { Place } from "@/lib/places"
import { Suspense } from "react"
import AddReviewCard from "./add-review-card"
import AllReviewsModal from "./all-reviews-modal"
import ReportReviewModal from "./report-review-modal"
import ReviewCard from "./review-card"
import ReviewScore from "./review-score"
import WriteReviewModal from "./write-review-modal"

type PlaceReviewsProps = { place: Place } & ReturnType<typeof usePlaceReviews>

/** What people say about a place, as cards to swipe through. */
export default function PlaceReviews({
  place,
  data,
  reload,
}: PlaceReviewsProps) {
  return (
    <section aria-label="Reviews" className="flex flex-col gap-3">
      {data === "loading" && (
        <div role="status" aria-label="Loading reviews">
          <Skeleton className="h-40 rounded-xl" />
        </div>
      )}
      {data === "failed" && (
        <div className="flex flex-col items-start gap-2">
          <p className="text-muted-foreground">
            Couldn&apos;t load the reviews. Check your connection.
          </p>
          <Button
            variant="outline"
            className="h-10 text-sm"
            onClick={() => reload()}
          >
            Try again
          </Button>
        </div>
      )}
      {typeof data === "object" && <ReviewCarousel data={data} />}

      {/* Only an open place can open these, and they need its reviews */}
      <Suspense>
        <WriteReviewModal place={place} data={data} onChanged={reload} />
        <AllReviewsModal placeName={place.name} data={data} />
        <ReportReviewModal />
      </Suspense>
    </section>
  )
}

function ReviewCarousel({
  data,
}: {
  data: Exclude<PlaceReviewsProps["data"], string>
}) {
  const { reviews, own, score, topDishes } = data
  // Theirs is the first card, so the rest leave it out
  const others = reviews.filter((review) => !review.isMine).slice(0, PAGE_SIZE)

  return (
    <Carousel
      aria-label="Reviews"
      opts={{ align: "start", containScroll: "trimSnaps" }}
      className="flex flex-col gap-3"
    >
      <div className="flex min-h-7 items-center gap-1.5">
        <h2 className="flex-1 text-xs font-medium text-muted-foreground">
          What people say
        </h2>
        {reviews.length > 1 && (
          <Button
            variant="ghost"
            size="lg"
            onClick={() => openUrlModal("all-reviews")}
          >
            See all ({reviews.length})
          </Button>
        )}
        {others.length > 0 && (
          // Phones swipe, so the arrows are for a mouse
          <div className="hidden gap-1 md:flex">
            <CarouselPrevious className="static my-0" />
            <CarouselNext className="static my-0" />
          </div>
        )}
      </div>

      {reviews.length > 0 && (
        <ReviewScore score={score} topDishes={topDishes} />
      )}

      <CarouselContent className="-ml-2">
        <CarouselItem
          className={others.length > 0 ? "basis-[86%] pl-2" : "pl-2"}
        >
          {own ? (
            <ReviewCard review={own} />
          ) : (
            <AddReviewCard isFirst={reviews.length === 0} />
          )}
        </CarouselItem>
        {others.map((review) => (
          <CarouselItem key={review.id} className="basis-[86%] pl-2">
            <ReviewCard review={review} />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  )
}
