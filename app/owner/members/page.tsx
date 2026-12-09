import { Plus } from "lucide-react"

import { ComingSoonButton } from "@/components/owner/coming-soon-button"
import { EmptyMembers } from "@/components/owner/members/empty-members"
import { MemberSummaryCards } from "@/components/owner/members/member-summary-cards"
import { MembersBillingTable } from "@/components/owner/members/members-billing-table"
import { members } from "@/lib/mock-data"

export default function OwnerMembersPage() {
  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Members &amp; Billing
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage gym members, memberships, and payments.
          </p>
        </div>
        <ComingSoonButton className="w-full sm:w-auto">
          <Plus className="size-4" />
          Add Member
        </ComingSoonButton>
      </div>

      <MemberSummaryCards />

      {members.length > 0 ? (
        <MembersBillingTable members={members} />
      ) : (
        <EmptyMembers />
      )}
    </div>
  )
}
