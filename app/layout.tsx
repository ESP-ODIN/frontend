// Layout racine : polices, thème, métadonnées globales.

import "./globals.css"
import { Suspense } from "react"
import localFont from "next/font/local"

import { ThemeProvider } from "@/components/layout/theme-provider"
import { ConditionalFooter } from "@/components/layout/footer/conditional-footer"
import { MarketplaceStatus } from "@/components/layout/footer/marketplace-status"
import { cn } from "@/lib/utils"
import { DevMarksScript } from "@/components/dev/dev-marks-script"

const inter = localFont({
  src: "./fonts/inter.woff2",
  weight: "100 900",
  variable: "--font-sans",
  fallback: ["Helvetica", "Arial", "sans-serif"],
})

const fontMono = localFont({
  src: "./fonts/fira-code.woff2",
  weight: "300 700",
  variable: "--font-mono",
  fallback: ["JetBrains Mono", "monospace"],
})

const roboto = localFont({
  src: "./fonts/roboto.woff2",
  weight: "100 900",
  variable: "--font-heading",
  fallback: ["Helvetica", "Arial", "sans-serif"],
})

const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk.woff2",
  weight: "300 700",
  variable: "--font-logo",
  fallback: ["Helvetica", "Arial", "sans-serif"],
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        inter.variable,
        roboto.variable,
        spaceGrotesk.variable
      )}
    >
      <body>
        <DevMarksScript />
        <ThemeProvider>
          <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
            <div className="flex-1">{children}</div>
            <ConditionalFooter
              status={
                <Suspense fallback={null}>
                  <MarketplaceStatus />
                </Suspense>
              }
            />
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
