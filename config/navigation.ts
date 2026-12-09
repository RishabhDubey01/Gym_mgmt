import {
  Building2,
  ClipboardList,
  LayoutDashboard,
  Settings,
  UserCog,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react"

export type PortalRole = "owner" | "employee"

export interface NavItem {
  title: string
  href: string
  icon: LucideIcon
}

export const navigationByRole: Record<PortalRole, NavItem[]> = {
  owner: [
    { title: "Overview", href: "/owner/dashboard", icon: LayoutDashboard },
    { title: "My Gyms", href: "/owner/gyms", icon: Building2 },
    { title: "Members & Billing", href: "/owner/members", icon: Users },
    { title: "Employees", href: "/owner/employees", icon: UserCog },
    { title: "Settings", href: "/owner/settings", icon: Settings },
  ],
  employee: [
    { title: "Overview", href: "/employee/dashboard", icon: LayoutDashboard },
    { title: "Members", href: "/employee/members", icon: Users },
    { title: "Memberships", href: "/employee/memberships", icon: ClipboardList },
    { title: "My Account", href: "/employee/account", icon: UserRound },
  ],
}

export function getActiveNavItem(
  role: PortalRole,
  pathname: string
): NavItem | undefined {
  return navigationByRole[role].find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  )
}
