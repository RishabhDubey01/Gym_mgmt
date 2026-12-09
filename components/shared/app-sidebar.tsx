"use client"

import Link from "next/link"
import { Dumbbell } from "lucide-react"

import type { PortalRole } from "@/config/navigation"
import { portalByRole } from "@/config/portal"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar"
import { SidebarNav } from "@/components/shared/sidebar-nav"
import { UserProfile } from "@/components/shared/user-profile"

export function AppSidebar({ role }: { role: PortalRole }) {
  const meta = portalByRole[role]
  const { setOpenMobile } = useSidebar()

  return (
    <Sidebar collapsible="offcanvas" className="border-sidebar-border">
      <SidebarHeader className="gap-0 px-3 pt-4 pb-3">
        <Link
          href={meta.homeHref}
          onClick={() => setOpenMobile(false)}
          className="flex items-center gap-2.5 rounded-lg px-1 py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-foreground shadow-sm">
            <Dumbbell className="size-5" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold tracking-tight text-foreground">
              {meta.brand}
            </span>
            <span className="truncate text-[11px] text-muted-foreground">
              {meta.product}
            </span>
          </span>
        </Link>
      </SidebarHeader>
      <SidebarSeparator className="mx-0" />
      <SidebarContent>
        <SidebarGroup className="pt-3">
          <SidebarGroupLabel className="px-2.5 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
            Navigation
          </SidebarGroupLabel>
          <SidebarNav role={role} />
        </SidebarGroup>
      </SidebarContent>
      <SidebarSeparator className="mx-0" />
      <SidebarFooter className="p-3">
        <UserProfile role={role} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
