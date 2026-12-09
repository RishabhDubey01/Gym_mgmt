import type { ReactNode } from "react"

import type { PortalRole } from "@/config/navigation"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AppHeader } from "@/components/shared/app-header"
import { AppSidebar } from "@/components/shared/app-sidebar"

interface AppShellProps {
  role: PortalRole
  children: ReactNode
}

export function AppShell({ role, children }: AppShellProps) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar role={role} />
        <SidebarInset className="min-w-0 bg-neutral-50">
          <AppHeader role={role} />
          <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-4 py-5 md:px-6 md:py-7 lg:px-8">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
