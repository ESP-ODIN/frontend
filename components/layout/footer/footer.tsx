// Pied de page.

import Link from "next/link"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"
import { ROUTES } from "@/lib/navigation/routes"

import { Logo } from "@/components/layout/logo"
import { Separator } from "@/components/ui/separator"
import { ScrollReveal } from "@/components/shared/motion/scroll-reveal"

type FooterColumn = {
  title: string
  links: { label: string; href: string }[]
}

const columns: FooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Marketplace", href: ROUTES.marketplace },
      { label: "Publish an agent", href: ROUTES.publish },
    ],
  },
  {
    title: "Community",
    links: [{ label: "Community feed", href: ROUTES.community }],
  },
]

type FooterProps = {
  className?: string
  // État de la marketplace, rendu côté serveur et transmis par le layout.
  status?: ReactNode
}

export function Footer({ className, status }: FooterProps) {
  return (
    <ScrollReveal
      as="footer"
      className={cn("flex flex-col gap-16 pt-30 pb-8", className)}
    >
      <div className="flex flex-col justify-between gap-12 lg:flex-row lg:gap-8">
        <div className="flex max-w-xs flex-col gap-3">
          <Logo />
          <p className="text-sm text-muted-foreground">
            The package manager for AI agents. Discover, install, share — like
            npm, for artificial intelligence.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:gap-16">
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-4">
              <p className="font-mono text-xs tracking-wider text-foreground">
                {column.title.toUpperCase()}
              </p>
              <ul className="flex flex-col gap-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      <span className="transition-transform group-hover:translate-x-0.5">
                        {link.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-8">
        <Separator />
        <p className="flex flex-wrap items-center justify-center gap-2 text-center font-mono text-xs text-muted-foreground">
          <span>© Odin · v0.1.0</span>
          {status && (
            <>
              <span aria-hidden>·</span>
              {status}
            </>
          )}
        </p>
      </div>
    </ScrollReveal>
  )
}
