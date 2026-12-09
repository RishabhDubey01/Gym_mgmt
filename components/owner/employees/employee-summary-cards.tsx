import { UserCheck, Users, UserX } from "lucide-react"

import { StatCards } from "@/components/owner/stat-cards"
import type { Employee } from "@/lib/mock-data"

const numberFormatter = new Intl.NumberFormat("en-IN")

export function EmployeeSummaryCards({
  employees,
}: {
  employees: Employee[]
}) {
  const activeEmployees = employees.filter(
    (employee) => employee.status === "active"
  ).length
  const inactiveEmployees = employees.filter(
    (employee) => employee.status === "inactive"
  ).length
  const activeShare =
    employees.length > 0
      ? Math.round((activeEmployees / employees.length) * 100)
      : 0
  const inactiveShare =
    employees.length > 0
      ? Math.round((inactiveEmployees / employees.length) * 100)
      : 0

  return (
    <StatCards
      stats={[
        {
          label: "Total Employees",
          value: numberFormatter.format(employees.length),
          helper: "Across all branches",
          icon: Users,
        },
        {
          label: "Active Employees",
          value: numberFormatter.format(activeEmployees),
          helper: `${activeShare}% of total employees`,
          icon: UserCheck,
        },
        {
          label: "Inactive Employees",
          value: numberFormatter.format(inactiveEmployees),
          helper: `${inactiveShare}% of total employees`,
          icon: UserX,
        },
      ]}
    />
  )
}
