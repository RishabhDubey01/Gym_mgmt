import { Building2, Check, Wrench } from "lucide-react"

import { StatCards } from "@/components/owner/stat-cards"
import type { Branch } from "@/lib/mock-data"

const numberFormatter = new Intl.NumberFormat("en-IN")

export function GymSummaryCards({ branches }: { branches: Branch[] }) {
  const activeBranches = branches.filter(
    (branch) => branch.status === "active"
  ).length
  const maintenanceBranches = branches.filter(
    (branch) => branch.status === "maintenance"
  ).length
  const activeShare =
    branches.length > 0
      ? Math.round((activeBranches / branches.length) * 100)
      : 0

  return (
    <StatCards
      stats={[
        {
          label: "Total Branches",
          value: numberFormatter.format(branches.length),
          helper: "Registered locations",
          icon: Building2,
        },
        {
          label: "Active Branches",
          value: numberFormatter.format(activeBranches),
          helper: `${activeShare}% of all branches`,
          icon: Check,
        },
        {
          label: "Maintenance Branches",
          value: numberFormatter.format(maintenanceBranches),
          helper: "Requires attention",
          icon: Wrench,
        },
      ]}
    />
  )
}

