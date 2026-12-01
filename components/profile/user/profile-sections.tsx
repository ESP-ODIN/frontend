// Onglets d'un profil public : Posts, et Agents et Stats pour une personne qui publie.

"use client"

import { useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

export type ProfileSection = {
  id: string
  label: string
  icon: ReactNode
  count?: number
  content: ReactNode
}

export function ProfileSections({ sections }: { sections: ProfileSection[] }) {
  const [activeId, setActiveId] = useState(sections[0].id)
  const active =
    sections.find((section) => section.id === activeId) ?? sections[0]

  return (
    <section aria-label="Profile" className="flex flex-col gap-5">
      {sections.length > 1 && (
        <div className="border-b border-border/60 pb-3">
          <div
            role="tablist"
            className="inline-flex gap-1 rounded-full bg-muted/10 p-1"
          >
            {sections.map((section) => {
              const selected = section.id === active.id
              return (
                <button
                  key={section.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(section.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition-all focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                    selected
                      ? "bg-background font-medium text-foreground shadow-sm ring-1 ring-muted/40"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "inline-flex [&_svg]:size-4",
                      selected && "text-primary"
                    )}
                  >
                    {section.icon}
                  </span>
                  {section.label}
                  {section.count !== undefined && (
                    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                      {section.count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
      {active.content}
    </section>
  )
}
