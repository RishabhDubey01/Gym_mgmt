import type { ReactNode } from "react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

const toneVariants = {
  success: "default",
  warning: "secondary",
  danger: "destructive",
  neutral: "outline",
} as const

export type StatusTone = keyof typeof toneVariants

interface StatusBadgeProps {
  tone: StatusTone
  children: ReactNode
  className?: string
}

export function StatusBadge({ tone, children, className }: StatusBadgeProps) {
  return (
    <Badge
      variant={toneVariants[tone]}
      className={cn(
        "gap-1.5 px-2 font-medium",
        tone === "success" && "bg-brand-muted text-brand",
        className
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {children}
    </Badge>
  )
}
