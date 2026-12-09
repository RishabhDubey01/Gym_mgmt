"use client"

import { usePathname } from "next/navigation"
import { Bell, Building2, ChevronRight } from "lucide-react"

import { getActiveNavItem, type PortalRole } from "@/config/navigation"
import { portalByRole } from "@/config/portal"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { UserProfile } from "@/components/shared/user-profile"

export function AppHeader({ role }: { role: PortalRole }) {
  const pathname = usePathname()
  const meta = portalByRole[role]
  const activeItem = getActiveNavItem(role, pathname)
  const currentTitle = activeItem?.title ?? meta.portalLabel

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:px-5">
      <SidebarTrigger className="-ml-1 text-muted-foreground" />
      <Separator orientation="vertical" className="hidden h-4 sm:block" />
      <nav
        aria-label="Breadcrumb"
        className="flex min-w-0 items-center gap-1.5 text-xs"
      >
        <span className="hidden truncate text-muted-foreground sm:inline">
          {meta.portalLabel}
        </span>
        <ChevronRight className="hidden size-3 shrink-0 text-muted-foreground/60 sm:block" />
        <span className="truncate font-medium text-foreground">
          {currentTitle}
        </span>
      </nav>

      <div className="ml-auto flex items-center gap-1.5">
        <span className="hidden items-center gap-1.5 rounded-md border border-border/70 bg-muted/40 px-2 py-1 text-xs text-muted-foreground lg:flex">
          <Building2 className="size-3.5 text-brand" />
          <span className="max-w-[16rem] truncate">{meta.businessName}</span>
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Notifications"
          className="relative text-muted-foreground hover:text-foreground"
        >
          <Bell className="size-4" />
          <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-brand" />
        </Button>
        <Separator orientation="vertical" className="mx-0.5 h-5" />
        <UserProfile role={role} variant="header" />
      </div>
    </header>
  )
}
