// Types des notifications et lien vers ce qu'elles concernent.
//
// Chaque type porte la cible dont il a besoin pour rediriger : un post, un
// commentaire, un agent, un avis. Le lien est calculé ici à partir de ces
// champs, jamais stocké tout fait. L'API social n'émet pour l'instant que les
// notifications de commentaire (sur un post ou en réponse à un commentaire).

import {
  agentTabHref,
  postCommentHref,
  postHref,
  userHref,
} from "@/lib/navigation/routes"

export type NotificationActor = {
  id: string
  label: string
  avatarUrl?: string
}
// title à null : le post a été supprimé depuis.
export type NotificationPost = { id: string; title: string | null }
// excerpt absent : le commentaire a été supprimé depuis.
export type NotificationComment = { id: string; excerpt?: string }
export type NotificationAgent = { id: string; name: string }

type NotificationBase = {
  id: string
  actor: NotificationActor
  createdAt: string
  read: boolean
}

export type AppNotification = NotificationBase &
  (
    | { kind: "like"; post: NotificationPost }
    | {
        kind: "comment"
        post: NotificationPost
        comment: NotificationComment
        // Réponse à un de mes commentaires, plutôt qu'un commentaire sur mon post.
        reply: boolean
      }
    | {
        kind: "mention"
        post: NotificationPost
        // Absent : mention dans le post lui-même.
        comment?: NotificationComment
        excerpt: string
      }
    | { kind: "follow" }
    | {
        kind: "review"
        agent: NotificationAgent
        review: { id: string; rating: number; excerpt?: string }
      }
    | { kind: "version"; agent: NotificationAgent; version: string }
  )

export type NotificationKind = AppNotification["kind"]

export const NOTIFICATION_FILTERS: {
  id: "all" | "social" | "agents"
  label: string
  kinds: NotificationKind[]
}[] = [
  {
    id: "all",
    label: "All",
    kinds: ["like", "comment", "mention", "follow", "review", "version"],
  },
  {
    id: "social",
    label: "Community",
    kinds: ["like", "comment", "mention", "follow"],
  },
  { id: "agents", label: "Agents", kinds: ["review", "version"] },
]

export function notificationHref(notification: AppNotification): string {
  switch (notification.kind) {
    case "like":
      return postHref(notification.post.id)
    case "comment":
      return postCommentHref(notification.post.id, notification.comment.id)
    case "mention":
      return notification.comment
        ? postCommentHref(notification.post.id, notification.comment.id)
        : postHref(notification.post.id)
    case "follow":
      return userHref(notification.actor.id)
    case "review":
      return agentTabHref(notification.agent.id, "reviews")
    case "version":
      return agentTabHref(notification.agent.id, "changelog")
  }
}

// Texte cité sous la notification, s'il y en a un.
export function notificationExcerpt(
  notification: AppNotification
): string | undefined {
  switch (notification.kind) {
    case "comment":
      return notification.comment.excerpt
    case "mention":
      return notification.excerpt
    case "review":
      return notification.review.excerpt
    default:
      return undefined
  }
}
