// Barre de navigation flottante.

"use client"

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { ArrowRight, Menu, Plus, Search, X } from "lucide-react"

import { cn } from "@/lib/utils"
import type { AccountDisplay } from "@/lib/auth/current-user"
import { ROUTES, loginHref, PAGE_PREFIXES } from "@/lib/navigation/routes"

import { Button } from "@/components/ui/button"
import { Logo } from "@/components/layout/logo"
import {
  CommandMenu,
  commandMenuHandle,
} from "@/components/layout/nav/command-menu"
import { Magnetic } from "@/components/shared/motion/magnetic"
import { ProfileMenu } from "@/components/layout/nav/profile-menu"
import { NotificationBell } from "@/components/layout/nav/notification-bell"

type NavLink = { label: string; href: string }

const sectionAliases: Record<string, string[]> = {
  [ROUTES.marketplace]: [PAGE_PREFIXES.agent],
}

function matches(pathname: string, base: string) {
  return pathname === base || pathname.startsWith(`${base}/`)
}

function getActiveHref(links: NavLink[], pathname: string): string | undefined {
  return links
    .filter((link) => link.href.startsWith("/"))
    .filter((link) =>
      [link.href, ...(sectionAliases[link.href] ?? [])].some((base) =>
        matches(pathname, base)
      )
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href
}

function NavLinks({
  links,
  activeHref,
}: {
  links: NavLink[]
  activeHref?: string
}) {
  const listRef = useRef<HTMLUListElement>(null)
  const itemRefs = useRef(new Map<string, HTMLLIElement>())
  const [indicator, setIndicator] = useState<{
    left: number
    width: number
  } | null>(null)

  const measure = useCallback(() => {
    const item = activeHref ? itemRefs.current.get(activeHref) : undefined
    setIndicator(
      item ? { left: item.offsetLeft, width: item.offsetWidth } : null
    )
  }, [activeHref])

  useLayoutEffect(measure, [measure])

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [measure])

  if (links.length === 0) return null

  return (
    <ul
      ref={listRef}
      className="relative col-start-2 hidden items-center gap-0.5 rounded-full border border-muted/25 bg-muted/5 p-1 lg:flex"
    >
      {indicator && (
        <span
          aria-hidden
          className="absolute inset-y-1 rounded-full bg-background shadow-sm ring-1 ring-muted/40 transition-[left,width] duration-300 ease-out motion-reduce:transition-none"
          style={{ left: indicator.left, width: indicator.width }}
        >
          <span className="absolute inset-x-3 -bottom-1 h-0.5 rounded-full bg-linear-to-r from-[#e85d04] to-[#ffb35c] shadow-[0_2px_8px_rgba(232,93,4,0.45)]" />
        </span>
      )}
      {links.map((link) => {
        const active = link.href === activeHref
        return (
          <li
            key={link.href}
            ref={(node) => {
              if (node) itemRefs.current.set(link.href, node)
              else itemRefs.current.delete(link.href)
            }}
            className="relative"
          >
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center rounded-full px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                active
                  ? "font-medium text-foreground"
                  : "text-foreground/65 hover:text-foreground"
              )}
            >
              {link.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

type FloatingNavProps = {
  links?: NavLink[]
  smoothScroll?: boolean
  ctaHref?: string
  showCta?: boolean
  showSearch?: boolean
  showNotifications?: boolean
  isLoggedIn?: boolean
  account?: AccountDisplay | null
}

export function FloatingNav({
  links = [],
  smoothScroll = false,
  ctaHref = ROUTES.marketplace,
  showCta = true,
  showSearch = true,
  showNotifications = true,
  isLoggedIn = false,
  account = null,
}: FloatingNavProps) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const showPublish =
    pathname === ROUTES.marketplace ||
    pathname.startsWith(`${PAGE_PREFIXES.agent}/`)
  const activeHref = getActiveHref(links, pathname)
  const loginLink = loginHref(pathname)

  useEffect(() => {
    if (!smoothScroll) return
    const previous = document.documentElement.style.scrollBehavior
    document.documentElement.style.scrollBehavior = "smooth"
    return () => {
      document.documentElement.style.scrollBehavior = previous
    }
  }, [smoothScroll])

  useEffect(() => {
    let frame = 0
    function onScroll() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > 24))
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <>
      <header className="fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4 sm:px-4">
        <nav
          className={cn(
            "grid w-full grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-full border border-muted/30 bg-background/70 shadow-lg shadow-black/5 backdrop-blur-xl transition-all duration-500 ease-out",
            scrolled ? "max-w-3xl px-2 py-1.5" : "max-w-5xl px-2.5 py-2 sm:px-3"
          )}
        >
          <Link
            href={ROUTES.home}
            className="flex min-w-0 shrink-0 items-center gap-2 justify-self-start rounded-full py-1 pl-1"
          >
            <Logo showName={!scrolled} />
          </Link>

          <NavLinks links={links} activeHref={activeHref} />

          <div className="col-start-3 flex shrink-0 items-center gap-1.5 justify-self-end">
            {showSearch && (
              <DialogPrimitive.Trigger
                handle={commandMenuHandle}
                aria-label="Search"
                className={cn(
                  "hidden h-8 shrink-0 items-center gap-2 rounded-full text-sm text-muted-foreground transition-colors hover:bg-muted/10 hover:text-foreground sm:flex",
                  scrolled
                    ? "w-8 justify-center"
                    : "w-8 justify-center xl:w-auto xl:border xl:border-muted/30 xl:pr-1.5 xl:pl-3"
                )}
              >
                <Search className="size-4" />
                {!scrolled && (
                  <>
                    <span className="hidden xl:inline">Search</span>
                    <kbd className="hidden rounded-md border border-muted/30 bg-muted/10 px-1.5 py-0.5 font-mono text-[10px] leading-none xl:inline">
                      ⌘K
                    </kbd>
                  </>
                )}
              </DialogPrimitive.Trigger>
            )}

            {showPublish && (
              <Link
                href={ROUTES.publish}
                aria-label="Publish an agent"
                className={cn(
                  "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary/10 text-sm font-medium text-primary ring-1 ring-primary/25 transition-colors ring-inset hover:bg-primary/15 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                  scrolled ? "w-8" : "w-8 sm:w-auto sm:pr-3.5 sm:pl-3"
                )}
              >
                <Plus className="size-4" />
                {!scrolled && <span className="hidden sm:inline">Publish</span>}
              </Link>
            )}

            {showCta && (
              <Magnetic>
                {scrolled ? (
                  <Button
                    className="fx-shine rounded-full"
                    size="icon-sm"
                    aria-label="Try Odin"
                    render={<Link href={ctaHref} />}
                  >
                    <ArrowRight />
                  </Button>
                ) : (
                  <Button
                    className="fx-shine rounded-full px-3 sm:px-4"
                    size="sm"
                    icon={ArrowRight}
                    iconPosition="right"
                    render={<Link href={ctaHref} />}
                  >
                    <span className="hidden sm:inline">Try Odin</span>
                    <span className="sm:hidden">Try</span>
                  </Button>
                )}
              </Magnetic>
            )}

            <span
              aria-hidden
              className="mx-0.5 hidden h-5 w-px bg-muted/40 sm:block"
            />

            {showNotifications && isLoggedIn && <NotificationBell />}

            <ProfileMenu
              isLoggedIn={isLoggedIn}
              loginHref={loginLink}
              account={account}
            />

            {links.length > 0 && (
              <Button
                variant="outline"
                size="icon-sm"
                className="shrink-0 border-muted/50 bg-transparent lg:hidden"
                aria-label="Open menu"
                onClick={() => setOpen(true)}
              >
                <Menu />
              </Button>
            )}
          </div>
        </nav>
      </header>

      {links.length > 0 && (
        <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
            <DialogPrimitive.Popup className="fixed inset-y-0 right-0 z-50 flex w-[85vw] max-w-sm flex-col border-l border-muted/40 bg-popover text-popover-foreground shadow-2xl outline-none lg:hidden data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-right data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-right">
              <div className="flex shrink-0 items-center justify-between border-b border-muted/40 px-4 py-4">
                <Logo />
                <DialogPrimitive.Title className="sr-only">
                  Navigation menu
                </DialogPrimitive.Title>
                <DialogPrimitive.Close
                  render={
                    <button
                      type="button"
                      aria-label="Close"
                      className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted/10 hover:text-foreground"
                    >
                      <X className="size-4" />
                    </button>
                  }
                />
              </div>
              <DialogPrimitive.Description className="sr-only">
                Browse the Odin website
              </DialogPrimitive.Description>

              <div className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
                {links.map((link) => {
                  const active = link.href === activeHref
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "relative rounded-lg px-3 py-3 text-sm",
                        active
                          ? "font-semibold text-foreground"
                          : "font-medium text-foreground/70 hover:bg-muted/10"
                      )}
                    >
                      {active && (
                        <span
                          aria-hidden
                          className="absolute inset-y-3 left-0 w-0.5 rounded-full bg-linear-to-b from-[#e85d04] to-[#ffb35c] shadow-[0_0_8px_rgba(232,93,4,0.45)]"
                        />
                      )}
                      {link.label}
                    </Link>
                  )
                })}
                {showPublish && (
                  <div className="mt-4 border-t border-muted/40 pt-4">
                    <Button
                      className="w-full rounded-lg"
                      variant="default"
                      size="sm"
                      render={
                        <Link
                          href={ROUTES.publish}
                          onClick={() => setOpen(false)}
                        />
                      }
                    >
                      Publish an agent
                    </Button>
                  </div>
                )}
                {showCta && (
                  <div className="mt-4 border-t border-muted/40 pt-4">
                    <Button
                      className="w-full rounded-lg"
                      variant="default"
                      size="sm"
                      render={
                        <Link href={ctaHref} onClick={() => setOpen(false)} />
                      }
                    >
                      Try Odin
                    </Button>
                  </div>
                )}
              </div>
            </DialogPrimitive.Popup>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      )}

      {showSearch && <CommandMenu isLoggedIn={isLoggedIn} />}
    </>
  )
}
