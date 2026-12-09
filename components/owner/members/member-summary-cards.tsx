import { AlertCircle, IndianRupee, UserCheck, Users } from "lucide-react"

import { StatCards } from "@/components/owner/stat-cards"
import { formatINR, memberSummary } from "@/lib/mock-data"

const numberFormatter = new Intl.NumberFormat("en-IN")

const activeShare =
  memberSummary.totalMembers > 0
    ? Math.round(
        (memberSummary.activeMembers / memberSummary.totalMembers) * 100
      )
    : 0

const stats = [
  {
    label: "Total Members",
    value: numberFormatter.format(memberSummary.totalMembers),
    helper: "Across all branches",
    icon: Users,
  },
  {
    label: "Active Members",
    value: numberFormatter.format(memberSummary.activeMembers),
    helper: `${activeShare}% of total members`,
    icon: UserCheck,
  },
  {
    label: "Total Collected",
    value: formatINR(memberSummary.totalCollected),
    helper: "Payments received",
    icon: IndianRupee,
  },
  {
    label: "Outstanding Due",
    value: formatINR(memberSummary.outstandingDue),
    helper: `Across ${memberSummary.membersWithDues} members`,
    icon: AlertCircle,
  },
]

export function MemberSummaryCards() {
  return <StatCards stats={stats} columns={4} />
}
