import { useSyncExternalStore } from "react"
import { UserCheck, UserCog, Users } from "lucide-react"

import { StatCards } from "@/components/owner/stat-cards"
import {
  isMembershipActive,
  type Branch,
  type Employee,
  type Member,
} from "@/lib/mock-data"

const numberFormatter = new Intl.NumberFormat("en-IN")
const subscribeToReferenceDate = () => () => {}

interface SummaryCardsProps {
  branches: Branch[]
  employees: Employee[]
  members: Member[]
  selectedBranchId: string
}

export function SummaryCards({
  branches,
  employees,
  members,
  selectedBranchId,
}: SummaryCardsProps) {
  const referenceDate = useSyncExternalStore(
    subscribeToReferenceDate,
    () => new Date().toISOString().slice(0, 10),
    () => "2026-12-10"
  )

  const selectedBranch =
    selectedBranchId === "all"
      ? undefined
      : branches.find((branch) => branch.id === selectedBranchId)
  const scopedMembers = selectedBranch
    ? members.filter((member) => member.branchId === selectedBranch.id)
    : members
  const scopedEmployees = selectedBranch
    ? employees.filter((employee) => employee.branchId === selectedBranch.id)
    : employees
  const activeMembers = scopedMembers.filter(
    (member) => isMembershipActive(member.expiryDate, referenceDate)
  ).length
  const activeMembersShare =
    scopedMembers.length > 0
      ? Math.round((activeMembers / scopedMembers.length) * 100)
      : 0
  const branchContext = selectedBranch
    ? `At ${selectedBranch.location}`
    : `Across ${branches.length} branches`

  return (
    <StatCards
      stats={[
        {
          label: "Total Members",
          value: numberFormatter.format(scopedMembers.length),
          helper: branchContext,
          icon: Users,
        },
        {
          label: "Active Members",
          value: numberFormatter.format(activeMembers),
          helper: `${activeMembersShare}% of members`,
          icon: UserCheck,
        },
        {
          label: "Active Staff",
          value: numberFormatter.format(
            scopedEmployees.filter((employee) => employee.status === "active")
              .length
          ),
          helper: branchContext,
          icon: UserCog,
        },
      ]}
    />
  )
}
