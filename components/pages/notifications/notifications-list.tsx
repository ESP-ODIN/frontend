// Liste des notifications, filtrable, avec « tout marquer comme lu ».

"use client"

import Link from "next/link"
import { useState, type ReactNode } from "react"
import {
  AtSign,
  CheckCheck,
  GitBranchPlus,
  Heart,
  Loader2,
  MessageCircle,
  Star,
  UserPlus,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { API_GAPS } from "@/lib/api/gaps"
import {
  notificationExcerpt,
  notificationHref,
  NOTIFICATION_FILTERS,
  type AppNotification,
  type NotificationKind,
  type NotificationPost,
} from "@/lib/social/notifications"
import { useNotifications } from "@/hooks/use-notifications"

import { Button } from "@/components/ui/button"
import { UserAvatar } from "@/components/shared/social/user-avatar"
import { DevMark } from "@/components/dev/dev-mark"
import { TimeAgo } from "@/components/shared/display/time-ago"

const DAY_MS = 24 * 60 * 60 * 1000

const KIND_ICONS: Record<
  NotificationKind,
  { icon: ReactNode; className: string }
> = {
  like: {
    icon: <Heart className="fill-current" />,
    className: "bg-rose-500 text-white",
  },
  comment: { icon: <MessageCircle />, className: "bg-sky-500 text-white" },
  mention: { icon: <AtSign />, className: "bg-violet-500 text-white" },
  follow: { icon: <UserPlus />, className: "bg-emerald-500 text-white" },
  review: {
    icon: <Star className="fill-current" />,
    className: "bg-amber-400 text-black",
  },
  version: {
    icon: <GitBranchPlus />,
    className: "bg-primary text-primary-foreground",
  },
}

function Strong({ children, mono }: { children: ReactNode; mono?: boolean }) {
  return (
    <span className={cn("font-semibold text-foreground", mono && "font-mono")}>
      {children}
    </span>
  )
}

function PostTitle({ post }: { post: NotificationPost }) {
  return post.title ? <Strong>{post.title}</Strong> : <>a deleted post</>
}

function describe(notification: AppNotification): ReactNode {
  switch (notification.kind) {
    case "like":
      return (
        <>
          liked your post <PostTitle post={notification.post} />
        </>
      )
    case "comment":
      return notification.reply ? (
        <>
          replied to your comment on <PostTitle post={notification.post} />
        </>
      ) : (
        <>
          commented on your post <PostTitle post={notification.post} />
        </>
      )
    case "mention":
      return (
        <>
          mentioned you in {notification.comment ? "a reply to " : ""}
          <PostTitle post={notification.post} />
        </>
      )
    case "follow":
      return "started following you"
    case "review":
      return (
        <>
          rated <Strong mono>{notification.agent.name}</Strong>{" "}
          <span className="text-amber-400">
            {"★".repeat(notification.review.rating)}
          </span>
        </>
      )
    case "version":
      return (
        <>
          published{" "}
          {notification.version && (
            <Strong mono>v{notification.version.replace(/^v/i, "")}</Strong>
          )}{" "}
          of <Strong mono>{notification.agent.name}</Strong>
        </>
      )
  }
}

function NotificationRow({
  notification,
  onOpen,
}: {
  notification: AppNotification
  onOpen: (id: string) => void
}) {
  const kind = KIND_ICONS[notification.kind]
  const excerpt = notificationExcerpt(notification)
  const unread = !notification.read
  return (
    <li>
      <Link
        href={notificationHref(notification)}
        onClick={() => onOpen(notification.id)}
        className={cn(
          "flex gap-3 px-4 py-3.5 transition-colors hover:bg-muted/10",
          unread && "bg-primary/5"
        )}
      >
        <span className="relative shrink-0">
          <UserAvatar
            seed={notification.actor.id}
            label={notification.actor.label}
            imageUrl={notification.actor.avatarUrl}
          />
          <span
            className={cn(
              "absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full ring-2 ring-background-100 [&_svg]:size-3",
              kind.className
            )}
          >
            {kind.icon}
          </span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">
              {notification.actor.label}
            </span>{" "}
            {describe(notification)}
          </span>
          {excerpt && (
            <span className="line-clamp-2 text-sm text-foreground/80">
              “{excerpt}”
            </span>
          )}
          <TimeAgo
            date={notification.createdAt}
            className="font-mono text-xs text-muted-foreground"
          />
        </span>
        {unread && (
          <span
            aria-label="Unread"
            className="mt-2 size-2 shrink-0 rounded-full bg-primary"
          />
        )}
      </Link>
    </li>
  )
}

function Group({
  title,
  items,
  onOpen,
}: {
  title: string
  items: AppNotification[]
  onOpen: (id: string) => void
}) {
  if (items.length === 0) return null
  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-1 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
        {title}
      </h2>
      <ol className="divide-y divide-muted/20 overflow-hidden rounded-2xl border border-muted/30 bg-background-100">
        {items.map((item) => (
          <NotificationRow key={item.id} notification={item} onOpen={onOpen} />
        ))}
      </ol>
    </section>
  )
}

export function NotificationsList() {
  const {
    items,
    unread,
    error,
    hasMore,
    loadingMore,
    loadMore,
    markRead,
    markAllRead,
  } = useNotifications()
  const [filter, setFilter] = useState(NOTIFICATION_FILTERS[0])
  const visible = (items ?? []).filter((item) =>
    filter.kinds.includes(item.kind)
  )
  const [now] = useState(() => Date.now())
  const recent = visible.filter(
    (item) => now - Date.parse(item.createdAt) < DAY_MS
  )
  const earlier = visible.filter(
    (item) => now - Date.parse(item.createdAt) >= DAY_MS
  )

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Notifications{" "}
            <DevMark kind="missing" note={API_GAPS.social.notifications} />
          </h1>
          <p className="mt-1 text-muted-foreground">
            {unread === 0 ? "You're all caught up." : `${unread} unread`}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={unread === 0}
          onClick={markAllRead}
        >
          <CheckCheck /> Mark all as read
        </Button>
      </div>

      <div
        role="group"
        aria-label="Filter notifications"
        className="flex gap-1"
      >
        {NOTIFICATION_FILTERS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={filter.id === option.id}
            onClick={() => setFilter(option)}
            className={cn(
              "rounded-full px-3 py-1 text-sm transition-colors",
              filter.id === option.id
                ? "bg-foreground font-medium text-background"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {items === null ? (
        <p className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Loading…
        </p>
      ) : visible.length === 0 && !hasMore ? (
        !error && (
          <p className="rounded-2xl border border-dashed border-muted/40 px-4 py-12 text-center text-sm text-muted-foreground">
            Nothing here yet.
          </p>
        )
      ) : (
        <>
          <Group title="Last 24 hours" items={recent} onOpen={markRead} />
          <Group title="Earlier" items={earlier} onOpen={markRead} />
          {hasMore && (
            <Button
              variant="outline"
              className="self-center"
              disabled={loadingMore}
              onClick={loadMore}
            >
              {loadingMore && <Loader2 className="animate-spin" />}
              Load more
            </Button>
          )}
        </>
      )}
    </>
  )
}
