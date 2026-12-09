import { AlertCircle, IndianRupee, ReceiptText } from "lucide-react"

import { StatCards } from "@/components/owner/stat-cards"
import {
  formatINR,
  getFinancialKPIs,
  type Branch,
} from "@/lib/mock-data"

interface FinancialSummaryCardsProps {
  branches: Branch[]
  selectedBranchId: string
}

export function FinancialSummaryCards({
  branches,
  selectedBranchId,
}: FinancialSummaryCardsProps) {
  const selectedBranch =
    selectedBranchId === "all"
      ? undefined
      : branches.find((branch) => branch.id === selectedBranchId)
  const { totalBilled, amountCollected, outstandingDues, membersWithDues } =
    getFinancialKPIs(
      selectedBranchId === "all" ? undefined : selectedBranchId
    )
  const branchContext = selectedBranch
    ? `At ${selectedBranch.location}`
    : `Across ${branches.length} branches`

  return (
    <StatCards
      stats={[
        {
          label: "Total Billed",
          value: formatINR(totalBilled),
          helper: branchContext,
          icon: ReceiptText,
        },
        {
          label: "Amount Collected",
          value: formatINR(amountCollected),
          helper: "Successful payments only",
          icon: IndianRupee,
        },
        {
          label: "Outstanding Dues",
          value: formatINR(outstandingDues),
          helper: `Across ${membersWithDues} members`,
          icon: AlertCircle,
        },
      ]}
    />
  )
}
