"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { navigationByRole, type PortalRole } from "@/config/navigation"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export function SidebarNav({ role }: { role: PortalRole }) {
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()

  return (
    <SidebarMenu className="gap-0.5">
      {navigationByRole[role].map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`)
        const Icon = item.icon

        return (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              isActive={isActive}
              tooltip={item.title}
              className="h-9 gap-2.5 px-2.5 text-[13px] text-sidebar-foreground/80 data-[active=true]:bg-brand-muted! data-[active=true]:font-medium data-[active=true]:text-brand!"
            >
              <Link href={item.href} onClick={() => setOpenMobile(false)}>
                <Icon className="size-4" />
                <span>{item.title}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )
      })}
    </SidebarMenu>
  )
}
