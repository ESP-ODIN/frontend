// Landing page publique d'Odin.

import { getMarketplaceAgents } from "@/lib/api/catalog/agents"
import { isAuthenticated } from "@/lib/auth/session"
import { getAccountDisplay } from "@/lib/auth/current-user"

import { FloatingNav } from "@/components/layout/nav/floating-nav"
import { Hero } from "@/components/pages/landing/hero"
import { Stats } from "@/components/pages/landing/stats"
import { Terminal } from "@/components/pages/landing/terminal"
import { Values } from "@/components/pages/landing/values"
import { HowItWorks } from "@/components/pages/landing/how-it-works"
import { Platform } from "@/components/pages/landing/platform"
import { FeaturedAgents } from "@/components/pages/landing/featured-agents"
import { Cta } from "@/components/pages/landing/cta"
import { ScrollReveal } from "@/components/shared/motion/scroll-reveal"

const links = [
  { label: "Features", href: "#values" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Platform", href: "#platform" },
  { label: "Agents", href: "#agents" },
]

export default async function Page() {
  const agents = await getMarketplaceAgents().catch(() => [])

  return (
    <main className="pt-24 sm:pt-28">
      <FloatingNav
        links={links}
        smoothScroll
        showSearch={false}
        showNotifications={false}
        isLoggedIn={await isAuthenticated()}
        account={await getAccountDisplay()}
      />
      <div className="flex flex-col gap-14 sm:gap-20">
        <Hero />
        <Stats agents={agents} />
        <ScrollReveal>
          <Terminal />
        </ScrollReveal>
        <Values />
        <HowItWorks />
        <Platform agents={agents} />
        <FeaturedAgents agents={agents} />
        <Cta />
      </div>
    </main>
  )
}
