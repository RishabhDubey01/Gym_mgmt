import { UserPlus } from "lucide-react"
import type { ReactNode } from "react"

import { OwnerEmptyState } from "@/components/owner/empty-state"

export function EmptyEmployees({ action }: { action?: ReactNode }) {
  return (
    <OwnerEmptyState
      icon={UserPlus}
      title="No employees yet"
      description="Add your first employee to manage staff, branch assignments, and contact details in one place."
      actionLabel="Add Employee"
      action={action}
    />
  )
}
