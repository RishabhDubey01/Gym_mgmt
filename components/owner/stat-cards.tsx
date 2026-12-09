import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card"

export interface StatCard {
  label: string
  value: string
  helper: string
  icon: LucideIcon
}

interface StatCardsProps {
  stats: StatCard[]
  columns?: 3 | 4
  className?: string
}

export function StatCards({ stats, columns = 3, className }: StatCardsProps) {
  return (
    <div
      className={cn(
        "grid gap-3 sm:grid-cols-2",
        columns === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
        className
      )}
    >
      {stats.map(({ label, value, helper, icon: Icon }) => (
        <Card key={label} size="sm" className="gap-0 py-0">
          <CardContent className="flex flex-col gap-4 p-4">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                {label}
              </CardTitle>
              <span className="flex size-7 items-center justify-center rounded-md bg-brand-muted text-brand">
                <Icon className="size-3.5" />
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                {value}
              </span>
              <CardDescription className="text-xs">
                {helper}
              </CardDescription>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
