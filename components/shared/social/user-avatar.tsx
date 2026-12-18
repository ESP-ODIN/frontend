// Avatar d'un utilisateur : sa photo de profil si elle existe, sinon un dégradé généré.

import { getAgentAvatar } from "@/lib/agents/avatar"
import { cn } from "@/lib/utils"

function initials(label: string): string {
  const clean = label.replace(/^@/, "").trim()
  const words = clean.split(/[\s._-]+/).filter(Boolean)
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase()
  return clean.slice(0, 2).toUpperCase() || "?"
}

type UserAvatarProps = {
  seed: string
  label: string
  imageUrl?: string
  size?: "sm" | "md" | "lg" | "xl"
  className?: string
}

const SIZES = {
  sm: "size-7 text-[10px]",
  md: "size-10 text-xs",
  lg: "size-11 text-sm",
  xl: "size-20 text-xl",
}

export function UserAvatar({
  seed,
  label,
  imageUrl,
  size = "md",
  className,
}: UserAvatarProps) {
  const { from, to, angle } = getAgentAvatar(seed)

  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full font-mono font-bold text-white shadow-sm ring-2 ring-background select-none",
        SIZES[size],
        className
      )}
      style={{
        backgroundImage: `linear-gradient(${angle}deg, ${from}, ${to})`,
      }}
    >
      <span className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]">
        {initials(label)}
      </span>
      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- photo de profil externe, domaine inconnu
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full rounded-full object-cover"
        />
      )}
    </span>
  )
}
