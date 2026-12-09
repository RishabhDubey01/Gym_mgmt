import type { LucideIcon } from "lucide-react"
import { Plus } from "lucide-react"
import type { ReactNode } from "react"

import { ComingSoonButton } from "@/components/owner/coming-soon-button"
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card"

interface OwnerEmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  actionLabel: string
  action?: ReactNode
}

export function OwnerEmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  action,
}: OwnerEmptyStateProps) {
  return (
    <Card className="gap-0 py-0">
      <CardContent className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
        <span className="flex size-11 items-center justify-center rounded-full bg-brand-muted text-brand">
          <Icon className="size-5" />
        </span>
        <div className="flex flex-col gap-1">
          <CardTitle
            role="heading"
            aria-level={2}
            className="text-base font-semibold text-foreground"
          >
            {title}
          </CardTitle>
          <CardDescription className="max-w-sm">{description}</CardDescription>
        </div>
        {action ?? (
          <ComingSoonButton className="mt-1">
            <Plus className="size-4" />
            {actionLabel}
          </ComingSoonButton>
        )}
      </CardContent>
    </Card>
  )
}
