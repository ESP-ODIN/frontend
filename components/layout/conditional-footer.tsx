// Pied de page, masqué sur les pages de connexion et d'inscription.

"use client"

import { usePathname } from "next/navigation"

import { Footer } from "@/components/layout/footer"

const hiddenOn = ["/register", "/login", "/forgot-password", "/reset-password"]

export function ConditionalFooter() {
  const pathname = usePathname()

  if (hiddenOn.includes(pathname)) return null

  return <Footer />
}
