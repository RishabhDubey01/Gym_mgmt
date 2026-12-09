"use client"

import Link from "next/link"
import { ChevronsUpDown, LogOut, UserRound } from "lucide-react"

import { cn } from "@/lib/utils"
import type { PortalRole } from "@/config/navigation"
import { portalByRole } from "@/config/portal"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
}

interface UserProfileProps {
  role: PortalRole
  variant?: "sidebar" | "header"
  className?: string
}

export function UserProfile({
  role,
  variant = "sidebar",
  className,
}: UserProfileProps) {
  const meta = portalByRole[role]
  const user = meta.user
  const isHeader = variant === "header"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Open account menu for ${user.name}`}
          className={cn(
            "flex items-center rounded-lg text-left outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring/40",
            isHeader ? "h-9 gap-2 px-1.5" : "w-full gap-2.5 p-2",
            className
          )}
        >
          <Avatar size={isHeader ? "sm" : "default"} className="shrink-0">
            <AvatarFallback className="bg-brand-muted text-[11px] font-semibold text-brand">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <span
            className={cn(
              "min-w-0 flex-1 flex-col",
              isHeader ? "hidden sm:flex" : "flex"
            )}
          >
            <span className="truncate text-sm font-medium leading-tight text-foreground">
              {user.name}
            </span>
            <span className="truncate text-[11px] text-muted-foreground">
              {user.role}
            </span>
          </span>
          <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={isHeader ? "end" : "start"}
        side={isHeader ? "bottom" : "top"}
        sideOffset={8}
        className="w-60"
      >
        <DropdownMenuLabel className="px-2 py-1.5">
          <span className="block truncate text-sm font-medium text-foreground">
            {user.name}
          </span>
          <span className="block truncate text-xs font-normal text-muted-foreground">
            {user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={meta.accountHref}>
            <UserRound />
            {role === "owner" ? "Account settings" : "My account"}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
