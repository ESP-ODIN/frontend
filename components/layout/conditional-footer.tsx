// Pied de page, masqué sur les pages de connexion et d'inscription.

"use client"

import { usePathname } from "next/navigation"

import { Footer } from "@/components/layout/footer"
import { AUTH_PAGES } from "@/lib/navigation/routes"

export function ConditionalFooter() {
  const pathname = usePathname()

  if (AUTH_PAGES.includes(pathname)) return null

  return <Footer />
}
