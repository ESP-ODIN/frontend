// Onglet Reviews de la fiche agent : note moyenne, mon avis et les avis publiés.

"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { MessageSquareText, Trash2 } from "lucide-react"

import { MAX_REVIEW_LENGTH, summarizeReviews } from "@/lib/agents/reviews"
import {
  deleteReview,
  getAgentReviews,
  saveReview,
  type AgentReview,
} from "@/lib/api/catalog/reviews"
import { API_GAPS } from "@/lib/api/gaps"
import { formatTimeAgo } from "@/lib/format/time-ago"
import { agentHref, loginHref, userHref } from "@/lib/navigation/routes"

import { UserAvatar } from "@/components/shared/social/user-avatar"
import { DevMark } from "@/components/dev/dev-mark"
import { StarRating } from "@/components/pages/agent-detail/star-rating"
import { Button } from "@/components/ui/button"

type Viewer = { id: string; label: string }

type AgentReviewsProps = {
  agentId: string
  viewer: Viewer | null
  requestedRating?: { rating: number; at: number } | null
}

export function AgentReviews({
  agentId,
  viewer,
  requestedRating,
}: AgentReviewsProps) {
  const [reviews, setReviews] = useState<AgentReview[] | null>(null)

  useEffect(() => {
    getAgentReviews(agentId).then(setReviews)
  }, [agentId])

  if (!reviews) return null

  const summary = summarizeReviews(reviews)
  const mine = viewer
    ? reviews.find((review) => review.authorId === viewer.id)
    : undefined
  const others = reviews.filter((review) => review !== mine)

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-6 rounded-2xl border border-muted/30 p-5 sm:grid-cols-[auto_1fr] sm:gap-10">
        <div className="flex flex-col items-center justify-center gap-1 sm:items-start">
          <p className="flex items-center gap-2 font-heading text-4xl font-bold text-foreground">
            {summary.count ? summary.average.toFixed(1) : "—"}
            <DevMark kind="mock" note={API_GAPS.catalog.reviews} />
          </p>
          <StarRating value={summary.average} />
          <p className="text-sm text-muted-foreground">
            {summary.count} review{summary.count === 1 ? "" : "s"}
          </p>
        </div>
        <ul className="flex flex-col justify-center gap-1.5">
          {summary.distribution.map(({ rating, count }) => (
            <li key={rating} className="flex items-center gap-3 text-sm">
              <span className="w-3 font-mono text-muted-foreground">
                {rating}
              </span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted/15">
                <span
                  className="block h-full rounded-full bg-amber-400 transition-[width] duration-500"
                  style={{
                    width: summary.count
                      ? `${(count / summary.count) * 100}%`
                      : 0,
                  }}
                />
              </span>
              <span className="w-6 text-right font-mono text-xs text-muted-foreground">
                {count}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {viewer ? (
        <ReviewForm
          key={`${mine?.id ?? "new"}-${requestedRating?.at ?? 0}`}
          requestedRating={requestedRating?.rating}
          agentId={agentId}
          viewer={viewer}
          existing={mine}
          onSaved={(review) =>
            setReviews((current) => [
              review,
              ...(current ?? []).filter((item) => item.authorId !== viewer.id),
            ])
          }
          onDeleted={() =>
            setReviews((current) =>
              (current ?? []).filter((item) => item.authorId !== viewer.id)
            )
          }
        />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-muted/50 p-5">
          <p className="text-sm text-muted-foreground">
            Sign in to rate this agent and share your experience.
          </p>
          <Button
            variant="outline"
            render={<Link href={loginHref(agentHref(agentId))} />}
          >
            Sign in
          </Button>
        </div>
      )}

      {others.length > 0 ? (
        <ul className="flex flex-col divide-y divide-muted/20">
          {others.map((review) => (
            <ReviewItem key={review.id} review={review} />
          ))}
        </ul>
      ) : (
        !mine && (
          <div className="flex flex-col items-center gap-2 py-6 text-center">
            <MessageSquareText className="size-6 text-muted-foreground" />
            <p className="text-muted-foreground">
              No review yet. Be the first to rate this agent.
            </p>
          </div>
        )
      )}
    </div>
  )
}

function ReviewItem({ review }: { review: AgentReview }) {
  return (
    <li className="flex gap-3 py-4">
      <Link href={userHref(review.authorId)}>
        <UserAvatar seed={review.authorId} label={review.authorLabel} />
      </Link>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="flex flex-wrap items-center gap-x-2 text-sm">
          <Link
            href={userHref(review.authorId)}
            className="font-semibold text-foreground hover:underline"
          >
            {review.authorLabel}
          </Link>
          <StarRating value={review.rating} />
          <span className="text-xs text-muted-foreground">
            {formatTimeAgo(review.createdAt)}
          </span>
        </p>
        {review.text && (
          <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/80">
            {review.text}
          </p>
        )}
      </div>
    </li>
  )
}

function ReviewForm({
  agentId,
  viewer,
  existing,
  requestedRating,
  onSaved,
  onDeleted,
}: {
  agentId: string
  viewer: Viewer
  existing?: AgentReview
  requestedRating?: number
  onSaved: (review: AgentReview) => void
  onDeleted: () => void
}) {
  const [rating, setRating] = useState(requestedRating ?? existing?.rating ?? 0)
  const [text, setText] = useState(existing?.text ?? "")
  const [editing, setEditing] = useState(
    !existing || requestedRating !== undefined
  )
  const [saving, setSaving] = useState(false)

  async function submit() {
    if (!rating) return
    setSaving(true)
    const review = await saveReview(agentId, viewer, { rating, text })
    setSaving(false)
    setEditing(false)
    onSaved(review)
  }

  async function remove() {
    await deleteReview(agentId, viewer.id)
    onDeleted()
  }

  if (existing && !editing) {
    return (
      <div className="rounded-2xl border border-primary/25 bg-primary/5 px-4">
        <ul>
          <ReviewItem review={existing} />
        </ul>
        <div className="flex justify-end gap-2 pb-3">
          <Button variant="ghost" size="sm" onClick={remove}>
            <Trash2 /> Delete
          </Button>
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            Edit my review
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-muted/30 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-foreground">
          {existing ? "Edit your review" : "Rate this agent"}
        </p>
        <StarRating value={rating} onChange={setRating} size="lg" />
      </div>
      <textarea
        value={text}
        onChange={(event) =>
          setText(event.target.value.slice(0, MAX_REVIEW_LENGTH))
        }
        rows={3}
        autoFocus={requestedRating !== undefined}
        placeholder="What worked well? What could be better?"
        aria-label="Your review"
        className="w-full resize-none rounded-xl border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] text-muted-foreground">
          {text.length} / {MAX_REVIEW_LENGTH}
        </span>
        <div className="flex gap-2">
          {existing && (
            <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          )}
          <Button size="sm" onClick={submit} disabled={!rating || saving}>
            {existing ? "Update review" : "Publish review"}
          </Button>
        </div>
      </div>
    </div>
  )
}
