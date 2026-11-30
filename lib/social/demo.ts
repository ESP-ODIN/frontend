import { toTag } from "@/lib/social/content"
import type { FeedAuthor, FeedPost } from "@/lib/social/types"

/**
 * Posts de démonstration, affichés quand l'API social n'est pas joignable (SOCIAL_API_URL absent ou
 * service arrêté). Jamais envoyés à l'API.
 */
export const DEMO_NOTE =
  "demo posts: the social API is unreachable (SOCIAL_API_URL), nothing here is stored and likes stay in this tab"

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

const authors = {
  maelys: {
    id: "demo-maelys",
    label: "Maëlys D.",
    handle: "maelys_d",
    known: true,
  },
  kevin: {
    id: "demo-kevin",
    label: "Kevin L.",
    handle: "kevinl_dev",
    known: true,
  },
  thierry: {
    id: "demo-thierry",
    label: "Thierry B.",
    handle: "thierry_b",
    known: true,
  },
  clara: {
    id: "demo-clara",
    label: "Clara M.",
    handle: "clara_m",
    known: true,
  },
  anouar: {
    id: "demo-anouar",
    label: "Anouar K.",
    handle: "anouar_k",
    known: true,
  },
  sophie: {
    id: "demo-sophie",
    label: "Sophie W.",
    handle: "sophie_w",
    known: true,
  },
}

const raw: (Omit<FeedPost, "createdAt" | "likedByMe"> & {
  hoursAgo: number
})[] = [
  {
    id: "demo-1",
    author: authors.maelys,
    hoursAgo: 2,
    likeCount: 142,
    reason: "following",
    mediaUrl: null,
    content:
      "3 weeks of code-reviewer in CI — what we learned about token costs\n\nWe moved our review pipeline to code-reviewer in May. Here's the field report on real savings, the surprises between v2.3 and v2.4, and our final config for a 200k-line TypeScript monorepo.\n\nTL;DR: batch the diff by package, cap the context at 40k tokens and let the agent skip generated files. Our bill dropped by 61%.\n\n#rex #code-reviewer #ci #cost-optimization #typescript",
  },
  {
    id: "demo-2",
    author: authors.kevin,
    hoursAgo: 5,
    likeCount: 89,
    reason: "recommended",
    mediaUrl: null,
    content:
      "Building a tech-watch agent with the Odin SDK + HN + arXiv\n\nStep-by-step tutorial: an agent that pulls Hacker News posts and arXiv papers, ranks them by relevance and sends a daily digest. Source code included.\n\n#tutorial #sdk #rss",
  },
  {
    id: "demo-3",
    author: authors.thierry,
    hoursAgo: 7,
    likeCount: 23,
    reason: "following",
    mediaUrl: null,
    content:
      "sql-analyst v0.9.4 — Snowflake auth broken after the update?\n\nSince the update, sql-analyst can't connect to Snowflake anymore: 403 during the OAuth handshake. Has anyone found a workaround while waiting for the patch?\n\n#faq #sql-analyst #bug #snowflake #auth",
  },
  {
    id: "demo-4",
    author: authors.clara,
    hoursAgo: 12,
    likeCount: 64,
    reason: "recommended",
    mediaUrl: null,
    content:
      "odin-watchdog — an agent that monitors your agents in production\n\nAfter 6 months of heavy use I ended up building an agent that watches the others: latency, error rate, behavioural drift. Available on Odin since this morning.\n\n#odin-watchdog #monitoring #production",
  },
  {
    id: "demo-5",
    author: authors.anouar,
    hoursAgo: 26,
    likeCount: 51,
    reason: "following",
    mediaUrl: null,
    content:
      "400 meetings transcribed — 3 months with meeting-scribe\n\nAn honest review after rolling out meeting-scribe to the whole product team: what really works, what disappoints, and the config we settled on.\n\n#rex #meeting-scribe #voice #productivity",
  },
  {
    id: "demo-6",
    author: authors.sophie,
    hoursAgo: 49,
    likeCount: 37,
    reason: "recommended",
    mediaUrl: null,
    content:
      "Running several agents in parallel with Odin Workspaces\n\nWorkspaces let you treat a group of agents as one coherent unit — same versioning, same sandbox, one manifest. Here's our data-engineering setup.\n\n#tutorial #workspaces #data",
  },
]

/**
 * Posts qui citent les agents du vrai catalogue (hashtag = nom de l'agent), pour que « Most
 * mentioned agents » et le badge « re: agent » aient quelque chose à montrer en démo. Ancienneté
 * en jours, répartie sur deux semaines : la tendance compare les 7 derniers jours aux 7 d'avant.
 */
const AGENT_MENTION_PLAN: number[][] = [
  [0.2, 1.5, 2.5, 4, 9], // 4 posts cette semaine, 1 avant : en hausse
  [3, 8, 9.5, 11], // 1 contre 3 : en baisse
  [1, 10], // 1 contre 1 : stable
  [0.6, 5], // 2 contre 0 : en hausse
  [12], // 0 contre 1 : en baisse
]

const AGENT_POST_TEMPLATES: ((name: string, tag: string) => string)[] = [
  (name, tag) =>
    `Shipped ${name} to our whole team this week\n\nSetup took ten minutes and it already saved us a couple of hours of manual triage. Happy to share the config if anyone wants it.\n\n#rex #${tag} #automation`,
  (name, tag) =>
    `Anyone using ${name} with a private registry?\n\nIt works locally but the CI runner can't pull it. Did you have to configure a token somewhere?\n\n#faq #${tag} #ci`,
  (name, tag) =>
    `Getting started with ${name} in 5 steps\n\nInstall it with the CLI, point it at your repo, tweak the prompt, add it to a workspace and schedule it. Walkthrough below.\n\n#tutorial #${tag} #cli`,
  (name, tag) =>
    `${name} + webhooks = instant alerts\n\nWired it to our Slack through a webhook: every run posts a summary in the channel. Small thing, big quality-of-life win.\n\n#${tag} #productivity #integrations`,
  (name, tag) =>
    `Pinging the ${name} maintainers 👋\n\nWould love a dry-run mode before it touches anything. Is it on the roadmap?\n\n#${tag} #feature-request`,
]

function agentMentionPosts(
  agentNames: string[]
): (FeedPost & { hoursAgo: number })[] {
  const pool: FeedAuthor[] = Object.values(authors)
  return agentNames.slice(0, AGENT_MENTION_PLAN.length).flatMap((name, rank) =>
    AGENT_MENTION_PLAN[rank].map((daysAgo, i) => {
      const n = rank * 7 + i
      return {
        id: `demo-agent-${rank}-${i}`,
        author: pool[n % pool.length],
        hoursAgo: (daysAgo * DAY) / HOUR,
        likeCount: 4 + ((n * 37) % 60),
        likedByMe: false,
        reason: n % 2 ? "recommended" : "following",
        mediaUrl: null,
        createdAt: "",
        content: AGENT_POST_TEMPLATES[n % AGENT_POST_TEMPLATES.length](
          name,
          toTag(name)
        ),
      }
    })
  )
}

/** `agentNames` : catalogue marketplace, classé comme on veut le voir dans la sidebar. */
export function getDemoPosts(agentNames: string[] = []): FeedPost[] {
  const now = Date.now()
  return [...raw, ...agentMentionPosts(agentNames)].map(
    ({ hoursAgo, ...post }) => ({
      ...post,
      likedByMe: false,
      createdAt: new Date(now - hoursAgo * HOUR).toISOString(),
    })
  )
}
