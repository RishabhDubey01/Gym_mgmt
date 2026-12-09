import { Building2 } from "lucide-react"
import type { ReactNode } from "react"

import { OwnerEmptyState } from "@/components/owner/empty-state"

export function EmptyGyms({ action }: { action?: ReactNode }) {
  return (
    <OwnerEmptyState
      icon={Building2}
      title="No gym branches yet"
      description="Add your first gym branch to manage its location, contacts, and branch details in one place."
      actionLabel="Add Your First Gym"
      action={action}
    />
  )
}
