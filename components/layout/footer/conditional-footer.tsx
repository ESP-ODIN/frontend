// Pied de page, masqué sur les pages de connexion et d'inscription.

"use client"

import { usePathname } from "next/navigation"

import { Footer } from "@/components/layout/footer/footer"
import { PAGES_WITHOUT_FOOTER } from "@/lib/navigation/routes"

export function ConditionalFooter() {
  const pathname = usePathname()

  if (PAGES_WITHOUT_FOOTER.includes(pathname)) return null

  return <Footer />
}
