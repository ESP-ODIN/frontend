// Pages et actions proposées dans la palette ⌘K.

import {
  LayoutDashboard,
  PenLine,
  Settings,
  Store,
  Upload,
  UserRound,
  Users,
  MessagesSquare,
  type LucideIcon,
} from "lucide-react"

import { ACCOUNT_ROUTES } from "@/lib/navigation/routes"

export type CommandPage = {
  href: string
  label: string
  description: string
  icon: LucideIcon
  keywords?: string
  auth?: boolean
}

export const COMMAND_PAGES: CommandPage[] = [
  {
    href: "/marketplace",
    label: "Marketplace",
    description: "Browse every agent",
    icon: Store,
    keywords: "agents browse store",
  },
  {
    href: "/marketplace/creators",
    label: "Creators",
    description: "Everyone who publishes on Odin",
    icon: Users,
    keywords: "authors people",
  },
  {
    href: "/community",
    label: "Community",
    description: "Posts, tutorials and feedback",
    icon: MessagesSquare,
    keywords: "feed social posts",
  },
  {
    href: ACCOUNT_ROUTES.profile,
    label: "My profile",
    description: "Your posts, likes and saves",
    icon: UserRound,
    keywords: "me account",
    auth: true,
  },
  {
    href: ACCOUNT_ROUTES.dashboard,
    label: "Creator dashboard",
    description: "Installs and reviews of your agents",
    icon: LayoutDashboard,
    keywords: "analytics stats submissions",
    auth: true,
  },
  {
    href: ACCOUNT_ROUTES.settings,
    label: "Settings",
    description: "Profile, email and password",
    icon: Settings,
    keywords: "account preferences github bio",
    auth: true,
  },
]

export const COMMAND_ACTIONS: CommandPage[] = [
  {
    href: "/publish",
    label: "Publish an agent",
    description: "Submit an agent for review",
    icon: Upload,
    keywords: "upload new create",
  },
  {
    href: "/community?compose=1",
    label: "Write a post",
    description: "Share something with the community",
    icon: PenLine,
    keywords: "new post share",
    auth: true,
  },
]
