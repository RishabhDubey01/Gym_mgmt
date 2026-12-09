import { UserPlus } from "lucide-react"

import { OwnerEmptyState } from "@/components/owner/empty-state"

export function EmptyMembers() {
  return (
    <OwnerEmptyState
      icon={UserPlus}
      title="No members yet"
      description="Add your first member to start tracking memberships, payments, and outstanding dues."
      actionLabel="Add Member"
    />
  )
}
