// Étoiles d'une note, en lecture seule ou cliquables.

"use client"

import { useState } from "react"
import { Star } from "lucide-react"

import { MAX_RATING } from "@/lib/agents/reviews"
import { cn } from "@/lib/utils"

type StarRatingProps = {
  value: number
  onChange?: (value: number) => void
  size?: "sm" | "lg"
}

export function StarRating({ value, onChange, size = "sm" }: StarRatingProps) {
  const [hovered, setHovered] = useState<number | null>(null)
  const shown = hovered ?? value
  const iconSize = size === "lg" ? "size-6" : "size-3.5"

  if (!onChange) {
    return (
      <span
        className="inline-flex"
        aria-label={`${value.toFixed(1)} out of ${MAX_RATING}`}
      >
        {Array.from({ length: MAX_RATING }, (_, i) => (
          <Star
            key={i}
            aria-hidden
            className={cn(
              iconSize,
              i < Math.round(value)
                ? "fill-amber-400 text-amber-400"
                : "text-muted-foreground/30"
            )}
          />
        ))}
      </span>
    )
  }

  return (
    <span
      role="radiogroup"
      aria-label="Rating"
      className="inline-flex"
      onMouseLeave={() => setHovered(null)}
    >
      {Array.from({ length: MAX_RATING }, (_, i) => {
        const rating = i + 1
        return (
          <button
            key={rating}
            type="button"
            role="radio"
            aria-checked={value === rating}
            aria-label={`${rating} star${rating === 1 ? "" : "s"}`}
            onMouseEnter={() => setHovered(rating)}
            onClick={() => onChange(rating)}
            className="rounded p-0.5 transition-transform hover:scale-110"
          >
            <Star
              className={cn(
                iconSize,
                rating <= shown
                  ? "fill-amber-400 text-amber-400"
                  : "text-muted-foreground/40"
              )}
            />
          </button>
        )
      })}
    </span>
  )
}
